import { Suspense, lazy } from 'react';
import { useApp } from '../context/AppContext';
import { MonumentPage } from './MonumentPage';
import styles from '../styles/Description.module.css';

const InfoPage = lazy(() => import('./InfoPage'));

export function Description() {
  const { description, language, hideDescription } = useApp();

  const containerClass = description.status
    ? `${styles.container} ${styles.open}`
    : `${styles.container} ${styles.closed}`;

  return (
    <div className={containerClass} aria-hidden={!description.status}>
      <div className={styles.top}>
        <button
          type="button"
          aria-label="Chiudi"
          className={styles.closeButton}
          onClick={hideDescription}
        >
          ×
        </button>
      </div>

      {description.status && description.name && (
        <Suspense fallback={<div className={styles.skeleton} />}>
          {description.name === 'info' ? (
            <InfoPage language={language} />
          ) : (
            <MonumentPage
              name={description.name}
              language={language}
              title={description.title}
            />
          )}
        </Suspense>
      )}
    </div>
  );
}
