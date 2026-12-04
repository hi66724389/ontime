import { useTranslation } from 'react-i18next';
import { IoLockClosedOutline } from 'react-icons/io5';
import { useNavigate } from 'react-router';

import { useIsSmallDevice } from '../../../hooks/useIsSmallDevice';
import NavigationMenuItem from '../navigation-menu-item/NavigationMenuItem';

export default function EditorNavigation() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isSmallDevice = useIsSmallDevice();

  if (!isSmallDevice) {
    return (
      <NavigationMenuItem active={location.pathname === '/editor'} onClick={() => navigate('/editor')}>
        <IoLockClosedOutline />
        {t('views.editor')}
      </NavigationMenuItem>
    );
  }

  return (
    <>
      <NavigationMenuItem active={location.pathname === '/timercontrol'} onClick={() => navigate('/timercontrol')}>
        <IoLockClosedOutline />
        {t('nav.timerControls')}
      </NavigationMenuItem>

      <NavigationMenuItem active={location.pathname === '/messagecontrol'} onClick={() => navigate('/messagecontrol')}>
        <IoLockClosedOutline />
        {t('nav.messageControls')}
      </NavigationMenuItem>

      <NavigationMenuItem active={location.pathname === '/rundown'} onClick={() => navigate('/rundown')}>
        <IoLockClosedOutline />
        {t('nav.rundown')}
      </NavigationMenuItem>
    </>
  );
}
