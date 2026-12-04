import { useTranslation } from 'react-i18next';

import style from './TitleListEmpty.module.scss';

export default function TitleListEmpty() {
  const { t } = useTranslation();

  return (
    <div className={style.container}>
      <div className={style.emptyState}>
        <div className={style.emptyMessage}>
          <h3 className={style.emptyTitle}>{t('editor.noEventsTitle')}</h3>
          <p className={style.emptyBody}>{t('editor.noEventsBody')}</p>
        </div>
      </div>
    </div>
  );
}
