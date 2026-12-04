import { useLocalStorage } from '@mantine/hooks';
import { useTranslation } from 'react-i18next';
import { IoChevronDown, IoChevronUp, IoSettingsOutline } from 'react-icons/io5';

import IconButton from '../../../common/components/buttons/IconButton';
import Tooltip from '../../../common/components/tooltip/Tooltip';
import { useAuxTimersActive, usePlaybackControl } from '../../../common/hooks/useSocket';
import useAppSettingsNavigation from '../../app-settings/useAppSettingsNavigation';
import AddTime from './add-time/AddTime';
import { AuxTimer } from './aux-timer/AuxTimer';
import PlaybackButtons from './playback-buttons/PlaybackButtons';
import PlaybackTimer from './playback-timer/PlaybackTimer';

import style from './PlaybackControl.module.scss';

export default function PlaybackControl() {
  const { t } = useTranslation();
  const data = usePlaybackControl();
  const { setLocation } = useAppSettingsNavigation();
  const [collapsed, setCollapsed] = useLocalStorage({ key: 'ontime-aux-timers-collapsed', defaultValue: false });
  const isAuxTimerActive = useAuxTimersActive();

  return (
    <div className={style.mainContainer}>
      <PlaybackTimer>
        <AddTime playback={data.playback} />
      </PlaybackTimer>
      <PlaybackButtons
        playback={data.playback}
        numEvents={data.numEvents}
        selectedEventIndex={data.selectedEventIndex}
        timerPhase={data.timerPhase}
      />
      <div className={style.auxHeader}>
        <span className={style.label}>
          {t('control.auxTimers')}
          {collapsed && isAuxTimerActive && <span className={style.activeIndicator} />}
        </span>
        <div className={style.auxHeaderButtons}>
          <Tooltip
            text={t('control.nameAuxTimers')}
            render={
              <IconButton
                size='small'
                variant='subtle-white'
                aria-label={t('control.nameAuxTimers')}
                onClick={() => setLocation('settings__aux-timers')}
              />
            }
          >
            <IoSettingsOutline />
          </Tooltip>
          <IconButton
            size='small'
            variant='subtle-white'
            aria-label={collapsed ? t('control.expandAuxTimers') : t('control.collapseAuxTimers')}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <IoChevronUp /> : <IoChevronDown />}
          </IconButton>
        </div>
      </div>
      {!collapsed && (
        <div className={style.auxTimers}>
          <AuxTimer index={1} />
          <AuxTimer index={2} />
          <AuxTimer index={3} />
        </div>
      )}
    </div>
  );
}
