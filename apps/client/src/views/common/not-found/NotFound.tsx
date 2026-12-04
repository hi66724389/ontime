import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import EmptyImage from '../../../assets/images/empty.svg?react';
import { getIsNavigationLocked } from '../../../externals';

import linkStyle from '../../../common/components/link/app-link/AppLink.module.scss';
import style from './NotFound.module.scss';

const alternateViews = [
  { key: 'views.timer', to: '/timer' },
  { key: 'views.backstage', to: '/backstage' },
  { key: 'views.countdown', to: '/countdown' },
];

export default function NotFound() {
  const { t } = useTranslation();
  const canNavigate = !getIsNavigationLocked();

  return (
    <div className={style.notFound}>
      <section className={style.content}>
        <EmptyImage className={style.illustration} aria-hidden />
        <h1>{t('notFound.title')}</h1>
        <p>{canNavigate ? t('notFound.canNavigate') : t('notFound.locked')}</p>
        {canNavigate ? (
          <nav className={style.actions} aria-label={t('notFound.otherViewsAria')}>
            {alternateViews.map((view) => (
              <Link key={view.to} to={view.to} className={linkStyle.link}>
                {t(view.key)}
              </Link>
            ))}
          </nav>
        ) : null}
      </section>
    </div>
  );
}
