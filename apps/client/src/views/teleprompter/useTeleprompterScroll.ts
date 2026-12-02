import type { TeleprompterSync } from 'ontime-types';
import { syncPositionAt, type TeleprompterLayout } from 'ontime-utils';
import { useCallback, useEffect, useMemo, useRef } from 'react';

import { runtimeStore } from '../../common/stores/runtime';
import { serverNow } from './serverClock';
import { easeTowards, frameDeltaSeconds, rowInShown } from './teleprompter.utils';

interface UseTeleprompterScrollArgs {
  scroller: HTMLElement | null;
  content: HTMLElement | null;
  sync: TeleprompterSync;
  scriptLayout: TeleprompterLayout;
  isBehind: boolean;
  layout: TeleprompterLayout;
  rowHeight: number;
  fallbackRow?: number;
  onUserScroll?: (row: number) => void;
}

/** Below this, a difference in the scroll position is rounding rather than someone scrolling */
const userScrollPx = 2;
/** How long a hand scroll rests before it moves the position, so a scroll renders the view once rather than every frame */
const userScrollCommitMs = 150;
/** How long a scroll sent to the server is shown without an answer, after which the screen trusts the server again */
const sentScrollMs = 1000;

/**
 * The position is calculated from the transport and the clock, the page is never measured to find it
 * @returns showSentScroll, which shows a scroll command sent to the server straight away, until the server answers it
 * @returns hold, which shows a controller's drag or wheel straight away and smoothly, see InputHold
 */
