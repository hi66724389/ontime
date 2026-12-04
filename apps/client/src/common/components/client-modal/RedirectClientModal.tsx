import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { IoArrowForward } from 'react-icons/io5';

import { baseURI } from '../../../externals';
import { navigatorConstants } from '../../../viewerConfig';
import useUrlPresets from '../../hooks-query/useUrlPresets';
import { setClientRemote } from '../../hooks/useSocket';
import Button from '../buttons/Button';
import Dialog from '../dialog/Dialog';
import Info from '../info/Info';
import Input from '../input/input/Input';
import ExternalLink from '../link/external-link/ExternalLink';
import Select from '../select/Select';

import style from './RedirectClientModal.module.scss';

interface RedirectClientModalProps {
  id: string;
  name: string;
  currentPath: string;
  origin: string;
  isOpen: boolean;
  onClose: () => void;
}

export function RedirectClientModal({ id, isOpen, name, currentPath, origin, onClose }: RedirectClientModalProps) {
  const { t } = useTranslation();
  const { data } = useUrlPresets();
  const [path, setPath] = useState(currentPath);
  const [selected, setSelected] = useState(`/${navigatorConstants[0].url}`);

  const { setRedirect } = setClientRemote;

  const handleRedirect = (newPath: string) => {
    if (newPath === '/' || newPath === currentPath) {
      return;
    }

    if (newPath.startsWith('preset-')) {
      setRedirect({ target: id, redirect: newPath.slice(7) });
    } else {
      setRedirect({ target: id, redirect: newPath });
    }

    onClose();
  };

  const enabledPresets = data.filter((preset) => preset.enabled);
  const settingsUrl = `${window.location.origin}${baseURI}/?settings=sharing__presets`;

  const viewOptions = [
    ...navigatorConstants.map((view) => ({
      value: `/${view.url}`,
      label: t(`views.${view.url}`, { defaultValue: view.label }),
    })),
    ...enabledPresets.map((preset) => ({
      value: `preset-${preset.alias}`,
      label: t('clientModal.urlPresetOption', { alias: preset.alias }),
    })),
  ];

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      showCloseButton
      showBackdrop
      title={t('clientModal.redirectTitle', { name })}
      bodyElements={
        <>
          <Info>
            <Info.Body>{t('clientModal.redirectInfo')}</Info.Body>
            <Info.Footer>
              <ExternalLink href={settingsUrl}>{t('clientModal.managePresets')}</ExternalLink>
            </Info.Footer>
          </Info>
          <section className={style.section}>
            <div className={style.sectionHeader}>
              <span className={style.label}>{t('clientModal.enterCustomPath')}</span>
              <span className={style.description}>{t('clientModal.enterCustomPathDesc')}</span>
            </div>
            <div className={style.inlineEntry}>
              <label className={style.textEntry}>
                <span className={style.origin}>{origin}</span>
                <Input
                  placeholder={t('clientModal.customPathPlaceholder')}
                  fluid
                  value={path}
                  onChange={(event) => setPath(event.target.value)}
                />
              </label>
              <Button
                variant='primary'
                aria-label={t('clientModal.redirectToCustomPathAria')}
                disabled={path === currentPath || path === ''}
                className={style.redirect}
                onClick={() => handleRedirect(path)}
              >
                {t('clientModal.redirect')}
                <IoArrowForward />
              </Button>
            </div>
          </section>
          <div className={style.separator} role='separator'>
            <span>{t('common.or')}</span>
          </div>
          <section className={style.section}>
            <div className={style.sectionHeader}>
              <span className={style.label}>{t('clientModal.selectViewOrPreset')}</span>
              <span className={style.description}>{t('clientModal.selectViewOrPresetDesc')}</span>
            </div>
            <div className={style.inlineEntry}>
              <label className={style.textEntry}>
                <span className={style.origin}>{origin}</span>
                <Select
                  fluid
                  options={viewOptions}
                  defaultValue={selected}
                  onValueChange={(value) => {
                    if (value === null) return;
                    setSelected(value);
                  }}
                />
              </label>
              <Button
                variant='primary'
                aria-label={t('clientModal.redirectToPresetAria')}
                className={style.redirect}
                disabled={selected === currentPath}
                onClick={() => handleRedirect(selected)}
              >
                {t('clientModal.redirect')} <IoArrowForward />
              </Button>
            </div>
          </section>
        </>
      }
    />
  );
}
