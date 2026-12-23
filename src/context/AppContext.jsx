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

// Hash routes for the single-page app. The immersive scene is the "virtual
// view"; each monument has a virtual view (#/cimitero) and an info page
// (#/cimitero/info). The project page is #/info.
function parseHash(hash) {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts.length === 0) return { type: 'home' };
  const [first, second] = parts;
  if (first === 'info') return { type: 'info' };
  if (second === 'info') return { type: 'monumentInfo', slug: first };
  return { type: 'monument', slug: first };
}

const DEFAULT_CONTROLS = {
  maxPolarAngle: Math.PI / 2,
  minPolarAngle: Math.PI / 3,
  minDistance: 10,
  maxDistance: 28,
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
  const setHash = useCallback(h => {
    if (window.location.hash !== h) {
      window.location.hash = h;
    }
  }, []);

  const lookAt = useCallback(
    id => {
      if (id === 'info') return;
      dispatch({ type: 'LOOKING_AT', payload: id });
      const slug = SLUGS[id];
      if (slug) setHash(`#/${slug}`);
    },
    [setHash],
  );
  const dontLook = useCallback(() => {
    dispatch({ type: 'DONT_LOOK' });
    // Return to the home virtual view and drop the route without adding a
    // history entry, so the back button does not re-open the monument.
    if (window.location.hash) {
      history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search,
      );
    }
  }, []);
  const showDescription = useCallback(
    id => {
      dispatch({ type: 'SHOW_DESCRIPTION', payload: id });
      if (id === 'info') {
        setHash('#/info');
      } else {
        const slug = SLUGS[id];
        if (slug) setHash(`#/${slug}/info`);
      }
    },
    [setHash],
  );
  const hideDescription = useCallback(() => {
    dispatch({ type: 'HIDE_DESCRIPTION' });
    const route = parseHash(window.location.hash);
    if (route.type === 'monumentInfo') {
      // Close the info page and return to the monument's virtual view.
      setHash(`#/${route.slug}`);
    } else if (route.type === 'info') {
      // Close the project page and drop the route.
      if (window.location.hash) {
        history.replaceState(
          null,
          '',
          window.location.pathname + window.location.search,
        );
      }
    }
  }, [setHash]);

  // The URL hash is the source of truth for the current route. Parse it and
  // drive the app state (virtual view / info page) so deep links, the back
  // and forward buttons and any hash link all behave consistently.
  useEffect(() => {
    const applyHash = () => {
      const route = parseHash(window.location.hash);
      const key = route.slug ? SLUG_TO_KEY[route.slug] : null;
      switch (route.type) {
        case 'home':
          dispatch({ type: 'DONT_LOOK' });
          dispatch({ type: 'HIDE_DESCRIPTION' });
          break;
        case 'monument':
          if (key) {
            dispatch({ type: 'LOOKING_AT', payload: key });
          } else {
            dispatch({ type: 'DONT_LOOK' });
          }
          dispatch({ type: 'HIDE_DESCRIPTION' });
          break;
        case 'monumentInfo':
          if (key) {
            dispatch({ type: 'LOOKING_AT', payload: key });
            dispatch({ type: 'SHOW_DESCRIPTION', payload: key });
          } else {
            dispatch({ type: 'DONT_LOOK' });
            dispatch({ type: 'HIDE_DESCRIPTION' });
          }
          break;
        case 'info':
          dispatch({ type: 'DONT_LOOK' });
          dispatch({ type: 'SHOW_DESCRIPTION', payload: 'info' });
          break;
        default:
          break;
      }
    };
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, []);

  // On a deep link to a monument, the 3D models may not be loaded yet, so the
  // camera target would default to the origin. Re-apply the lookAt once the
  // monument's position is known.
  const { modelPositions, lookingAt } = state;
  useEffect(() => {
    if (lookingAt.status && lookingAt.name && modelPositions[lookingAt.name]) {
      dispatch({ type: 'LOOKING_AT', payload: lookingAt.name });
    }
  }, [modelPositions, lookingAt.name, lookingAt.status]);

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
