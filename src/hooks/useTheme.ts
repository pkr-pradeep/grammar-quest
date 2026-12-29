import { useSyncExternalStore } from 'react';
import {
  getThemeSnapshot,
  setThemePreference,
  subscribeTheme,
  toggleTheme,
  type ThemeSnapshot,
} from '../services/theme/themeService';

export function useTheme(): ThemeSnapshot & {
  isDark: boolean;
  setThemePreference: typeof setThemePreference;
  toggleTheme: typeof toggleTheme;
} {
  const snapshot = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeSnapshot,
  );

  return {
    ...snapshot,
    isDark: snapshot.resolved === 'dark',
    setThemePreference,
    toggleTheme,
  };
}
