import { Dialog } from '@base-ui/react/dialog';
import type { PropsWithChildren } from 'react';
import { useTranslation } from 'react-i18next';
import { IoClose } from 'react-icons/io5';

import IconButton from '../../../common/components/buttons/IconButton';
import * as Editor from '../../../common/components/editor-utils/EditorUtils';
import { Combo, Shortcut, ShortcutGroup, ShortcutGroups } from '../../../common/components/kbd/KeyboardShortcuts';

interface HelpOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  note?: string;
}

export default function HelpOverlay({ isOpen, onClose, note, children }: PropsWithChildren<HelpOverlayProps>) {
  const { t } = useTranslation();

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
        <Dialog.Backdrop className='teleprompter__help' />
        <Dialog.Popup className='teleprompter__help-card' data-testid='teleprompter-help'>
          <div className='teleprompter__help-header'>
            <Dialog.Title render={<Editor.Title className='teleprompter__help-title' />}>
              {t('teleprompterHelp.title')}
            </Dialog.Title>
            <IconButton variant='subtle-white' size='large' onClick={onClose} aria-label={t('common.close')}>
              <IoClose />
            </IconButton>
          </div>

          {note && <p className='teleprompter__help-note'>{note}</p>}
          <ShortcutGroups>
            {children}
            <ShortcutGroup title={t('teleprompterHelp.helpGroup')}>
              <Shortcut label={t('teleprompterHelp.showList')}>
                <Combo keys={['?']} />
              </Shortcut>
            </ShortcutGroup>
          </ShortcutGroups>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
