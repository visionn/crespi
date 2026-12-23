import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import { config } from '../configuration/config';

const DEFAULT_POSITION = { x: 0, y: 0, z: 0 };

// Map monument config keys to the URL slugs used by the static SEO pages so
// that opening a document also updates the address bar (e.g. #/fabbrica).
const SLUGS = {
  fabbrica: 'fabbrica',
  cimitero: 'cimitero',
  case: 'case',
  chiesa: 'chiesa',
  casaMedico: 'casa-del-medico',
  info: 'info',
};
const SLUG_TO_KEY = Object.fromEntries(
  Object.entries(SLUGS).map(([key, slug]) => [slug, key]),
);

const DEFAULT_CONTROLS = {
  maxPolarAngle: Math.PI / 2,
  minPolarAngle: Math.PI / 2.5,
  minDistance: 19,
  maxDistance: 19,
  enablePan: false,
  enableDamping: true,
  dampingFactor: 0.08,
  screenSpacePanning: false,
  rotateSpeed: 0.85,
};

// English mode is currently disabled, so the interface is always Italian.
const initialState = {
  loading: true,
  language: 'ita',
  modelPositions: {},
  lookingAt: {
    name: null,
    title: '',
    subtitle: '',
    status: false,
    position: DEFAULT_POSITION,
    controls: DEFAULT_CONTROLS,
  },
  description: {
    name: null,
    title: '',
    subtitle: '',
    status: false,
  },
};

function appReducer(state, action) {
  switch (action.type) {
    case 'HIDE_LOADING_SCREEN':
      return state.loading ? { ...state, loading: false } : state;

    case 'SET_MODEL_POSITIONS':
      return {
        ...state,
        modelPositions: { ...state.modelPositions, ...action.payload },
      };

    case 'LOOKING_AT': {
      const id = action.payload;
      const entry = config[id];
      if (!entry?.text) return state;
      const localized = entry.text[state.language] ?? entry.text.ita;
      const position = state.modelPositions[id] ?? DEFAULT_POSITION;
      return {
        ...state,
        lookingAt: {
          name: id,
          title: localized.title,
          subtitle: localized.subtitle,
          status: true,
          position,
          controls: {
            ...DEFAULT_CONTROLS,
            minPolarAngle: 0,
            minDistance: 4,
            maxDistance: 9,
            rotateSpeed: 0.65,
          },
        },
      };
    }

    case 'DONT_LOOK':
      if (!state.lookingAt.status) return state;
      return {
        ...state,
        lookingAt: {
          ...state.lookingAt,
          status: false,
          position: DEFAULT_POSITION,
          controls: DEFAULT_CONTROLS,
        },
      };

    case 'SHOW_DESCRIPTION': {
      const id = action.payload;
      const entry = config[id];
      if (!entry?.text) return state;
      if (state.description.status && state.description.name === id) return state;
      const localized = entry.text[state.language] ?? entry.text.ita;
      return {
        ...state,
        description: {
          name: id,
          title: localized.title,
          subtitle: localized.subtitle,
          status: true,
        },
      };
    }

    case 'HIDE_DESCRIPTION':
      if (!state.description.status) return state;
      return {
        ...state,
        description: {
          ...state.description,
          status: false,
        },
      };

    default:
      return state;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const hideLoading = useCallback(
    () => dispatch({ type: 'HIDE_LOADING_SCREEN' }),
    [],
  );
  const setModelPositions = useCallback(
    positions => dispatch({ type: 'SET_MODEL_POSITIONS', payload: positions }),
    [],
  );
  const lookAt = useCallback(
    id => dispatch({ type: 'LOOKING_AT', payload: id }),
    [],
  );
  const dontLook = useCallback(() => dispatch({ type: 'DONT_LOOK' }), []);
  const showDescription = useCallback(
    id => {
      dispatch({ type: 'SHOW_DESCRIPTION', payload: id });
      const slug = SLUGS[id];
      if (slug && window.location.hash !== `#/${slug}`) {
        window.location.hash = `#/${slug}`;
      }
    },
    [],
  );
  const hideDescription = useCallback(() => {
    dispatch({ type: 'HIDE_DESCRIPTION' });
    if (window.location.hash) {
      // Remove the hash without adding a history entry, so the back button
      // does not re-open the document after it was closed.
      history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search,
      );
    }
  }, []);

  // Keep the open document in sync with the URL hash. This makes the address
  // bar reflect the document, and lets the back/forward buttons and any
  // hash links (e.g. from the monument navigation) open or close it.
  useEffect(() => {
    const applyHash = () => {
      const slug = window.location.hash.replace(/^#\//, '');
      const key = SLUG_TO_KEY[slug];
      if (key) {
        dispatch({ type: 'SHOW_DESCRIPTION', payload: key });
      } else {
        dispatch({ type: 'HIDE_DESCRIPTION' });
      }
    };
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      hideLoading,
      setModelPositions,
      lookAt,
      dontLook,
      showDescription,
      hideDescription,
    }),
    [
      state,
      hideLoading,
      setModelPositions,
      lookAt,
      dontLook,
      showDescription,
      hideDescription,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
