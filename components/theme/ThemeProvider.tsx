'use client';

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

const STORAGE_KEY = 'orbit-theme';

type ThemeContextValue = {
  preference: ThemePreference;
  resolved: ResolvedTheme;
  setPreference: (value: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readPreference(): ThemePreference {
  if (typeof window === 'undefined') return 'system';
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
  } catch {
    /* ignore */
  }
  return 'system';
}

function resolveTheme(preference: ThemePreference): ResolvedTheme {
  return preference === 'system' ? getSystemTheme() : preference;
}

/** Single apply path used by boot script, provider, and toggle. */
export function applyTheme(resolved: ResolvedTheme) {
  const root = document.documentElement;
  root.dataset.theme = resolved;
  root.style.colorScheme = resolved;
  root.classList.remove('light', 'dark');
  root.classList.add(resolved);
}

const preferenceListeners = new Set<() => void>();
let cachedPreference: ThemePreference | null = null;

function subscribePreference(onStoreChange: () => void) {
  preferenceListeners.add(onStoreChange);
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const onSystem = () => {
    // Always notify — resolved theme may change even when preference stays "system".
    if (readPreference() === 'system') {
      cachedPreference = null;
      applyTheme(getSystemTheme());
      onStoreChange();
    }
  };
  mq.addEventListener('change', onSystem);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cachedPreference = null;
      const pref = readPreference();
      applyTheme(resolveTheme(pref));
      onStoreChange();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    preferenceListeners.delete(onStoreChange);
    mq.removeEventListener('change', onSystem);
    window.removeEventListener('storage', onStorage);
  };
}

function getPreferenceSnapshot(): ThemePreference {
  if (cachedPreference === null) cachedPreference = readPreference();
  return cachedPreference;
}

function getServerPreferenceSnapshot(): ThemePreference {
  return 'system';
}

function notifyPreference() {
  cachedPreference = null;
  preferenceListeners.forEach((l) => l());
}

/**
 * Inline boot script — prevents flash of wrong theme before hydration.
 * Must stay in sync with applyTheme() above.
 */
export const themeBootScript = `
(function(){
  try {
    var key = '${STORAGE_KEY}';
    var pref = localStorage.getItem(key) || 'system';
    if (pref !== 'light' && pref !== 'dark' && pref !== 'system') pref = 'system';
    var dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var resolved = pref === 'system' ? (dark ? 'dark' : 'light') : pref;
    var root = document.documentElement;
    root.dataset.theme = resolved;
    root.style.colorScheme = resolved;
    root.classList.remove('light', 'dark');
    root.classList.add(resolved);
  } catch (e) {
    var r = document.documentElement;
    r.dataset.theme = 'dark';
    r.style.colorScheme = 'dark';
    r.classList.remove('light');
    r.classList.add('dark');
  }
})();
`;

export function ThemeProvider({ children }: { children: ReactNode }) {
  const preference = useSyncExternalStore(
    subscribePreference,
    getPreferenceSnapshot,
    getServerPreferenceSnapshot,
  );

  const resolved = resolveTheme(preference);

  useLayoutEffect(() => {
    applyTheme(resolved);
  }, [resolved]);

  const setPreference = useCallback((value: ThemePreference) => {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      /* ignore */
    }
    cachedPreference = value;
    applyTheme(resolveTheme(value));
    notifyPreference();
  }, []);

  const value = useMemo(
    () => ({ preference, resolved, setPreference }),
    [preference, resolved, setPreference],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return ctx;
}
