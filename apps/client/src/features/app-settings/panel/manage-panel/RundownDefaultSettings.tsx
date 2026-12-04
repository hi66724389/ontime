import { EndAction, TimeStrategy, TimerType } from 'ontime-types';
import { parseUserTime } from 'ontime-utils';
import { useTranslation } from 'react-i18next';

import TimeInput from '../../../../common/components/input/time-input/TimeInput';
import Select from '../../../../common/components/select/Select';
import Switch from '../../../../common/components/switch/Switch';
import Tag from '../../../../common/components/tag/Tag';
import { editorSettingsDefaults, useEditorSettings } from '../../../../common/stores/editorSettings';
import * as Panel from '../../panel-utils/PanelUtils';

export default function RundownDefaultSettings() {
  const { t } = useTranslation();
  const {
    defaultDuration,
    linkPrevious,
    defaultTimeStrategy,
    defaultWarnTime,
    defaultDangerTime,
    defaultTimerType,
    defaultEndAction,
    inheritGroupColour,
    setDefaultDuration,
    setLinkPrevious,
    setTimeStrategy,
    setWarnTime,
    setDangerTime,
    setDefaultTimerType,
    setDefaultEndAction,
    setInheritGroupColour,
  } = useEditorSettings((state) => state);

  const durationInMs = parseUserTime(defaultDuration);
  const warnTimeInMs = parseUserTime(defaultWarnTime);
  const dangerTimeInMs = parseUserTime(defaultDangerTime);

  return (
    <Panel.Section>
      <Panel.Card>
        <Panel.SubHeader>
          {t('rundownDefaults.title')}
          <Tag>{t('rundownDefaults.browserOnly')}</Tag>
        </Panel.SubHeader>
        <Panel.Divider />
        <Panel.Section>
          <Panel.Title>{t('rundownDefaults.sectionTitle')}</Panel.Title>
          <Panel.ListGroup>
            <Panel.ListItem>
              <Panel.Field
                title={t('rundownDefaults.linkPrevious')}
                description={t('rundownDefaults.linkPreviousDesc')}
              />
              <Switch size='large' checked={linkPrevious} onCheckedChange={setLinkPrevious} />
            </Panel.ListItem>
            <Panel.ListItem>
              <Panel.Field
                title={t('rundownDefaults.inheritGroupColour')}
                description={t('rundownDefaults.inheritGroupColourDesc')}
              />
              <Switch size='large' checked={inheritGroupColour} onCheckedChange={setInheritGroupColour} />
            </Panel.ListItem>
            <Panel.ListItem>
              <Panel.Field
                title={t('rundownDefaults.timerStrategy')}
                description={t('rundownDefaults.timerStrategyDesc')}
              />
              <Select
                value={defaultTimeStrategy}
                onValueChange={(value: TimeStrategy | null) => {
                  if (value === null) return;
                  setTimeStrategy(value);
                }}
                options={[
                  { value: TimeStrategy.LockDuration, label: t('rundownDefaults.strategyDuration') },
                  { value: TimeStrategy.LockEnd, label: t('rundownDefaults.strategyEndTime') },
                ]}
              />
            </Panel.ListItem>
          </Panel.ListGroup>
          <Panel.ListGroup>
            <Panel.ListItem>
              <Panel.Field
                title={t('rundownDefaults.defaultDuration')}
                description={t('rundownDefaults.defaultDurationDesc')}
              />
              <TimeInput<'defaultDuration'>
                name='defaultDuration'
                submitHandler={(_field, value) => setDefaultDuration(value)}
                time={durationInMs}
                placeholder={editorSettingsDefaults.duration}
              />
            </Panel.ListItem>
            <Panel.ListItem>
              <Panel.Field title={t('rundownDefaults.timerType')} description={t('rundownDefaults.timerTypeDesc')} />
              <Select
                value={defaultTimerType}
                onValueChange={(value: TimerType | null) => {
                  if (value === null) return;
                  setDefaultTimerType(value);
                }}
                options={[
                  { value: TimerType.CountDown, label: t('rundownDefaults.timerCountDown') },
                  { value: TimerType.CountUp, label: t('rundownDefaults.timerCountUp') },
                  { value: TimerType.Clock, label: t('rundownDefaults.timerClock') },
                  { value: TimerType.None, label: t('rundownDefaults.timerNone') },
                ]}
              />
            </Panel.ListItem>
            <Panel.ListItem>
              <Panel.Field title={t('rundownDefaults.endAction')} description={t('rundownDefaults.endActionDesc')} />
              <Select
                value={defaultEndAction}
                onValueChange={(value: EndAction | null) => {
                  if (value === null) return;
                  setDefaultEndAction(value);
                }}
                options={[
                  { value: EndAction.None, label: t('rundownDefaults.endActionNone') },
                  { value: EndAction.LoadNext, label: t('rundownDefaults.endActionLoadNext') },
                  { value: EndAction.PlayNext, label: t('rundownDefaults.endActionPlayNext') },
                ]}
              />
            </Panel.ListItem>
          </Panel.ListGroup>
          <Panel.ListGroup>
            <Panel.ListItem>
              <Panel.Field
                title={t('rundownDefaults.warningTime')}
                description={t('rundownDefaults.warningTimeDesc')}
              />
              <TimeInput<'warnTime'>
                name='warnTime'
                submitHandler={(_field, value) => setWarnTime(value)}
                time={warnTimeInMs}
                placeholder={editorSettingsDefaults.warnTime}
              />
            </Panel.ListItem>
            <Panel.ListItem>
              <Panel.Field title={t('rundownDefaults.dangerTime')} description={t('rundownDefaults.dangerTimeDesc')} />
              <TimeInput<'dangerTime'>
                name='dangerTime'
                submitHandler={(_field, value) => setDangerTime(value)}
                time={dangerTimeInMs}
                placeholder={editorSettingsDefaults.dangerTime}
              />
            </Panel.ListItem>
          </Panel.ListGroup>
        </Panel.Section>
      </Panel.Card>
    </Panel.Section>
  );
}