export function useTeleprompterScroll(args: UseTeleprompterScrollArgs) {
  const latest = useRef(args);
  // scroll commands sent and not answered: the server publishes one sync for every command, in order
  const sent = useRef({ lines: [] as number[], at: 0 });
  const inputHold = useRef<InputHold | null>(null);
  // hands the latest values to the frame loop, which runs for as long as the scroller exists
  useEffect(() => {
    latest.current = args;
  });

  // each sync the server publishes answers the oldest scroll, counted per update since several can reach one render
  // a sync from another source answers one too early, which the server's next sync puts right
  useEffect(
    () =>
      runtimeStore.subscribe((state, previous) => {
        if (state.teleprompterSync !== previous.teleprompterSync) sent.current.lines.shift();
      }),
    [],
  );

  const showSentScroll = useCallback((lines: number) => {
    sent.current.lines.push(lines);
    sent.current.at = performance.now();
  }, []);

  const hold = useMemo<TeleprompterHoldInput>(() => {
    const move = (lines: number, kind: InputHold['kind']) => {
      inputHold.current ??= { row: null, lines: 0, layout: latest.current.layout, kind, movedAt: 0 };
      inputHold.current.lines += lines;
      // a finger on the script keeps the hold until it lifts, whatever the wheel does meanwhile
      if (kind === 'drag') inputHold.current.kind = 'drag';
      inputHold.current.movedAt = performance.now();
    };
    return {
      drag: (lines) => move(lines, 'drag'),
      wheel: (lines) => move(lines, 'wheel'),
      lift: () => {
        inputHold.current = null;
      },
    };
  }, []);

  const { scroller, content } = args;

  // the frame loop is the only writer of the scroll position
  useEffect(() => {
    if (!scroller || !content) return;

    let shown: number | null = null;
    let lastTarget = 0;
    // where the rows were heading last frame, which the target no longer is once a new scroll is sent
    let lastGoal: number | null = null;
    // where the loop put the rows, or where the reader left them, which a hand scroll is measured from
    let lastWritten = scroller.scrollTop;
    // where the reader scrolled to, held until the position they moved arrives
    let held: { row: number; sync: TeleprompterSync } | null = null;
    let commit: ReturnType<typeof setTimeout> | undefined;
    let lastFrame = performance.now();

    const commitHeld = () => {
      commit = undefined;
      if (!held) return;
      // the sync which the commit replaces releases the held row
      held.sync = latest.current.sync;
      latest.current.onUserScroll?.(held.row);
    };

    let frame = requestAnimationFrame(function loop(timestamp) {
      const { sync, scriptLayout, isBehind, layout, rowHeight, fallbackRow, onUserScroll } = latest.current;
      const current = onUserScroll ? scroller.scrollTop : 0;

      if (onUserScroll && rowHeight > 0) {
        // a smaller window or fewer rows make the browser clamp the position last written, which nobody scrolled
        const clamped = Math.min(lastWritten, Math.max(0, scroller.scrollHeight - scroller.clientHeight));
        if (Math.abs(current - clamped) > userScrollPx) {
          held = { row: current / rowHeight, sync };
          shown = held.row;
          lastWritten = current;
          clearTimeout(commit);
          commit = setTimeout(commitHeld, userScrollCommitMs);
        }
      }
      // a command while the reader is still scrolling does not release them
      if (held && commit === undefined && held.sync !== sync) held = null;

      const pending = sent.current;
      if (pending.lines.length > 0 && timestamp - pending.at > sentScrollMs) pending.lines = [];
      let heldInput = inputHold.current;
      if (heldInput) {
        // the shown rows changed under the hold, so the screen shows the server again until the next move
        const isEdited = heldInput.layout !== layout;
        // by then the batcher sent every line of the wheel, so the sent scrolls carry the rows on
        const isWheelRested = heldInput.kind === 'wheel' && timestamp - heldInput.movedAt > userScrollCommitMs;
        if (isEdited || isWheelRested) heldInput = inputHold.current = null;
      }

      // a screen holds its place between an edit and the refetch of the script
      const reading = isBehind
        ? lastTarget
        : rowInShown(sentPositionAt(sync, scriptLayout, pending.lines), scriptLayout, layout);
      const target = held?.row ?? reading ?? fallbackRow ?? lastTarget;
      lastTarget = target;

      if (heldInput) {
        // the rows stop where the shown script ends, so scrolling back from past the end moves at once
        const lastRow = layout.events.at(-1)?.endRow ?? 0;
        // a finger grabs the rows it sees, a wheel carries on from where the last scroll was gliding to
        const from = heldInput.row ?? (heldInput.kind === 'wheel' ? lastGoal : shown) ?? target;
        heldInput.row = Math.min(Math.max(from + heldInput.lines, 0), lastRow);
        heldInput.lines = 0;
      }
      const goal = heldInput?.row ?? target;
      lastGoal = goal;
      // the rows stay under a finger, and a wheel notch glides rather than jumps
      // a screen which connects late lands straight on the line the others show
      shown =
        heldInput?.kind === 'drag' || shown === null
          ? goal
          : easeTowards(shown, goal, frameDeltaSeconds(timestamp - lastFrame));
      lastFrame = timestamp;

      const desired = shown * rowHeight;
      if (!onUserScroll) {
        // a screen which only follows moves its rows on the compositor, smoothly between whole pixels
        if (desired !== lastWritten) {
          content.style.transform = `translate3d(0, ${-desired}px, 0)`;
          lastWritten = desired;
        }
      } else if (Math.abs(lastWritten - desired) > 0.5 || Math.abs(current - desired) > userScrollPx) {
        // writes when the position moved or the browser clamped it, never to undo a hand scroll too small to count
        scroller.scrollTop = desired;
        lastWritten = scroller.scrollTop;
      }

      frame = requestAnimationFrame(loop);
    });

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(commit);
      inputHold.current = null;
      content.style.transform = '';
    };
  }, [scroller, content]);

  return { showSentScroll, hold };
}

export interface TeleprompterHoldInput {
  drag: (lines: number) => void;
  wheel: (lines: number) => void;
  /** ends a drag; a wheel hold ends once the wheel rests */
  lift: () => void;
}

/**
 * A controller shows its own drag or wheel every frame and holds it there against the server
 * The answers arrive grouped and late, and would make the rows stutter while they move
 * Until the hold ends, playback, other controllers and keys do not move the rows, which ease there after
 * The scrolls are shown as sent, so ending the hold with answers outstanding does not pull the rows back
 */
interface InputHold {
  /** set by the frame loop, from the row shown when the hold started */
  row: number | null;
  /** moved since the last frame */
  lines: number;
  /** the rows the held row counts in */
  layout: TeleprompterLayout;
  kind: 'drag' | 'wheel';
  /** when the last move arrived, on the frame clock */
  movedAt: number;
}

function sentPositionAt(sync: TeleprompterSync, scriptLayout: TeleprompterLayout, sentLines: number[]): number {
  const position = syncPositionAt(sync, serverNow());
  if (sentLines.length === 0) return position;
  const lastRow = scriptLayout.events.at(-1)?.endRow ?? 0;
  const ahead = sentLines.reduce((total, lines) => total + lines, 0);
  return Math.min(Math.max(position + ahead, 0), lastRow);
}
