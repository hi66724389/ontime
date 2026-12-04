import { useDisclosure } from '@mantine/hooks';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

import Button from '../../../../common/components/buttons/Button';
import Dialog from '../../../../common/components/dialog/Dialog';
import Info from '../../../../common/components/info/Info';
import { useElectronEvent } from '../../../../common/hooks/useElectronEvent';
import { isLocalhost, isOntimeCloud } from '../../../../externals';
import * as Panel from '../../panel-utils/PanelUtils';

export default function ShutdownPanel() {
  const { t } = useTranslation();
  const { isElectron, sendToElectron } = useElectronEvent();
  const [isOpen, handler] = useDisclosure();
  const cancelRef = useRef<HTMLButtonElement | null>(null);

  const sendShutdown = () => {
    sendToElectron('shutdown', 'now');
    handler.close();
  };

  const canShutdown = isElectron || isLocalhost;

  return (
    <>
      <Panel.Header>{t('shutdown.title')}</Panel.Header>
      <Panel.Section>
        <Panel.Card>
          <Panel.SubHeader>{t('shutdown.subHeader')}</Panel.SubHeader>
          <Panel.Divider />
          {isOntimeCloud ? (
            <Info type='warning'>{t('shutdown.cloudWarning')}</Info>
          ) : (
            <Panel.Field title={t('shutdown.stopServerTitle')} description={t('shutdown.stopServerDesc')} />
          )}
          {!isOntimeCloud && (
            <Panel.Section>
              <Button variant='destructive' onClick={handler.open} disabled={!canShutdown}>
                {t('shutdown.title')}
              </Button>
              {!canShutdown && <Panel.Description>{t('shutdown.localhostOnly')}</Panel.Description>}
            </Panel.Section>
          )}
        </Panel.Card>
      </Panel.Section>
      <Dialog
        isOpen={isOpen}
        title={t('shutdown.title')}
        showCloseButton
        onClose={handler.close}
        bodyElements={
          <Panel.Paragraph>
            {t('shutdown.confirmBody1')} <br /> {t('shutdown.confirmBody2')}
          </Panel.Paragraph>
        }
        footerElements={
          <>
            <Button ref={cancelRef} onClick={handler.close} variant='ghosted-white'>
              {t('common.cancel')}
            </Button>
            <Button variant='destructive' onClick={sendShutdown} disabled={!canShutdown}>
              {t('shutdown.subHeader')}
            </Button>
          </>
        }
      />
    </>
  );
}
