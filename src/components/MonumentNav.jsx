import { useApp } from '../context/AppContext';
import { config } from '../configuration/config';
import styles from '../styles/MonumentNav.module.css';

// Order and labels mirror the monuments that have a dedicated page.
// (The interactive "centro" model is an easter egg, not a page.)
const NAV_IDS = ['fabbrica', 'cimitero', 'case', 'chiesa', 'casaMedico'];

export function MonumentNav() {
  const { language, showDescription } = useApp();

  return (
    <nav className={styles.nav} aria-label="Monumenti">
      {NAV_IDS.map(id => {
        const localized = config[id]?.text?.[language] ?? config[id]?.text?.ita;
        if (!localized) return null;
        return (
          <button
            key={id}
            type="button"
            className={styles.item}
            onClick={() => showDescription(id)}
          >
            {localized.title}
          </button>
        );
      })}
    </nav>
  );
}
