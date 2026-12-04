import { useTranslation } from 'react-i18next';

import useScrollIntoView from '../../../../common/hooks/useScrollIntoView';
import { preventEscape } from '../../../../common/utils/keyEvent';
import { isOntimeCloud } from '../../../../externals';
import GenerateLinkFormExport from '../../../sharing/GenerateLinkFormExport';
import type { PanelBaseProps } from '../../panel-list/PanelList';
import * as Panel from '../../panel-utils/PanelUtils';
import InfoNif from '../network-panel/NetworkInterfaces';
import ReportSettings from './ReportSettings';
import URLPresets from './URLPresets';

export default function FeaturePanel({ location }: PanelBaseProps) {
  const { t } = useTranslation();
  const presetsRef = useScrollIntoView<HTMLDivElement>('presets', location);
  const linkRef = useScrollIntoView<HTMLDivElement>('link', location);
  const reportRef = useScrollIntoView<HTMLDivElement>('report', location);

  return (
    <>
      <Panel.Header>{t('sharingPanel.title')}</Panel.Header>
      <div ref={presetsRef}>
        <URLPresets />
      </div>
      <div ref={linkRef}>
        <Panel.Section>
          <Panel.Card>
            <Panel.SubHeader>{t('sharingPanel.shareLink')}</Panel.SubHeader>
            {!isOntimeCloud && (
              <>
                <Panel.Paragraph>{t('sharingPanel.streamingInterfaces')}</Panel.Paragraph>
                <InfoNif />
              </>
            )}
            <Panel.Divider />
            <div onKeyDown={(event) => preventEscape(event)}>
              <GenerateLinkFormExport />
            </div>
          </Panel.Card>
        </Panel.Section>
      </div>
      <div ref={reportRef}>
        <ReportSettings />
      </div>
    </>
  );
}
