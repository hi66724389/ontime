import { useTranslation } from 'react-i18next';

import useScrollIntoView from '../../../../common/hooks/useScrollIntoView';
import { usePing } from '../../../../common/hooks/useSocket';
import { isDocker } from '../../../../externals';
import type { PanelBaseProps } from '../../panel-list/PanelList';
import * as Panel from '../../panel-utils/PanelUtils';
import ClientControlPanel from './client-control/ClientControlPanel';
import LogExport from './NetworkLogExport';

export default function NetworkLogPanel({ location }: PanelBaseProps) {
  const { t } = useTranslation();
  const clientsRef = useScrollIntoView<HTMLDivElement>('clients', location);
  const logRef = useScrollIntoView<HTMLDivElement>('log', location);

  return (
    <>
      <Panel.Header>{t('networkPanel.title')}</Panel.Header>
      {isDocker && (
        <Panel.Section>
          <OntimeCloudStats />
        </Panel.Section>
      )}
      <div ref={logRef}>
        <LogExport />
      </div>
      <div ref={clientsRef}>
        <ClientControlPanel />
      </div>
    </>
  );
}

function OntimeCloudStats() {
  const { t } = useTranslation();
  const ping = usePing();

  return (
    <Panel.SubHeader>
      {t('networkPanel.ontimeCloud')}
      <Panel.Description>{t('networkPanel.currentPing', { ping: Math.round(ping) })}</Panel.Description>
    </Panel.SubHeader>
  );
}
