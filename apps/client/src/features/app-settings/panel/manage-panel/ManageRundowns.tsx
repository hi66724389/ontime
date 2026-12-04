import { useDisclosure } from '@mantine/hooks';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  IoAdd,
  IoDocumentOutline,
  IoDownloadOutline,
  IoDuplicateOutline,
  IoEllipsisHorizontal,
  IoPencilOutline,
  IoTrash,
} from 'react-icons/io5';
import { TbGhost3 } from 'react-icons/tb';

import { downloadAllAsExcel, downloadAsExcel } from '../../../../common/api/excel';
import { maybeAxiosError } from '../../../../common/api/utils';
import Button from '../../../../common/components/buttons/Button';
import IconButton from '../../../../common/components/buttons/IconButton';
import Dialog from '../../../../common/components/dialog/Dialog';
import { DropdownMenu } from '../../../../common/components/dropdown-menu/DropdownMenu';
import Tag from '../../../../common/components/tag/Tag';
import { useMutateProjectRundowns, useProjectRundowns } from '../../../../common/hooks-query/useProjectRundowns';
import { cx } from '../../../../common/utils/styleUtils';
import { useDirectLinkToBackgroundEdit } from '../../../../views/cuesheet/useCuesheetRundownSelection';
import * as Panel from '../../panel-utils/PanelUtils';
import RundownRenameForm from './composite/RundownRenameForm';
import { ManageRundownForm } from './ManageRundownForm';

import style from './ManagePanel.module.scss';

