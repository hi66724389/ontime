import { Dialog } from '@base-ui/react/dialog';
import { useDisclosure, useFullscreenDocument } from '@mantine/hooks';
import { memo, PropsWithChildren, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IoArrowBack,
  IoClose,
  IoExpand,
  IoGlobeOutline,
  IoLockClosedOutline,
  IoPencilOutline,
  IoSwapVertical,
} from 'react-icons/io5';
import { LuCoffee } from 'react-icons/lu';
import { useLocation } from 'react-router';

import { dashboardUrl, isLocalhost, supportsFullscreen } from '../../../externals';
import { canUseWakeLock, useKeepAwakeOptions } from '../../../features/keep-awake/useWakeLock';
import { AppLanguage, setAppLanguage } from '../../../i18n';
import { navigatorConstants } from '../../../viewerConfig';
import useUrlPresets from '../../hooks-query/useUrlPresets';
import { useIsSmallScreen } from '../../hooks/useIsSmallScreen';
import { useClientStore } from '../../stores/clientStore';
import { useViewOptionsStore } from '../../stores/viewOptions';
import IconButton from '../buttons/IconButton';
import { RenameClientModal } from '../client-modal/RenameClientModal';
import Eyebrow from '../eyebrow/Eyebrow';
import ClientLink from './client-link/ClientLink';
import EditorNavigation from './editor-navigation/EditorNavigation';
import NavigationMenuItem from './navigation-menu-item/NavigationMenuItem';
import NavigationMenuToggle from './navigation-menu-item/NavigationMenuToggle';
import OtherAddresses from './other-addresses/OtherAddresses';

import style from './NavigationMenu.module.scss';

interface NavigationMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export default memo(NavigationMenu);
function NavigationMenu({ isOpen, onClose }: NavigationMenuProps) {
  const { t, i18n } = useTranslation();
  const id = useClientStore((store) => store.id);
  const name = useClientStore((store) => store.name);
  const isSmallScreen = useIsSmallScreen();

  const [isRenameOpen, handlers] = useDisclosure(false);
  const { fullscreen, toggle } = useFullscreenDocument();
  const { mirror, toggleMirror } = useViewOptionsStore();
  const { keepAwake, toggleKeepAwake } = useKeepAwakeOptions();
  const location = useLocation();
  // keyboard focus opens on the close button, so a repeated Enter never follows a link out of the app
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const currentLang: AppLanguage = i18n.language === 'en' ? 'en' : 'zh-TW';
  const nextLang: AppLanguage = currentLang === 'zh-TW' ? 'en' : 'zh-TW';

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className={style.backdrop} />
        <RenameClientModal id={id} name={name} isOpen={isRenameOpen} onClose={handlers.close} />
        <Dialog.Popup className={style.drawer} initialFocus={closeButtonRef}>
          <div className={style.header}>
            <div className={style.headerText}>
              <Dialog.Title className={style.title}>Ontime</Dialog.Title>
              {name && <span className={style.clientName}>{name}</span>}
            </div>
            <IconButton
              ref={closeButtonRef}
              variant='subtle-white'
              size='large'
              aria-label={t('nav.closeMenu')}
              onClick={onClose}
            >
              <IoClose />
            </IconButton>
          </div>
          {dashboardUrl && (
            <a href={dashboardUrl} className={style.cloudLink}>
              <IoArrowBack />
              <span className={style.cloudLinkLabel}>{t('nav.backToDashboard')}</span>
              <span className={style.cloudLinkTag}>{t('nav.ontimeCloud')}</span>
            </a>
          )}
          <div className={style.body}>
            <MenuGroup label={t('nav.thisScreen')}>
              {supportsFullscreen && (
                <NavigationMenuToggle
                  checked={fullscreen}
                  icon={<IoExpand />}
                  label={t('nav.fullscreen')}
                  onToggle={toggle}
                />
              )}
              <NavigationMenuToggle
                checked={mirror}
                icon={<IoSwapVertical />}
                label={t('nav.flipScreen')}
                onToggle={() => toggleMirror()}
              />
              {canUseWakeLock && (
                <NavigationMenuToggle
                  checked={keepAwake}
                  icon={<LuCoffee />}
                  label={t('nav.keepAwake')}
                  onToggle={toggleKeepAwake}
                />
              )}
              <NavigationMenuItem onClick={handlers.open}>
                <IoPencilOutline />
                {t('nav.renameClient')}
              </NavigationMenuItem>
              <NavigationMenuItem onClick={() => void setAppLanguage(nextLang)}>
                <IoGlobeOutline />
                {`${t('language.label')}: ${currentLang === 'zh-TW' ? t('language.shortZhTW') : t('language.shortEn')}`}
              </NavigationMenuItem>
            </MenuGroup>

            <MenuGroup label={t('nav.ontimeApp')}>
              <EditorNavigation />
              <ClientLink
                to='cuesheet'
                current={location.pathname === '/cuesheet'}
                postAction={isSmallScreen ? onClose : undefined}
              >
                <IoLockClosedOutline />
                {t('views.cuesheet')}
              </ClientLink>
              <ClientLink
                to='op'
                current={location.pathname === '/op'}
                postAction={isSmallScreen ? onClose : undefined}
              >
                <IoLockClosedOutline />
                {t('views.operator')}
              </ClientLink>
            </MenuGroup>

            <MenuGroup label={t('nav.views')}>
              {navigatorConstants.map((route) => (
                <ClientLink
                  key={route.url}
                  to={route.url}
                  current={location.pathname === `/${route.url}`}
                  postAction={isSmallScreen ? onClose : undefined}
                >
                  {t(`views.${route.url}`, { defaultValue: route.label })}
                </ClientLink>
              ))}
            </MenuGroup>

            <PresetNavigation isSmallScreen={isSmallScreen} onClose={onClose} />
          </div>

          {isLocalhost && <OtherAddresses currentLocation={location.pathname} />}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function MenuGroup({ label, children }: PropsWithChildren<{ label: string }>) {
  return (
    <div className={style.group}>
      <div className={style.groupLabel}>
        <Eyebrow>{label}</Eyebrow>
      </div>
      {children}
    </div>
  );
}

function PresetNavigation({ isSmallScreen, onClose }: { isSmallScreen: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const location = useLocation();
  const { data: urlPresets } = useUrlPresets();
  const navPresets = urlPresets.filter((preset) => preset.enabled && preset.displayInNav);

  if (navPresets.length === 0) return null;

  return (
    <MenuGroup label={t('nav.presets')}>
      {navPresets.map((preset) => (
        <ClientLink
          key={preset.alias}
          to={`preset/${preset.alias}`}
          current={location.pathname === `/preset/${preset.alias}`}
          postAction={isSmallScreen ? onClose : undefined}
        >
          {preset.alias}
        </ClientLink>
      ))}
    </MenuGroup>
  );
}
