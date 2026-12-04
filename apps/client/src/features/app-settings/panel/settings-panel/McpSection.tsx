import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { generateUrl } from '../../../../common/api/session';
import CopyTag from '../../../../common/components/copy-tag/CopyTag';
import { serverURL } from '../../../../externals';
import * as Panel from '../../panel-utils/PanelUtils';

export default function McpSection() {
  const { t } = useTranslation();
  const [mcpEndpointUrl, setMcpEndpointUrl] = useState('');

  // generate url
  useEffect(() => {
    // the page origin is reachable wherever the user is browsing from,
    // and follows the deployment (cloud, reverse proxy, port mappings)
    // we are reusing the endpoint, so locking config and nav have no effect
    generateUrl({ baseUrl: serverURL, path: 'mcp', authenticate: true, lockConfig: false, lockNav: false })
      .then(setMcpEndpointUrl)
      .catch(() => {
        setMcpEndpointUrl('');
      });
  }, []);

  const mcpClientConfig = mcpEndpointUrl
    ? JSON.stringify({ mcpServers: { ontime: { url: mcpEndpointUrl } } }, null, 2)
    : '';

  return (
    <Panel.Section>
      <Panel.Card>
        <Panel.SubHeader>{t('mcpSettings.title')}</Panel.SubHeader>
        <Panel.Paragraph>{t('mcpSettings.description')}</Panel.Paragraph>
        <Panel.Divider />
        <Panel.ListGroup>
          <Panel.ListItem>
            <Panel.Field title={t('mcpSettings.endpointUrl')} description={t('mcpSettings.endpointUrlDesc')} />
            {mcpEndpointUrl && <CopyTag copyValue={mcpEndpointUrl}>{mcpEndpointUrl}</CopyTag>}
          </Panel.ListItem>
          <Panel.ListItem>
            <Panel.Field title={t('mcpSettings.clientConfig')} description={t('mcpSettings.clientConfigDesc')} />
            {mcpEndpointUrl && <CopyTag copyValue={mcpClientConfig}>{mcpClientConfig}</CopyTag>}
          </Panel.ListItem>
        </Panel.ListGroup>
      </Panel.Card>
    </Panel.Section>
  );
}
