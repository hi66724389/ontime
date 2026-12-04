import { useDisclosure } from '@mantine/hooks';
import { Client } from 'ontime-types';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import Button from '../../../../../common/components/buttons/Button';
import { RedirectClientModal } from '../../../../../common/components/client-modal/RedirectClientModal';
import { RenameClientModal } from '../../../../../common/components/client-modal/RenameClientModal';
import Tag from '../../../../../common/components/tag/Tag';
import { setClientRemote } from '../../../../../common/hooks/useSocket';
import { useClientStore } from '../../../../../common/stores/clientStore';
import { cx } from '../../../../../common/utils/styleUtils';
import * as Panel from '../../../panel-utils/PanelUtils';

import style from './ClientControlPanel.module.scss';

export default function ClientList() {
  const { t } = useTranslation();
  const id = useClientStore((store) => store.id);
  const clients = useClientStore((store) => store.clients);
  const [isOpenRedirect, redirectHandler] = useDisclosure();
  const [isOpenRename, renameHandler] = useDisclosure();
  const { setIdentify } = setClientRemote;

  const [targetId, setTargetId] = useState('');

  const openRename = (targetId: string) => {
    setTargetId(targetId);
    renameHandler.open();
  };

  const openRedirect = (targetId: string) => {
    setTargetId(targetId);
    redirectHandler.open();
  };

  const ontimeClients = Object.entries(clients).filter(([_, { type }]) => type === 'ontime');
  const otherClients = Object.entries(clients).filter(([_, { type }]) => type !== 'ontime');

  const targetClient: Client | undefined = clients[targetId];

  return (
    <>
      {isOpenRedirect && targetClient !== undefined && (
        <RedirectClientModal
          id={targetId}
          name={targetClient.name}
          origin={targetClient.origin}
          currentPath={targetClient.path}
          isOpen={isOpenRedirect}
          onClose={redirectHandler.close}
        />
      )}
      {isOpenRename && (
        <RenameClientModal
          id={targetId}
          name={targetClient?.name}
          isOpen={isOpenRename}
          onClose={renameHandler.close}
        />
      )}
      <Panel.Section>
        <Panel.Title>{t('networkPanel.ontimeClients', { count: ontimeClients.length })}</Panel.Title>
        <Panel.Table>
          <thead>
            <tr>
              <td style={{ width: '20%' }}>{t('networkPanel.clientName')}</td>
              <td>{t('networkPanel.path')}</td>
              <td className={style.actionsHeader} />
            </tr>
          </thead>
          <tbody>
            {ontimeClients.length === 0 && (
              <Panel.TableEmpty
                title={t('networkPanel.noOntimeClientsTitle')}
                description={t('networkPanel.noOntimeClientsDesc')}
              />
            )}
            {ontimeClients.map(([key, client]) => {
              const { identify, name, path } = client;
              const isCurrent = id === key;
              return (
                <tr key={key} className={cx([isCurrent && style.current])}>
                  <Panel.InlineElements relation='inner' as='td'>
                    {isCurrent && <Tag variant='active'>{t('networkPanel.selfTag')}</Tag>}
                    {name}
                  </Panel.InlineElements>
                  <td className={style.copiable}>{path}</td>
                  <td className={style.actionsCell}>
                    <Panel.InlineElements relation='inner' align='end' className={style.actionsGroup}>
                      <Button
                        size='small'
                        className={`${identify ? style.blink : ''}`}
                        disabled={isCurrent}
                        variant={identify ? 'primary' : 'subtle'}
                        data-testid={isCurrent ? '' : 'not-self-identify'}
                        onClick={() => {
                          setIdentify({ target: key, identify: !identify });
                        }}
                      >
                        {t('networkPanel.identify')}
                      </Button>
                      <Button
                        size='small'
                        data-testid={isCurrent ? '' : 'not-self-rename'}
                        onClick={() => openRename(key)}
                      >
                        {t('common.rename')}
                      </Button>

                      <Button
                        size='small'
                        disabled={isCurrent}
                        data-testid={isCurrent ? '' : 'not-self-redirect'}
                        onClick={() => openRedirect(key)}
                      >
                        {t('networkPanel.redirect')}
                      </Button>
                    </Panel.InlineElements>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Panel.Table>
      </Panel.Section>
      <Panel.Divider />
      <Panel.Section>
        <Panel.Title>{t('networkPanel.otherClients', { count: otherClients.length })}</Panel.Title>
        <Panel.Table>
          <thead>
            <tr>
              <td className={style.halfWidthNoWrap}>{t('networkPanel.clientName')}</td>
              <td className={style.halfWidthNoWrap}>{t('networkPanel.clientType')}</td>
            </tr>
          </thead>
          <tbody>
            {otherClients.length === 0 && (
              <Panel.TableEmpty
                title={t('networkPanel.noOtherClientsTitle')}
                description={t('networkPanel.noOtherClientsDesc')}
              />
            )}
            {otherClients.map(([key, client]) => {
              const { name, type } = client;

              return (
                <tr key={key}>
                  <td>{name}</td>
                  <td>{type}</td>
                </tr>
              );
            })}
          </tbody>
        </Panel.Table>
      </Panel.Section>
    </>
  );
}
