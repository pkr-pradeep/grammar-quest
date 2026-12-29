/**
 * ============================================================================
 * GRAMMAR QUEST — THEME SERVICE (LIGHT / DARK / SYSTEM)
 * ============================================================================
 * Manages light/dark theme persistence in localStorage, OS color-scheme sync,
 * and immediate root `.dark` class + colorScheme synchronization.
 * ============================================================================
 */

export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'grammar-quest.theme.v1';

export function parseStoredThemePreference(raw: string | null): ThemePreference {
  if (raw === 'light' || raw === 'dark' || raw === 'system') {
    return raw;
  }
  return 'system';
}

export function resolveTheme(
  preference: ThemePreference,
  systemPrefersDark: boolean,
): ResolvedTheme {
  if (preference === 'dark') return 'dark';
  if (preference === 'light') return 'light';
  return systemPrefersDark ? 'dark' : 'light';
}

function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function readStoredPreference(): ThemePreference {
  if (typeof window === 'undefined') return 'system';
  try {
    return parseStoredThemePreference(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'system';
  }
}

export interface ThemeSnapshot {
  preference: ThemePreference;
  resolved: ResolvedTheme;
}

let currentPreference: ThemePreference = readStoredPreference();
let currentSnapshot: ThemeSnapshot = {
  preference: currentPreference,
  resolved: resolveTheme(currentPreference, getSystemPrefersDark()),
};

const themeListeners = new Set<() => void>();
let mediaWatcherInstalled = false;

export function applyResolvedThemeToDom(resolved: ResolvedTheme): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', resolved === 'dark');
  root.style.colorScheme = resolved;

  const metaTheme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.content = resolved === 'dark' ? '#111626' : '#FDFCF9';
  }
}

function refreshSnapshot(): void {
  const nextResolved = resolveTheme(currentPreference, getSystemPrefersDark());
  const unchanged =
    currentSnapshot.preference === currentPreference &&
    currentSnapshot.resolved === nextResolved;

  applyResolvedThemeToDom(nextResolved);
  if (unchanged) return;

  currentSnapshot = {
    preference: currentPreference,
    resolved: nextResolved,
  };
  themeListeners.forEach((listener) => listener());
}

function ensureSystemMediaWatcher(): void {
  if (
    mediaWatcherInstalled ||
    typeof window === 'undefined' ||
    typeof window.matchMedia !== 'function'
  ) {
    return;
  }
  mediaWatcherInstalled = true;
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const onChange = () => {
    if (currentPreference === 'system') {
      refreshSnapshot();
    }
  };
  if (typeof media.addEventListener === 'function') {
    media.addEventListener('change', onChange);
  }
}

export function initializeTheme(): ThemeSnapshot {
  currentPreference = readStoredPreference();
  refreshSnapshot();
  ensureSystemMediaWatcher();
  return currentSnapshot;
}

export function getThemeSnapshot(): ThemeSnapshot {
  return currentSnapshot;
}

export function subscribeTheme(listener: () => void): () => void {
  ensureSystemMediaWatcher();
  themeListeners.add(listener);
  return () => themeListeners.delete(listener);
}

export function setThemePreference(preference: ThemePreference): void {
  currentPreference = preference;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, preference);
    } catch {
      // Ignore storage quota / privacy mode failures gracefully.
    }
  }
  refreshSnapshot();
}

export function toggleTheme(): ResolvedTheme {
  const next: ResolvedTheme = currentSnapshot.resolved === 'dark' ? 'light' : 'dark';
  setThemePreference(next);
  return next;
}
