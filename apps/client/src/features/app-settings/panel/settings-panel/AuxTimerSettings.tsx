import { Settings } from 'ontime-types';
import { auxTimerNameMaxLength } from 'ontime-utils';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { maybeAxiosError } from '../../../../common/api/utils';
import Button from '../../../../common/components/buttons/Button';
import Info from '../../../../common/components/info/Info';
import Input from '../../../../common/components/input/input/Input';
import useSettings, { useUpdateSettings } from '../../../../common/hooks-query/useSettings';
import { preventEscape } from '../../../../common/utils/keyEvent';
import * as Panel from '../../panel-utils/PanelUtils';

export default function AuxTimerSettings() {
  const { t } = useTranslation();
  const { data, status } = useSettings();
  const { updateSettings } = useUpdateSettings();
  const {
    handleSubmit,
    register,
    reset,
    setError,
    formState: { isSubmitting, isDirty, errors },
  } = useForm<Settings>({
    defaultValues: data,
    resetOptions: {
      keepDirtyValues: true,
    },
  });

  useEffect(() => {
    if (data) {
      reset(data);
    }
  }, [data, reset]);

  const onSubmit = async (formData: Settings) => {
    try {
      await updateSettings(formData);
    } catch (error) {
      const message = maybeAxiosError(error);
      setError('root', { message });
    }
  };

  const onReset = () => {
    reset(data);
  };

  const isLoading = status === 'pending';

  return (
    <Panel.Section
      as='form'
      onSubmit={handleSubmit(onSubmit)}
      onKeyDown={(event) => preventEscape(event, onReset)}
      id='aux-timer-settings'
    >
      <Panel.Card>
        <Panel.SubHeader>
          {t('auxTimerSettings.title')}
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
        <Panel.Section>
          <Info>{t('auxTimerSettings.info')}</Info>
          <Panel.Loader isLoading={isLoading} />
          <Panel.Error>{errors.root?.message}</Panel.Error>
          <Panel.ListGroup>
            <Panel.ListItem>
              <Panel.Field title={t('auxTimerSettings.auxTimer1')} description={t('auxTimerSettings.auxTimer1Desc')} />
              <Input
                maxLength={auxTimerNameMaxLength}
                placeholder={t('auxTimerSettings.auxTimer1Placeholder')}
                {...register('auxTimerNames.0')}
              />
            </Panel.ListItem>
            <Panel.ListItem>
              <Panel.Field title={t('auxTimerSettings.auxTimer2')} description={t('auxTimerSettings.auxTimer2Desc')} />
              <Input
                maxLength={auxTimerNameMaxLength}
                placeholder={t('auxTimerSettings.auxTimer2Placeholder')}
                {...register('auxTimerNames.1')}
              />
            </Panel.ListItem>
            <Panel.ListItem>
              <Panel.Field title={t('auxTimerSettings.auxTimer3')} description={t('auxTimerSettings.auxTimer3Desc')} />
              <Input
                maxLength={auxTimerNameMaxLength}
                placeholder={t('auxTimerSettings.auxTimer3Placeholder')}
                {...register('auxTimerNames.2')}
              />
            </Panel.ListItem>
          </Panel.ListGroup>
        </Panel.Section>
      </Panel.Card>
    </Panel.Section>
  );
}