export default function ManageRundowns() {
  const { t } = useTranslation();
  const { data } = useProjectRundowns();
  const { duplicate, remove, load, rename } = useMutateProjectRundowns();
  const [isOpenDelete, deleteHandlers] = useDisclosure();
  const [isOpenLoad, loadHandlers] = useDisclosure();
  const [isNewLoad, newHandlers] = useDisclosure();
  const [targetRundown, setTargetRundown] = useState('');
  const [renamingRundown, setRenamingRundown] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const openLoad = (id: string) => {
    setActionError(null);
    setTargetRundown(id);
    loadHandlers.open();
  };

  const openDelete = (id: string) => {
    setActionError(null);
    setTargetRundown(id);
    deleteHandlers.open();
  };

  const openRename = (id: string) => {
    setActionError(null);
    setRenamingRundown(id);
  };

  const submitRundownLoad = async () => {
    try {
      await load(targetRundown);
    } catch (error) {
      setActionError(t('manageRundowns.loadFailed', { error: maybeAxiosError(error) }));
    } finally {
      loadHandlers.close();
    }
  };

  const submitRundownDuplicate = async (id: string) => {
    setActionError(null);
    setRenamingRundown(null);
    setTargetRundown('');

    try {
      await duplicate(id);
    } catch (error) {
      setActionError(t('manageRundowns.duplicateFailed', { error: maybeAxiosError(error) }));
    }
  };

  const submitRundownRename = async (id: string, newTitle: string) => {
    try {
      await rename([id, newTitle]);
      setRenamingRundown(null);
    } catch (error) {
      setActionError(t('manageRundowns.renameFailed', { error: maybeAxiosError(error) }));
    }
  };

  const submitRundownDelete = async () => {
    try {
      await remove(targetRundown);
    } catch (error) {
      setActionError(t('manageRundowns.deleteFailed', { error: maybeAxiosError(error) }));
    } finally {
      deleteHandlers.close();
    }
  };

  const handleDownloadXlsx = async (rundownId: string, title: string) => {
    setActionError(null);
    try {
      await downloadAsExcel(rundownId, title);
    } catch (error) {
      setActionError(t('manageRundowns.exportFailed', { error: maybeAxiosError(error) }));
    }
  };

  const handleDownloadAll = async () => {
    setActionError(null);
    try {
      await downloadAllAsExcel();
    } catch (error) {
      setActionError(t('manageRundowns.exportAllFailed', { error: maybeAxiosError(error) }));
    }
  };

  const navigateToCuesheet = useDirectLinkToBackgroundEdit();

  return (
    <>
      <Panel.Section>
        <Panel.Card>
          <Panel.SubHeader>
            {t('manageRundowns.title')}
            <Panel.InlineElements>
              <Button onClick={handleDownloadAll}>
                {t('manageRundowns.exportAllXlsx')} <IoDocumentOutline />
              </Button>
              <Button
                onClick={() => {
                  setActionError(null);
                  newHandlers.open();
                }}
              >
                {t('manageRundowns.new')} <IoAdd />
              </Button>
            </Panel.InlineElements>
          </Panel.SubHeader>
          <Panel.Divider />
          <Panel.Section>
            {isNewLoad && <ManageRundownForm onClose={newHandlers.close} />}
            {actionError && <Panel.Error>{actionError}</Panel.Error>}
            <Panel.Table>
              <thead>
                <tr>
                  <th>{t('manageRundowns.colEntries')}</th>
                  <th style={{ width: '100%' }}>{t('manageRundowns.colTitle')}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {data?.rundowns?.map(({ id, numEntries, title }) => {
                  const isLoaded = data.loaded === id;
                  const isRenaming = renamingRundown === id;

                  if (isRenaming) {
                    return (
                      <tr key={id}>
                        <td colSpan={3}>
                          <RundownRenameForm
                            onCancel={() => setRenamingRundown(null)}
                            onSubmit={(newTitle: string) => submitRundownRename(id, newTitle)}
                            initialTitle={title}
                          />
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr key={id} className={cx([isLoaded && style.current])}>
                      <td>{numEntries}</td>
                      <td>
                        {title} {isLoaded && <Tag variant='active'>{t('manageRundowns.loaded')}</Tag>}
                      </td>
                      <td>
                        <DropdownMenu
                          render={<IconButton variant='ghosted-white' data-testId='rundown_menu' />}
                          items={[
                            {
                              type: 'item',
                              icon: IoPencilOutline,
                              label: t('common.rename'),
                              onClick: () => openRename(id),
                            },
                            {
                              type: 'item',
                              icon: IoDownloadOutline,
                              label: t('manageRundowns.load'),
                              onClick: () => openLoad(id),
                              disabled: isLoaded,
                            },
                            {
                              type: 'item',
                              icon: IoDocumentOutline,
                              label: t('manageRundowns.downloadXlsx'),
                              onClick: () => handleDownloadXlsx(id, title),
                            },
                            {
                              type: 'item',
                              icon: IoDuplicateOutline,
                              label: t('common.duplicate'),
                              onClick: () => submitRundownDuplicate(id),
                            },
                            {
                              type: 'item',
                              icon: TbGhost3,
                              label: t('manageRundowns.editInCuesheet'),
                              onClick: () => navigateToCuesheet(id),
                            },
                            { type: 'divider' },
                            {
                              type: 'destructive',
                              icon: IoTrash,
                              label: t('common.delete'),
                              onClick: () => openDelete(id),
                              disabled: isLoaded,
                            },
                          ]}
                        >
                          <IoEllipsisHorizontal />
                        </DropdownMenu>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Panel.Table>
          </Panel.Section>
        </Panel.Card>
      </Panel.Section>
      <Dialog
        isOpen={isOpenDelete}
        onClose={deleteHandlers.close}
        title={t('manageRundowns.deleteTitle')}
        showBackdrop
        showCloseButton
        bodyElements={
          <>
            {t('manageRundowns.deleteBody')} <br /> {t('manageRundowns.areYouSure')}
          </>
        }
        footerElements={
          <>
            <Button size='large' onClick={deleteHandlers.close}>
              {t('common.cancel')}
            </Button>
            <Button variant='destructive' size='large' onClick={submitRundownDelete}>
              {t('manageRundowns.deleteConfirm')}
            </Button>
          </>
        }
      />
      <Dialog
        isOpen={isOpenLoad}
        onClose={loadHandlers.close}
        title={t('manageRundowns.loadTitle')}
        showBackdrop
        showCloseButton
        bodyElements={
          <>
            {t('manageRundowns.loadBody')} <br /> {t('manageRundowns.areYouSure')}
          </>
        }
        footerElements={
          <>
            <Button size='large' onClick={loadHandlers.close}>
              {t('common.cancel')}
            </Button>
            <Button variant='primary' size='large' onClick={submitRundownLoad}>
              {t('manageRundowns.loadConfirm')}
            </Button>
          </>
        }
      />
    </>
  );
}
