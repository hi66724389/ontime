import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import * as Editor from '../../../common/components/editor-utils/EditorUtils';
import {
  Combo,
  Separator,
  Shortcut,
  ShortcutGroup,
  ShortcutGroups,
} from '../../../common/components/kbd/KeyboardShortcuts';
import { deviceAlt, deviceMod } from '../../../common/utils/deviceUtils';

import style from './EventEditorEmpty.module.scss';

export default memo(EventEditorEmpty);

function EventEditorEmpty() {
  const { t } = useTranslation();

  return (
    <div className={style.entryEditor} data-testid='editor-container'>
      <div className={style.shortcutSection}>
        <Editor.Title className={style.prompt}>{t('rundown.shortcutsTitle')}</Editor.Title>
        <ShortcutGroups>
          <ShortcutGroup title={t('rundown.groupSearch')}>
            <Shortcut label={t('rundown.shortcutFind')}>
              <Combo keys={[deviceMod, 'F']} />
            </Shortcut>
            <Shortcut label={t('rundown.shortcutSettings')}>
              <Combo keys={[deviceMod, ',']} />
            </Shortcut>
          </ShortcutGroup>

          <ShortcutGroup title={t('rundown.groupNavigation')}>
            <Shortcut label={t('rundown.shortcutSelectEntry')}>
              <Combo keys={[deviceAlt, '↑']} />
              <Separator />
              <Combo keys={[deviceAlt, '↓']} />
            </Shortcut>
            <Shortcut label={t('rundown.shortcutSelectGroup')}>
              <Combo keys={[deviceAlt, 'Shift', '↑']} />
              <Separator />
              <Combo keys={[deviceAlt, 'Shift', '↓']} />
            </Shortcut>
            <Shortcut label={t('rundown.shortcutJumpTopBottom')}>
              <Combo keys={['Home']} />
              <Separator />
              <Combo keys={['End']} />
            </Shortcut>
            <Shortcut label={t('rundown.shortcutPageUpDown')}>
              <Combo keys={['PgUp']} />
              <Separator />
              <Combo keys={['PgDn']} />
            </Shortcut>
            <Shortcut label={t('rundown.shortcutJumpCurrent')}>
              <Combo keys={[deviceAlt, 'L']} />
            </Shortcut>
            <Shortcut label={t('rundown.shortcutDeselect')}>
              <Combo keys={['Esc']} />
            </Shortcut>
          </ShortcutGroup>

          <ShortcutGroup title={t('rundown.groupEditing')}>
            <Shortcut label={t('rundown.shortcutReorder')}>
              <Combo keys={[deviceAlt, deviceMod, '↑']} />
              <Separator />
              <Combo keys={[deviceAlt, deviceMod, '↓']} />
            </Shortcut>
            <Shortcut label={t('rundown.shortcutCopy')}>
              <Combo keys={[deviceMod, 'C']} />
            </Shortcut>
            <Shortcut label={t('rundown.shortcutCut')}>
              <Combo keys={[deviceMod, 'X']} />
            </Shortcut>
            <Shortcut label={t('rundown.shortcutPasteBelow')}>
              <Combo keys={[deviceMod, 'V']} />
            </Shortcut>
            <Shortcut label={t('rundown.shortcutPasteAbove')}>
              <Combo keys={[deviceMod, 'Shift', 'V']} />
            </Shortcut>
            <Shortcut label={t('rundown.shortcutClone')}>
              <Combo keys={[deviceMod, 'D']} />
            </Shortcut>
            <Shortcut label={t('rundown.shortcutDelete')}>
              <Combo keys={[deviceAlt, 'Backspace']} />
            </Shortcut>
          </ShortcutGroup>

          <ShortcutGroup title={t('rundown.groupInsert')}>
            <Shortcut label={t('rundown.shortcutAddEvent')}>
              <Combo keys={[deviceAlt, 'E']} />
              <Separator />
              <Combo keys={[deviceAlt, 'Shift', 'E']} />
            </Shortcut>
            <Shortcut label={t('rundown.shortcutAddGroup')}>
              <Combo keys={[deviceAlt, 'G']} />
              <Separator />
              <Combo keys={[deviceAlt, 'Shift', 'G']} />
            </Shortcut>
            <Shortcut label={t('rundown.shortcutAddMilestone')}>
              <Combo keys={[deviceAlt, 'M']} />
              <Separator />
              <Combo keys={[deviceAlt, 'Shift', 'M']} />
            </Shortcut>
            <Shortcut label={t('rundown.shortcutAddDelay')}>
              <Combo keys={[deviceAlt, 'D']} />
              <Separator />
              <Combo keys={[deviceAlt, 'Shift', 'D']} />
            </Shortcut>
          </ShortcutGroup>
        </ShortcutGroups>
      </div>
    </div>
  );
}
