import { useDisclosure } from '@mantine/hooks';
import { Settings } from 'ontime-types';
import { lazy, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { maybeAxiosError } from '../../../../common/api/utils';
import Button from '../../../../common/components/buttons/Button';
import Info from '../../../../common/components/info/Info';
import Select from '../../../../common/components/select/Select';
import useSettings, { useUpdateSettings } from '../../../../common/hooks-query/useSettings';
import { preventEscape } from '../../../../common/utils/keyEvent';
import { AppLanguage, isSupportedLanguage, setAppLanguage } from '../../../../i18n';
import * as Panel from '../../panel-utils/PanelUtils';
import GeneralPinInput from './composite/GeneralPinInput';

const TranslationModal = lazy(() => import('./composite/CustomTranslationModal'));

export default function GeneralSettings() {
  const { t, i18n } = useTranslation();
  const { data, status } = useSettings();
  const { updateSettings } = useUpdateSettings();
  const {
    handleSubmit,
    register,
    reset,
    setError,
    watch,
    setValue,
    formState: { isSubmitting, isDirty, isValid, errors },
  } = useForm<Settings>({
    mode: 'onChange',
    defaultValues: data,
    resetOptions: {
      keepDirtyValues: true,
    },
  });

  const [isOpen, handler] = useDisclosure();

  // update form if we get new data from server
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

  const disableInputs = status === 'pending';
  const disableSubmit = isSubmitting || !isDirty || !isValid;

  const onReset = () => {
    reset(data);
  };

  const isLoading = status === 'pending';
  const currentUiLang: AppLanguage = isSupportedLanguage(i18n.language) ? i18n.language : 'zh-TW';

  return (
    <>
      <TranslationModal isOpen={isOpen} onClose={handler.close} />
      <Panel.Section
        as='form'
        onSubmit={handleSubmit(onSubmit)}
        onKeyDown={(event) => preventEscape(event, onReset)}
        id='app-settings'
      >
        <Panel.Card>
          <Panel.SubHeader>
            {t('generalSettings.title')}
            <Panel.InlineElements>
              <Button disabled={!isDirty || isSubmitting} variant='ghosted' onClick={onReset}>
                {t('common.revertToSaved')}
              </Button>
              <Button
                type='submit'
                form='app-settings'
                name='general-settings-submit'
                loading={isSubmitting}
                disabled={disableSubmit}
                variant='primary'
              >
                {t('common.save')}
              </Button>
            </Panel.InlineElements>
          </Panel.SubHeader>
          {errors.root && <Panel.Error>{errors.root.message}</Panel.Error>}
          <Panel.Divider />
          <Panel.Section>
            <Info>{t('generalSettings.info')}</Info>
            <Panel.Loader isLoading={isLoading} />
            <Panel.ListGroup>
              <Panel.ListItem>
                <Panel.Field title={t('language.label')} description={t('language.description')} />
                <Select
                  aria-label={t('language.switchAriaLabel')}
                  value={currentUiLang}
                  onValueChange={(value: string | null) => {
                    if (isSupportedLanguage(value)) {
                      void setAppLanguage(value);
                    }
                  }}
                  defaultValue='zh-TW'
                  options={[
                    { value: 'zh-TW', label: t('language.zhTW') },
                    { value: 'en', label: t('language.en') },
                  ]}
                />
              </Panel.ListItem>
              <Panel.ListItem>
                <Panel.Field
                  title={t('generalSettings.editorPin')}
                  description={t('generalSettings.editorPinDesc')}
                  error={errors.editorKey?.message}
                />
                <GeneralPinInput register={register} formName='editorKey' disabled={disableInputs} />
              </Panel.ListItem>
              <Panel.ListItem>
                <Panel.Field
                  title={t('generalSettings.operatorPin')}
                  description={t('generalSettings.operatorPinDesc')}
                  error={errors.operatorKey?.message}
                />
                <GeneralPinInput register={register} formName='operatorKey' disabled={disableInputs} />
              </Panel.ListItem>
              <Panel.ListItem>
                <Panel.Field
                  title={t('generalSettings.timeFormat')}
                  description={t('generalSettings.timeFormatDesc')}
                  error={errors.timeFormat?.message}
                />
                <Select
                  value={watch('timeFormat')}
                  onValueChange={(value: '12' | '24' | null) => {
                    if (value === null) return;
                    setValue('timeFormat', value, { shouldDirty: true });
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
                  error={errors.language?.message}
                />
                <Select
                  value={watch('language')}
                  onValueChange={(value: string | null) => {
                    if (value === null) return;
                    setValue('language', value, { shouldDirty: true });
                  }}
                  disabled={disableInputs}
                  defaultValue='en'
                  options={[
                    { value: 'zh-TW', label: t('generalSettings.langZhTW') },
                    { value: 'en', label: t('generalSettings.langEn') },
                    { value: 'fr', label: t('generalSettings.langFr') },
                    { value: 'de', label: t('generalSettings.langDe') },
                    { value: 'it', label: t('generalSettings.langIt') },
                    { value: 'pt', label: t('generalSettings.langPt') },
                    { value: 'es', label: t('generalSettings.langEs') },
                    { value: 'custom', label: t('generalSettings.langCustom') },
                  ]}
                />
                <Button onClick={handler.open}>{t('generalSettings.editCustomTranslation')}</Button>
              </Panel.ListItem>
            </Panel.ListGroup>
          </Panel.Section>
        </Panel.Card>
      </Panel.Section>
    </>
  );
}
