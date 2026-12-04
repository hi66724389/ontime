import { ProjectStartup } from 'ontime-types';

import i18n from '../../../i18n';

type StartupMessage = { type: 'info' | 'warning'; text: string };

/**
 * Explains which project the server loaded on startup
 * Without a startup reason, eg: the dialog opened from the menu, there is nothing to explain
 * @param isCloud the corrupt files folder is not reachable in Ontime Cloud
 */
export function getStartupMessage(projectStartup: ProjectStartup | null, isCloud: boolean): StartupMessage | null {
  switch (projectStartup?.reason) {
    case 'first-run':
      return { type: 'info', text: i18n.t('welcome.firstRunMsg') };
    case 'resumed':
      return { type: 'info', text: i18n.t('welcome.resumedMsg', { project: projectStartup.project }) };
    case 'recovered': {
      const failure = i18n.t('welcome.recoveredFailure', {
        failedProject: projectStartup.failedProject,
        project: projectStartup.project,
      });
      const recovery = isCloud ? i18n.t('welcome.recoveredCloud') : i18n.t('welcome.recoveredLocal');
      return { type: 'warning', text: `${failure} ${recovery}` };
    }
    default:
      return null;
  }
}

/**
 * A resumed session greets the user back, so it does not read as a fresh start
 */
export function getWelcomeTitle(projectStartup: ProjectStartup | null): string {
  return projectStartup?.reason === 'resumed' ? i18n.t('welcome.welcomeBack') : i18n.t('welcome.welcomeToOntime');
}
