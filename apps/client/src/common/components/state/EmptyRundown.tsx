import { SupportedEntry } from 'ontime-types';
import { useTranslation as useI18n } from 'react-i18next';
import { IoAdd } from 'react-icons/io5';

import { useTranslation } from '../../../translation/TranslationProvider';
import Button from '../buttons/Button';
import EmptyFill from './EmptyFill';

import style from './EmptyRundown.module.scss';

interface EmptyRundownProps {
  handleAddNew?: (type: SupportedEntry) => void;
  className?: string;
}

export default function EmptyRundown({ handleAddNew, className }: EmptyRundownProps) {
  const { t } = useI18n();
  const { getLocalizedString } = useTranslation();
  return (
    <EmptyFill
      text={handleAddNew ? t('emptyRundown.title') : getLocalizedString('common.no_data')}
      className={className}
    >
      {handleAddNew && <p className={style.guidance}>{t('emptyRundown.guidance')}</p>}
      {handleAddNew && (
        <div className={style.inline}>
          <Button onClick={() => handleAddNew(SupportedEntry.Event)} variant='primary' size='large'>
            <IoAdd />
            {t('emptyRundown.createEvent')}
          </Button>
          <Button onClick={() => handleAddNew(SupportedEntry.Group)} variant='primary' size='large'>
            <IoAdd />
            {t('emptyRundown.createGroup')}
          </Button>
        </div>
      )}
    </EmptyFill>
  );
}
