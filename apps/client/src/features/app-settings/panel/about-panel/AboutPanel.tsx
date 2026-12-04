import { useTranslation } from 'react-i18next';

import Info from '../../../../common/components/info/Info';
import {
  buyMeACoffeeUrl,
  discordUrl,
  documentationUrl,
  githubSponsorUrl,
  githubUrl,
  subredditUrl,
  websiteUrl,
  youtubeUrl,
} from '../../../../externals';
import * as Panel from '../../panel-utils/PanelUtils';
import AppVersion from './AppVersion';
import CloudPanel from './CloudPanel';
import ExternalLinkRow from './ExternalLinkRow';

export default function AboutPanel() {
  const { t } = useTranslation();

  return (
    <>
      <Panel.Header>{t('about.title')}</Panel.Header>
      <Panel.Section>
        <Panel.Card>
          <Panel.SubHeader>Ontime</Panel.SubHeader>
          <Panel.Divider />
          <Info>{t('about.info')}</Info>
          <Panel.ListGroup>
            <ExternalLinkRow href={websiteUrl} title='www.getontime.no' description={t('about.websiteDesc')} />
            <ExternalLinkRow
              href={githubSponsorUrl}
              title={t('about.githubSponsors')}
              description={t('about.githubSponsorsDesc')}
            />
            <ExternalLinkRow
              href={buyMeACoffeeUrl}
              title={t('about.buyMeACoffee')}
              description={t('about.buyMeACoffeeDesc')}
            />
          </Panel.ListGroup>
        </Panel.Card>
      </Panel.Section>
      <CloudPanel />
      <Panel.Section>
        <Panel.Card>
          <Panel.SubHeader>{t('about.currentVersion')}</Panel.SubHeader>
          <Panel.Divider />
          <Panel.ListGroup>
            <AppVersion />
          </Panel.ListGroup>
        </Panel.Card>
      </Panel.Section>
      <Panel.Section>
        <Panel.Card>
          <Panel.SubHeader>{t('about.helpfulLinks')}</Panel.SubHeader>
          <Panel.Divider />
          <Panel.ListGroup>
            <ExternalLinkRow
              href={documentationUrl}
              title={t('about.readDocs')}
              description={t('about.readDocsDesc')}
            />
            <ExternalLinkRow href={githubUrl} title='GitHub' description={t('about.githubDesc')} />
            <ExternalLinkRow href={youtubeUrl} title='YouTube' description={t('about.youtubeDesc')} />
            <ExternalLinkRow href={discordUrl} title='Discord' description={t('about.discordDesc')} />
            <ExternalLinkRow href={subredditUrl} title='Reddit' description={t('about.redditDesc')} />
          </Panel.ListGroup>
        </Panel.Card>
      </Panel.Section>
    </>
  );
}
