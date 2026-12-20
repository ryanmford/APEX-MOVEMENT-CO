export type ThemeMode = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'apex_hq_theme_v1';

export function syncThemeDom(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.hqTheme = theme;
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.style.colorScheme = theme;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) {
    meta.content = theme === 'dark' ? '#030303' : '#fafafa';
  }
}

/**
 * Resolves initial client theme in strict priority order:
 * 1. Explicit `?theme=dark|light` URL handoff
 * 2. Pre-paint resolved DOM truth (`document.documentElement.dataset.hqTheme`) so storage-blocked
 *    sessions where `index.html` already stripped `?theme=` never flip back during hydration
 * 3. Saved `localStorage` preference
 * 4. OS `prefers-color-scheme: light` fallback (defaulting to `'dark'`)
 */
export function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const param = new URLSearchParams(window.location.search).get('theme');
    if (param === 'light' || param === 'dark') {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, param);
      } catch {
        // Ignore storage access errors in restricted contexts
      }
      return param;
    }
  } catch {
    // Ignore URL parsing errors
  }

  if (typeof document !== 'undefined') {
    const prePaintTheme = document.documentElement?.dataset?.hqTheme;
    if (prePaintTheme === 'light' || prePaintTheme === 'dark') {
      return prePaintTheme;
    }
  }

  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }

  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: light)').matches
  ) {
    return 'light';
  }
  return 'dark';
}
