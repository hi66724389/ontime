import { useTranslation } from 'react-i18next';

import * as Panel from '../../../panel-utils/PanelUtils';
import ClientList from './ClientList';

export default function ClientControlPanel() {
  const { t } = useTranslation();

  return (
    <Panel.Section>
      <Panel.Card>
        <Panel.SubHeader>{t('networkPanel.manageClients')}</Panel.SubHeader>
        <Panel.Divider />
        <ClientList />
      </Panel.Card>
    </Panel.Section>
  );
}
