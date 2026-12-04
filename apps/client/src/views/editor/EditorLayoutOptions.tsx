import { memo, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { IoCheckmark } from 'react-icons/io5';
import { LuLayoutDashboard } from 'react-icons/lu';

import IconButton from '../../common/components/buttons/IconButton';
import { DropdownMenu, DropdownMenuOption } from '../../common/components/dropdown-menu/DropdownMenu';
import { EditorLayoutMode, useEditorLayout } from './useEditorLayout';

export default memo(EditorLayoutOptions);
function EditorLayoutOptions() {
  const { t } = useTranslation();
  const { layoutMode, setLayoutMode } = useEditorLayout();

  const items = useMemo<DropdownMenuOption[]>(
    () => [
      {
        type: 'item',
        label: t('editor.layoutPlanning'),
        description: t('editor.layoutPlanningDesc'),
        icon: layoutMode === EditorLayoutMode.PLANNING ? IoCheckmark : undefined,
        onClick: () => setLayoutMode(EditorLayoutMode.PLANNING),
      },
      {
        type: 'item',
        label: t('editor.layoutTracking'),
        description: t('editor.layoutTrackingDesc'),
        icon: layoutMode === EditorLayoutMode.TRACKING ? IoCheckmark : undefined,
        onClick: () => setLayoutMode(EditorLayoutMode.TRACKING),
      },
      {
        type: 'item',
        label: t('editor.layoutControl'),
        description: t('editor.layoutControlDesc'),
        icon: layoutMode === EditorLayoutMode.CONTROL ? IoCheckmark : undefined,
        onClick: () => setLayoutMode(EditorLayoutMode.CONTROL),
      },
    ],
    [layoutMode, setLayoutMode, t],
  );

  return (
    <DropdownMenu
      render={<IconButton aria-label={t('editor.layoutModeAria')} variant='subtle-white' size='xlarge' />}
      items={items}
    >
      <LuLayoutDashboard />
    </DropdownMenu>
  );
}
