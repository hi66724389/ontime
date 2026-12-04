import { QuickStartData } from 'ontime-types';
import { parseUserTime } from 'ontime-utils';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { quickProject } from '../../../common/api/db';
import { invalidateAllCaches, maybeAxiosError } from '../../../common/api/utils';
import Button from '../../../common/components/buttons/Button';
import Input from '../../../common/components/input/input/Input';
import TimeInput from '../../../common/components/input/time-input/TimeInput';
import Modal from '../../../common/components/modal/Modal';
import Select from '../../../common/components/select/Select';
import { editorSettingsDefaults, useEditorSettings } from '../../../common/stores/editorSettings';
import * as Panel from '../panel-utils/PanelUtils';
import { quickStartDefaults } from './quickStart.utils';

type QuickStartForm = QuickStartData & { warnTime: string; dangerTime: string };

interface QuickStartProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function QuickStart({ isOpen, onClose }: QuickStartProps) {
  const { t } = useTranslation();
  const { defaultWarnTime, defaultDangerTime, setDangerTime, setWarnTime } = useEditorSettings();

  const formDefaults: QuickStartForm = {
    ...quickStartDefaults,
    warnTime: defaultWarnTime,
    dangerTime: defaultDangerTime,
  };

  const {
    handleSubmit,
    register,
    formState: { errors, isSubmitting, isValid },
    watch,
    setError,
    setValue,
  } = useForm<QuickStartForm>({
    defaultValues: formDefaults,
    values: formDefaults,
    resetOptions: {
      keepDirtyValues: true,
    },
  });

  const onSubmit = async ({ warnTime, dangerTime, ...formData }: QuickStartForm) => {
    try {
      if (formData.project.title === '') {
        formData.project.title = 'untitled';
      }
      await quickProject(formData);
      setWarnTime(warnTime);
      setDangerTime(dangerTime);
      await invalidateAllCaches();
      onClose();
    } catch (error) {
      setError('root', { message: maybeAxiosError(error) });
    }
  };

  const warnTimeInMs = parseUserTime(watch('warnTime'));
  const dangerTimeInMs = parseUserTime(watch('dangerTime'));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      showBackdrop
      showCloseButton
      title={t('quickStart.title')}
      bodyElements={
        <form onSubmit={handleSubmit(onSubmit)} id='quick-start'>
          <Panel.ListGroup>
            <Panel.ListItem>
              <Panel.Field title={t('quickStart.projectTitle')} description={t('quickStart.projectTitleDesc')} />
              <Input
                maxLength={150}
                placeholder={t('quickStart.projectTitlePlaceholder')}
                fluid
                {...register('project.title')}
              />
            </Panel.ListItem>
            <Panel.ListItem>
              <Panel.Field
                title={t('generalSettings.timeFormat')}
                description={t('generalSettings.timeFormatDesc')}
                error={errors.settings?.timeFormat?.message}
              />
              <Select
                value={watch('settings.timeFormat')}
                onValueChange={(value: '12' | '24' | null) => {
                  if (value === null) return;
                  setValue('settings.timeFormat', value, { shouldDirty: true });
                }}
                defaultValue='24'
                options={[
                  { value: '12', label: t('generalSettings.timeFormat12') },
                  { value: '24', label: t('generalSettings.timeFormat24') },
                ]}
              />
            </Panel.ListItem>
            <Panel.ListItem>
              <Panel.Field
                title={t('generalSettings.viewsLanguage')}
                description={t('generalSettings.viewsLanguageDesc')}
                error={errors.settings?.language?.message}
              />
              <Select
                value={watch('settings.language')}
                onValueChange={(value: string | null) => {
                  if (value === null) return;
                  setValue('settings.language', value, { shouldDirty: true });
                }}
                defaultValue='en'
                options={[
                  { value: 'zh-TW', label: t('generalSettings.langZhTW') },
                  { value: 'en', label: t('generalSettings.langEn') },
                  { value: 'fr', label: t('generalSettings.langFr') },
                  { value: 'de', label: t('generalSettings.langDe') },
                  { value: 'it', label: t('generalSettings.langIt') },
                  { value: 'pt', label: t('generalSettings.langPt') },
                  { value: 'es', label: t('generalSettings.langEs') },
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
                submitHandler={(_field, value) => setValue('warnTime', value, { shouldDirty: true })}
                time={warnTimeInMs}
                placeholder={editorSettingsDefaults.warnTime}
              />
            </Panel.ListItem>
            <Panel.ListItem>
              <Panel.Field title={t('rundownDefaults.dangerTime')} description={t('rundownDefaults.dangerTimeDesc')} />
              <TimeInput<'dangerTime'>
                name='dangerTime'
                submitHandler={(_field, value) => setValue('dangerTime', value, { shouldDirty: true })}
                time={dangerTimeInMs}
                placeholder={editorSettingsDefaults.dangerTime}
              />
            </Panel.ListItem>
          </Panel.ListGroup>
        </form>
      }
      footerElements={
        <>
          {errors?.root && <Panel.Error>{errors.root.message}</Panel.Error>}
          <Button variant='ghosted' onClick={onClose} disabled={false}>
            {t('common.cancel')}
          </Button>
          <Button variant='primary' type='submit' form='quick-start' disabled={!isValid} loading={isSubmitting}>
            {t('quickStart.createProject')}
          </Button>
        </>
      }
    />
  );
}
