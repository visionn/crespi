import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import styles from '../styles/Toast.module.css';

const FOCUS_HINT_DELAY_MS = 10000;

export function Toast() {
  const { lookingAt, showDescription } = useApp();
  const [showEscHint, setShowEscHint] = useState(false);

  useEffect(() => {
    setShowEscHint(false);
    if (!lookingAt.status) return undefined;

    const timer = setTimeout(() => {
      setShowEscHint(true);
    }, FOCUS_HINT_DELAY_MS);

    return () => clearTimeout(timer);
  }, [lookingAt.status, lookingAt.name]);

  const handleOpen = () => {
    if (lookingAt.name) {
      showDescription(lookingAt.name);
    }
  };

  const className = lookingAt.status
    ? `${styles.toasty} ${styles.visible}`
    : `${styles.toasty} ${styles.hidden}`;

  return (
    <div className={className} role="button" tabIndex={0} onClick={handleOpen}>
      <h1 className={styles.title}>{lookingAt.title}</h1>
      <div className={styles.subtitle}>{lookingAt.subtitle}</div>
      {showEscHint && (
        <div className={styles.escHint}>Premi esc per uscire dal focus</div>
      )}
    </div>
  );
}
