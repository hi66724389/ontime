import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { maybeAxiosError } from '../../../../common/api/utils';
import Button from '../../../../common/components/buttons/Button';
import Info from '../../../../common/components/info/Info';
import Input from '../../../../common/components/input/input/Input';
import Tag from '../../../../common/components/tag/Tag';
import useServerPort from '../../../../common/hooks-query/useServerPort';
import { preventEscape } from '../../../../common/utils/keyEvent';
import { isOnlyNumbers } from '../../../../common/utils/regex';
import * as Panel from '../../panel-utils/PanelUtils';

interface ServerPortForm {
  serverPort: number;
}

export default function ServerPortSettings() {
  const { t } = useTranslation();
  const { data, status, isError, refetch, mutateAsync } = useServerPort();
  const {
    handleSubmit,
    register,
    reset,
    setError,
    clearErrors,
    formState: { isSubmitting, isDirty, isValid, errors },
  } = useForm<ServerPortForm>({
    mode: 'onChange',
    defaultValues: { serverPort: 4001 },
  });

  useEffect(() => {
    reset({ serverPort: data.port });
  }, [data.pendingRestart, data.port, reset]);

  const onSubmit = async (formData: ServerPortForm) => {
    if (formData.serverPort < 1024 || formData.serverPort > 65535) {
      setError('serverPort', { message: t('validation.portRange') });
      return;
    }
    try {
      clearErrors('root');
      await mutateAsync(formData.serverPort);
    } catch (error) {
      setError('root', { message: maybeAxiosError(error) });
    }
  };

  const onReset = async () => {
    clearErrors('root');
    const result = await refetch();

    if (result.isError) {
      setError('root', { message: t('serverPortSettings.loadError') });
      return;
    }

    reset({ serverPort: result.data?.port ?? data.port });
  };

  const rootError = isError ? t('serverPortSettings.loadError') : errors.root?.message;

  return (
    <Panel.Section
      as='form'
      onSubmit={handleSubmit(onSubmit)}
      onKeyDown={(event) => preventEscape(event, onReset)}
      id='server-port-settings'
    >
      <Panel.Card>
        <Panel.SubHeader>
          {t('serverPortSettings.title')}
          <Panel.InlineElements>
            <Tag>{t('serverPortSettings.tag')}</Tag>
            <Button disabled={!isDirty || isSubmitting} variant='ghosted' onClick={onReset}>
              {t('common.revertToSaved')}
            </Button>
            <Button
              type='submit'
              form='server-port-settings'
              name='server-port-settings-submit'
              loading={isSubmitting}
              disabled={!isDirty || !isValid || isSubmitting}
              variant='primary'
            >
              {t('common.save')}
            </Button>
          </Panel.InlineElements>
        </Panel.SubHeader>
        {rootError && <Panel.Error>{rootError}</Panel.Error>}
        <Panel.Divider />
        <Panel.Section>
          <Panel.Loader isLoading={status === 'pending'} />
          {data.pendingRestart && <Info type='warning'>{t('serverPortSettings.pendingRestart')}</Info>}
          <Panel.ListGroup>
            <Panel.ListItem>
              <Panel.Field
                title={t('serverPortSettings.portTitle')}
                description={t('serverPortSettings.portDesc')}
                error={errors.serverPort?.message}
              />
              <Input
                id='serverPort'
                type='number'
                maxLength={5}
                style={{ width: '75px' }}
                {...register('serverPort', {
                  required: { value: true, message: t('validation.requiredField') },
                  max: { value: 65535, message: t('validation.portRange') },
                  min: { value: 1024, message: t('validation.portRange') },
                  pattern: {
                    value: isOnlyNumbers,
                    message: t('validation.numericOnly'),
                  },
                })}
              />
            </Panel.ListItem>
          </Panel.ListGroup>
        </Panel.Section>
      </Panel.Card>
    </Panel.Section>
  );
}
