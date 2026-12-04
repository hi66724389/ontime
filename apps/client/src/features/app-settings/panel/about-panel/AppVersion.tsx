import { useTranslation } from 'react-i18next';

import ExternalLink from '../../../../common/components/link/external-link/ExternalLink';
import useAppVersion from '../../../../common/hooks-query/useAppVersion';
import { appVersion, isOntimeCloud, websiteUrl } from '../../../../externals';
import * as Panel from '../../panel-utils/PanelUtils';

import style from './AppVersion.module.scss';

export default function AppVersion() {
  const { t } = useTranslation();
  const { data, isError } = useAppVersion();

  if (isError) {
    return (
      <Panel.ListItem>
        <Panel.Field title={`Ontime ${appVersion}`} description='' error={t('about.fetchError')} />
      </Panel.ListItem>
    );
  }

  if (data.hasUpdates) {
    return (
      <Panel.ListItem>
        <Panel.Field
          title={
            <>
              <span className={style.updateIndicator} aria-hidden='true' />
              {`Ontime ${appVersion}`}
            </>
          }
          description={
            isOntimeCloud
              ? t('about.updateAvailableCloud', { version: data.version })
              : t('about.updateAvailableLocal', { version: data.version })
          }
        />
        {!isOntimeCloud && <ExternalLink href={websiteUrl}>{t('about.downloadLatest')}</ExternalLink>}
      </Panel.ListItem>
    );
  }

  return (
    <Panel.ListItem>
      <Panel.Field title={`Ontime ${appVersion}`} description={t('about.latestVersion')} />
    </Panel.ListItem>
  );
}
