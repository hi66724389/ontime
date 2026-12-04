import { Toolbar } from '@base-ui/react/toolbar';
import { useDisclosure } from '@mantine/hooks';
import { memo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { IoEllipsisHorizontal, IoList, IoTrash } from 'react-icons/io5';

import Button from '../../../common/components/buttons/Button';
import IconButton from '../../../common/components/buttons/IconButton';
import Dialog from '../../../common/components/dialog/Dialog';
import { DropdownMenu } from '../../../common/components/dropdown-menu/DropdownMenu';
import { useEntryActionsContext } from '../../../common/context/EntryActionsContext';
import useAppSettingsNavigation from '../../app-settings/useAppSettingsNavigation';
import { useEventSelection } from '../useEventSelection';

import style from './RundownHeader.module.scss';

interface RundownMenuProps {
  allowNavigation?: boolean;
}

export default memo(RundownMenu);
function RundownMenu({ allowNavigation }: RundownMenuProps) {
  const { t } = useTranslation();
  const [isOpen, handlers] = useDisclosure();

  const clearSelectedEvents = useEventSelection((state) => state.clearSelectedEvents);
  const { deleteAllEntries } = useEntryActionsContext();
  const { setLocation } = useAppSettingsNavigation();

  const deleteAll = useCallback(() => {
    deleteAllEntries();
    clearSelectedEvents();
    handlers.close();
  }, [clearSelectedEvents, deleteAllEntries, handlers]);

  return (
    <>
      <div className={style.apart}>
        <DropdownMenu
          render={<Toolbar.Button render={<IconButton variant='subtle-white' aria-label={t('rundown.menuAria')} />} />}
          items={[
            {
              type: 'item',
              label: t('rundown.manageRundowns'),
              icon: IoList,
              onClick: () => setLocation('manage__rundowns'),
              disabled: !allowNavigation,
            },
            { type: 'divider' },
            {
              type: 'destructive',
              label: t('rundown.clearAll'),
              icon: IoTrash,
              onClick: handlers.open,
            },
          ]}
        >
          <IoEllipsisHorizontal />
        </DropdownMenu>
      </div>

      <Dialog
        isOpen={isOpen}
        onClose={handlers.close}
        title={t('rundown.clearTitle')}
        showBackdrop
        showCloseButton
        bodyElements={
          <>
            {t('rundown.clearBody')} <br /> {t('rundown.areYouSure')}
          </>
        }
        footerElements={
          <>
            <Button variant='ghosted-white' size='large' onClick={handlers.close}>
              {t('common.cancel')}
            </Button>
            <Button variant='destructive' size='large' onClick={deleteAll}>
              {t('rundown.deleteAll')}
            </Button>
          </>
        }
      />
    </>
  );
}
