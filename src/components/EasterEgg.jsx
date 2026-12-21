import styles from '../styles/Scene.module.css';

export function EasterEgg({ status }) {
  const className = status ? `${styles.egg} ${styles.eggVisible}` : styles.egg;
  return (
    <div className={className}>
      <div>{'Creato con 💖 da visionn☄️'}</div>
    </div>
  );
}
