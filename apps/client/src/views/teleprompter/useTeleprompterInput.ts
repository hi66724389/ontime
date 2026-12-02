import { useEffect, useRef } from 'react';

import { resolveTeleprompterKey, type TeleprompterViewCommand } from './teleprompter.keymap';
import { createScrollBatcher, linesPerScreen, wheelToLines } from './teleprompter.utils';
import type { TeleprompterHoldInput } from './useTeleprompterScroll';

interface UseTeleprompterInputArgs {
  screen: HTMLElement | null;
  onCommand?: (command: TeleprompterViewCommand) => void;
  /** the wheel and a finger dragging the script, every move rather than grouped like the scroll commands */
  hold?: TeleprompterHoldInput;
  rowHeight: number;
  wheel: boolean;
}

const ignoredTags = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    ignoredTags.has(target.tagName) ||
    target.isContentEditable ||
    target.closest('[role="combobox"], [role="listbox"]') !== null
  );
}

export function isDialogOpen(): boolean {
  return document.querySelector('[role="dialog"]') !== null;
}

export function useTeleprompterInput(args: UseTeleprompterInputArgs) {
  const latest = useRef(args);
  // keeps the latest values for the listeners, which are registered once
  useEffect(() => {
    latest.current = args;
  });

  const { screen, wheel } = args;
  const hasCommands = Boolean(args.onCommand);

  // maps keyboard shortcuts to commands
  useEffect(() => {
    if (!hasCommands) return;

    function handleKeyDown(event: KeyboardEvent) {
      const { onCommand, rowHeight } = latest.current;
      if (!onCommand || isDialogOpen()) return;
      // Space always plays and pauses, even with a button focused: a key in a studio does one thing
      if (isTypingTarget(event.target)) return;

      const action = resolveTeleprompterKey(event);
      if (!action) return;

      event.preventDefault();
      if (action.type === 'page') {
        onCommand({ type: 'scroll', lines: action.direction * linesPerScreen(window.innerHeight, rowHeight) });
      } else {
        onCommand(action.command);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasCommands]);

  // sends the mouse wheel, scroll controllers which act as one, and a finger or pen dragging the script,
  // as grouped scroll commands
  useEffect(() => {
    if (!screen || !hasCommands || !wheel) return;

    const batcher = createScrollBatcher((lines) => latest.current.onCommand?.({ type: 'scroll', lines }));
    function handleWheel(event: WheelEvent) {
      const { rowHeight } = latest.current;
      if (isDialogOpen()) return;
      const screenLines = linesPerScreen(window.innerHeight, rowHeight);
      const lines = wheelToLines(event.deltaY, event.deltaMode, rowHeight, screenLines);
      if (lines === 0) return;
      latest.current.hold?.wheel(lines);
      batcher.add(lines);
    }

    // a mouse uses its wheel, so a click never becomes a drag
    let drag: { pointerId: number; y: number } | null = null;
    function handlePointerDown(event: PointerEvent) {
      if (event.pointerType === 'mouse' || !event.isPrimary || isDialogOpen()) return;
      // the controls over the script keep their taps
      if (!(event.target instanceof Element) || !event.target.closest('.teleprompter__scroller')) return;
      drag = { pointerId: event.pointerId, y: event.clientY };
      // the screen still hears the finger lift when the row it touched is replaced
      screen?.setPointerCapture(event.pointerId);
    }
    function handlePointerMove(event: PointerEvent) {
      const { rowHeight } = latest.current;
      if (event.pointerId !== drag?.pointerId || rowHeight <= 0) return;
      // the script follows the finger, also on a screen flipped upside down
      const isFlippedV = screen?.closest('.teleprompter--flip-v') !== null;
      const lines = ((drag.y - event.clientY) / rowHeight) * (isFlippedV ? -1 : 1);
      drag.y = event.clientY;
      if (lines === 0) return;
      latest.current.hold?.drag(lines);
      batcher.add(lines);
    }
    function handlePointerUp(event: PointerEvent) {
      if (event.pointerId === drag?.pointerId) endDrag();
    }
    function endDrag() {
      drag = null;
      // the last move is sent before the drag ends, so the screen shows it until the server answers
      batcher.flush();
      latest.current.hold?.lift();
    }

    screen.addEventListener('wheel', handleWheel, { passive: true });
    screen.addEventListener('pointerdown', handlePointerDown);
    screen.addEventListener('pointermove', handlePointerMove);
    screen.addEventListener('pointerup', handlePointerUp);
    screen.addEventListener('pointercancel', handlePointerUp);
    screen.addEventListener('lostpointercapture', handlePointerUp);
    return () => {
      screen.removeEventListener('wheel', handleWheel);
      screen.removeEventListener('pointerdown', handlePointerDown);
      screen.removeEventListener('pointermove', handlePointerMove);
      screen.removeEventListener('pointerup', handlePointerUp);
      screen.removeEventListener('pointercancel', handlePointerUp);
      screen.removeEventListener('lostpointercapture', handlePointerUp);
      batcher.dispose();
    };
  }, [screen, hasCommands, wheel]);
}
