import type { TeleprompterHeading, TeleprompterSettings as TeleprompterSettingsType } from 'ontime-types';
import { teleprompterCharsPerLine } from 'ontime-utils';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { maybeAxiosError } from '../../../../common/api/utils';
import Button from '../../../../common/components/buttons/Button';
import Info from '../../../../common/components/info/Info';
import Input from '../../../../common/components/input/input/Input';
import ExternalLink from '../../../../common/components/link/external-link/ExternalLink';
import Select from '../../../../common/components/select/Select';
import useCustomFields from '../../../../common/hooks-query/useCustomFields';
import useTeleprompterSettings from '../../../../common/hooks-query/useTeleprompterSettings';
import { preventEscape } from '../../../../common/utils/keyEvent';
import { getAppUrl } from '../../../../common/utils/linkUtils';
import { makeScriptSourceOptions } from '../../../../common/utils/teleprompterScriptSource';
import * as Panel from '../../panel-utils/PanelUtils';

import style from './TeleprompterSettings.module.scss';

export default function TeleprompterSettings() {
  const { t } = useTranslation();
  const { data, status, mutateAsync } = useTeleprompterSettings();
  const { data: customFields } = useCustomFields();

  const headingOptions: { value: TeleprompterHeading; label: string }[] = [
    { value: 'title', label: t('teleprompterSettings.headingTitle') },
    { value: 'cue', label: t('teleprompterSettings.headingCue') },
    { value: 'both', label: t('teleprompterSettings.headingBoth') },
    { value: 'none', label: t('teleprompterSettings.headingNone') },
  ];

  const {
    handleSubmit,
    register,
    reset,
    setError,
    setValue,
    watch,
    formState: { isSubmitting, isDirty, errors },
  } = useForm<TeleprompterSettingsType>({
    defaultValues: data,
    resetOptions: { keepDirtyValues: true },
  });

  // update form if we get new data from server
  useEffect(() => {
    reset(data);
  }, [data, reset]);

  const onSubmit = async (formData: TeleprompterSettingsType) => {
    try {
      await mutateAsync(formData);
    } catch (error) {
      setError('root', { message: maybeAxiosError(error) });
    }
  };

  const onReset = () => reset(data);

  const scriptOptions = makeScriptSourceOptions(customFields);

  return (
    <Panel.Section
      as='form'
      onSubmit={handleSubmit(onSubmit)}
      onKeyDown={(event) => preventEscape(event, onReset)}
      id='teleprompter-settings'
    >
      <Panel.Card className={style.card}>
        <Panel.SubHeader>
          {t('teleprompterSettings.title')}
          <Panel.InlineElements>
            <Button disabled={!isDirty || isSubmitting} variant='ghosted' onClick={onReset}>
              {t('common.revertToSaved')}
            </Button>
            <Button type='submit' loading={isSubmitting} disabled={!isDirty} variant='primary'>
              {t('common.save')}
            </Button>
          </Panel.InlineElements>
        </Panel.SubHeader>
        <Panel.Divider />
        <Info className={style.info}>
          <Info.Body>{t('teleprompterSettings.info')}</Info.Body>
          <Info.Footer>
            <ExternalLink href={getAppUrl('teleprompter')}>{t('teleprompterSettings.openTeleprompter')}</ExternalLink>
          </Info.Footer>
        </Info>
        <Panel.Section className={style.body}>
          <Panel.Loader isLoading={status === 'pending'} />
          <Panel.Error>{errors.root?.message}</Panel.Error>
          <Panel.ListGroup className={style.fields}>
            <Panel.ListItem>
              <Panel.Field
                title={t('teleprompterSettings.scriptField')}
                description={t('teleprompterSettings.scriptFieldDesc')}
              />
              <Select
                fluid
                aria-label={t('teleprompterSettings.scriptField')}
                value={watch('script')}
                onValueChange={(value: string | null) => {
                  if (value !== null) setValue('script', value, { shouldDirty: true });
                }}
                options={scriptOptions}
              />
            </Panel.ListItem>
            <Panel.ListItem>
              <Panel.Field
                title={t('teleprompterSettings.lineLength')}
                description={t('teleprompterSettings.lineLengthDesc', {
                  min: teleprompterCharsPerLine.min,
                  max: teleprompterCharsPerLine.max,
                })}
                error={errors.charsPerLine?.message}
              />
              <Input
                type='number'
                fluid
                aria-label={t('teleprompterSettings.lineLength')}
                {...register('charsPerLine', {
                  valueAsNumber: true,
                  required: { value: true, message: t('validation.requiredField') },
                  validate: (value) => Number.isInteger(value) || t('validation.wholeNumber'),
                  min: {
                    value: teleprompterCharsPerLine.min,
                    message: t('validation.minValue', { min: teleprompterCharsPerLine.min }),
                  },
                  max: {
                    value: teleprompterCharsPerLine.max,
                    message: t('validation.maxValue', { max: teleprompterCharsPerLine.max }),
                  },
                })}
              />
            </Panel.ListItem>
            <Panel.ListItem>
              <Panel.Field
                title={t('teleprompterSettings.eventHeading')}
                description={t('teleprompterSettings.eventHeadingDesc')}
              />
              <Select
                fluid
                aria-label={t('teleprompterSettings.eventHeading')}
                value={watch('heading')}
                onValueChange={(value: TeleprompterHeading | null) => {
                  if (value !== null) setValue('heading', value, { shouldDirty: true });
                }}
                options={headingOptions}
              />
            </Panel.ListItem>
          </Panel.ListGroup>
        </Panel.Section>
      </Panel.Card>
    </Panel.Section>
  );
}
