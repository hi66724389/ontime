import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { PROJECT_DATA } from '../../../../common/api/constants';
import { getDb, patchData } from '../../../../common/api/db';
import { maybeAxiosError } from '../../../../common/api/utils';
import Button from '../../../../common/components/buttons/Button';
import Info from '../../../../common/components/info/Info';
import Modal from '../../../../common/components/modal/Modal';
import Switch from '../../../../common/components/switch/Switch';
import * as Panel from '../../panel-utils/PanelUtils';
import { makeProjectPatch } from './project.utils';

import style from './ProjectPanel.module.scss';

const formId = 'project-merge-form';

interface ProjectMergeFromProps {
  onClose: () => void;
  fileName: string;
}

type ProjectMergeFormValues = {
  project: boolean;
  rundowns: boolean;
  viewSettings: boolean;
  urlPresets: boolean;
  automation: boolean;
};

export default function ProjectMergeForm({ onClose, fileName }: ProjectMergeFromProps) {
  const { t } = useTranslation();
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const {
    handleSubmit,
    watch,
    setValue,
    formState: { isSubmitting, isValid, isDirty },
  } = useForm<ProjectMergeFormValues>({
    defaultValues: {
      project: false,
      rundowns: false,
      viewSettings: false,
      urlPresets: false,
      automation: false,
    },
    resetOptions: {
      keepDirtyValues: true,
    },
  });

  const handleSubmitCreate = async (values: ProjectMergeFormValues) => {
    const allFalse = Object.values(values).every((value) => !value);
    if (allFalse) {
      setError(t('projectPanel.mergeSelectOneError'));
      return;
    }

    try {
      setError(null);

      // make patch object
      const { data } = await getDb(fileName);
      if (!data.settings.version.startsWith('4.')) {
        setError(t('projectPanel.mergeOlderVersionError'));
        return;
      }
      const patch = await makeProjectPatch(data, values);

      // request patch
      await patchData(patch);
      await queryClient.invalidateQueries({ queryKey: PROJECT_DATA });
      onClose();
    } catch (error) {
      setError(maybeAxiosError(error));
    }
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      showBackdrop
      showCloseButton
      size='compact'
      title={t('projectPanel.mergeTitle')}
      bodyElements={
        <form id={formId} onSubmit={handleSubmit(handleSubmitCreate)}>
          <Panel.Section className={style.mergeBody}>
            <div className={style.mergeIntro}>
              <Panel.Description>{t('projectPanel.mergeIntro', { fileName })}</Panel.Description>
              <div className={style.mergeSummary}>{t('projectPanel.mergeSummary')}</div>
            </div>

            <Info type='warning' className={style.mergeWarningInfo}>
              <Info.Title>{t('projectPanel.mergeBackupTitle')}</Info.Title>
              <Info.Body>{t('projectPanel.mergeBackupBody')}</Info.Body>
            </Info>

            <Panel.ListGroup className={style.optionList}>
              <Panel.ListItem>
                <label className={style.optionRow}>
                  <div className={style.optionCopy}>
                    <span className={style.optionTitle}>{t('projectPanel.mergeProjectTitle')}</span>
                    <span className={style.optionBody}>{t('projectPanel.mergeProjectDesc')}</span>
                  </div>
                  <Switch
                    size='large'
                    checked={watch('project')}
                    onCheckedChange={(value: boolean) => setValue('project', value, { shouldDirty: true })}
                  />
                </label>
              </Panel.ListItem>
              <Panel.ListItem>
                <label className={style.optionRow}>
                  <div className={style.optionCopy}>
                    <span className={style.optionTitle}>{t('projectPanel.mergeRundownsTitle')}</span>
                    <span className={style.optionBody}>{t('projectPanel.mergeRundownsDesc')}</span>
                  </div>
                  <Switch
                    size='large'
                    checked={watch('rundowns')}
                    onCheckedChange={(value: boolean) => setValue('rundowns', value, { shouldDirty: true })}
                  />
                </label>
              </Panel.ListItem>
              <Panel.ListItem>
                <label className={style.optionRow}>
                  <div className={style.optionCopy}>
                    <span className={style.optionTitle}>{t('projectPanel.mergeViewSettingsTitle')}</span>
                    <span className={style.optionBody}>{t('projectPanel.mergeViewSettingsDesc')}</span>
                  </div>
                  <Switch
                    size='large'
                    checked={watch('viewSettings')}
                    onCheckedChange={(value: boolean) => setValue('viewSettings', value, { shouldDirty: true })}
                  />
                </label>
              </Panel.ListItem>
              <Panel.ListItem>
                <label className={style.optionRow}>
                  <div className={style.optionCopy}>
                    <span className={style.optionTitle}>{t('projectPanel.mergeUrlPresetsTitle')}</span>
                    <span className={style.optionBody}>{t('projectPanel.mergeUrlPresetsDesc')}</span>
                  </div>
                  <Switch
                    size='large'
                    checked={watch('urlPresets')}
                    onCheckedChange={(value: boolean) => setValue('urlPresets', value, { shouldDirty: true })}
                  />
                </label>
              </Panel.ListItem>
              <Panel.ListItem>
                <label className={style.optionRow}>
                  <div className={style.optionCopy}>
                    <span className={style.optionTitle}>{t('projectPanel.mergeAutomationTitle')}</span>
                    <span className={style.optionBody}>{t('projectPanel.mergeAutomationDesc')}</span>
                  </div>
                  <Switch
                    size='large'
                    checked={watch('automation')}
                    onCheckedChange={(value: boolean) => setValue('automation', value, { shouldDirty: true })}
                  />
                </label>
              </Panel.ListItem>
            </Panel.ListGroup>
          </Panel.Section>
        </form>
      }
      footerElements={
        <div className={style.footerContent}>
          {error && <Panel.Error>{error}</Panel.Error>}
          <div className={style.footerActions}>
            <Button onClick={onClose} variant='ghosted' disabled={isSubmitting}>
              {t('common.cancel')}
            </Button>
            <Button
              type='submit'
              form={formId}
              disabled={!isValid || !isDirty}
              loading={isSubmitting}
              variant='primary'
            >
              {t('projectPanel.mergeAction')}
            </Button>
          </div>
        </div>
      }
    />
  );
}
