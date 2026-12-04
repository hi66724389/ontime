import { LogLevel, LogOrigin } from 'ontime-types';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IoChevronDown, IoDownloadOutline } from 'react-icons/io5';

import { downloadSessionLog } from '../../common/api/logs';
import { logAxiosError } from '../../common/api/utils';
import Button from '../../common/components/buttons/Button';
import ToggleButton from '../../common/components/buttons/ToggleButton';
import { DropdownMenu } from '../../common/components/dropdown-menu/DropdownMenu';
import Input from '../../common/components/input/input/Input';
import { serverLogPollInterval, useServerLog } from '../../common/hooks-query/useServerLog';
import { useLogData } from '../../common/stores/logger';
import { cx } from '../../common/utils/styleUtils';

import style from './Log.module.scss';

const origins = [
  { origin: null, labelKey: 'log.all' },
  { origin: LogOrigin.Playback, labelKey: 'log.playback' },
  { origin: LogOrigin.Automation, labelKey: 'log.automations' },
  { origin: LogOrigin.Api, labelKey: 'log.api' },
  { origin: LogOrigin.Client, labelKey: 'log.clients' },
  { origin: LogOrigin.Server, labelKey: 'log.server' },
];

async function download(session: 'current' | 'previous') {
  try {
    await downloadSessionLog(session);
  } catch (error) {
    logAxiosError(`Could not download the ${session} session log`, error);
  }
}

export default function Log() {
  const { t } = useTranslation();
  const { serverLogs, isPending } = useServerLog();
  const { logs: localLogs } = useLogData();
  const isExtracted = window.location.pathname.includes('/log');

  const [selectedOrigin, setSelectedOrigin] = useState<string | null>(null);
  const [isProblemsOnly, setIsProblemsOnly] = useState(false);
  const [search, setSearch] = useState('');

  const entries = useMemo(() => {
    const query = search.trim().toLowerCase();
    return [...serverLogs, ...localLogs]
      .filter(
        (entry) =>
          (!selectedOrigin || entry.origin === selectedOrigin) &&
          (!isProblemsOnly || entry.level !== LogLevel.Info) &&
          (!query || `${entry.origin} ${entry.text}`.toLowerCase().includes(query)),
      )
      .sort((a, b) => b.at - a.at);
  }, [serverLogs, localLogs, selectedOrigin, isProblemsOnly, search]);

  return (
    <div className={cx([style.container, isExtracted && style.extracted])}>
      <div className={style.toolbar}>
        <Input
          className={style.search}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t('log.searchPlaceholder')}
          aria-label={t('log.searchAria')}
        />
        <DropdownMenu
          render={<Button aria-label={t('log.downloadLog')} />}
          items={[
            { type: 'item', label: t('log.thisSession'), onClick: () => download('current') },
            { type: 'item', label: t('log.previousSession'), onClick: () => download('previous') },
          ]}
        >
          <IoDownloadOutline /> <span className={style.actionLabel}>{t('log.downloadLog')}</span> <IoChevronDown />
        </DropdownMenu>
      </div>
      <div className={style.filters} role='group' aria-label={t('log.filterAria')}>
        {origins.map(({ origin, labelKey }) => (
          <ToggleButton
            key={labelKey}
            size='small'
            pressed={selectedOrigin === origin}
            onClick={() => setSelectedOrigin(origin)}
          >
            {t(labelKey)}
          </ToggleButton>
        ))}
        <span className={style.divider} />
        <ToggleButton size='small' pressed={isProblemsOnly} onClick={() => setIsProblemsOnly((current) => !current)}>
          {t('log.problemsOnly')}
        </ToggleButton>
      </div>
      <ul className={style.log} aria-label={t('log.entriesAria')}>
        {entries.length === 0 && (
          <li className={style.empty}>{isPending ? t('common.loading') : t('log.noMatchingEntries')}</li>
        )}
        {entries.map((logEntry) => (
          <li key={logEntry.id} className={`${style.logEntry} ${style[logEntry.level]}`}>
            <span className={style.time}>{logEntry.time}</span>
            <span className={style.origin}>{logEntry.origin}</span>
            <span className={style.msg}>{logEntry.text}</span>
          </li>
        ))}
      </ul>
      <p className={style.note}>{t('log.refreshNote', { seconds: serverLogPollInterval / 1000 })}</p>
    </div>
  );
}
