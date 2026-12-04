import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import Button from '../../../common/components/buttons/Button';
import { setClientRemote } from '../../hooks/useSocket';
import Dialog from '../dialog/Dialog';
import Input from '../input/input/Input';

import style from './RenameClientModal.module.scss';

interface RenameClientModalProps {
  id: string;
  name?: string;
  isOpen: boolean;
  onClose: () => void;
}

export function RenameClientModal({ id, name: currentName = '', isOpen, onClose }: RenameClientModalProps) {
  const { t } = useTranslation();
  const [name, setName] = useState(currentName);

  const { setClientName } = setClientRemote;

  const handleRename = () => {
    if (name !== currentName && name !== '') {
      setClientName({ target: id, rename: name });
    }
    onClose();
  };

  const canSubmit = name !== currentName && name !== '';

  return (
    <Dialog
      isOpen={isOpen}
      title={t('clientModal.renameTitle', { name: currentName })}
      showCloseButton
      showBackdrop
      onClose={onClose}
      bodyElements={
        <div className={style.form}>
          <label className={style.label}>
            {t('clientModal.clientName')}
            <Input
              height='large'
              fluid
              autoComplete='off'
              placeholder={t('clientModal.newNamePlaceholder')}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
        </div>
      }
      footerElements={
        <>
          <Button variant='subtle' size='large' onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button variant='primary' size='large' onClick={handleRename} disabled={!canSubmit}>
            {t('common.submit')}
          </Button>
        </>
      }
    />
  );
}
