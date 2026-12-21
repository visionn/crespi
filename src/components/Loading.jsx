import { useApp } from '../context/AppContext';
import styles from '../styles/Loading.module.css';

export function Loading() {
  const { loading } = useApp();
  const className = loading
    ? styles.container
    : `${styles.container} ${styles.hidden}`;

  return (
    <div className={className}>
      <div className={styles.element}>crespi</div>
    </div>
  );
}
