import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  THEME_STORAGE_KEY,
  parseStoredThemePreference,
  resolveTheme,
} from './themeService';

describe('Theme Service', () => {
  it('parses valid stored theme preferences and falls back safely to system', () => {
    assert.equal(THEME_STORAGE_KEY, 'grammar-quest.theme.v1');
    assert.equal(parseStoredThemePreference('light'), 'light');
    assert.equal(parseStoredThemePreference('dark'), 'dark');
    assert.equal(parseStoredThemePreference('system'), 'system');
    assert.equal(parseStoredThemePreference(null), 'system');
    assert.equal(parseStoredThemePreference(''), 'system');
    assert.equal(parseStoredThemePreference('midnight'), 'system');
  });

  it('resolves explicit and system theme preferences accurately', () => {
    assert.equal(resolveTheme('light', true), 'light');
    assert.equal(resolveTheme('light', false), 'light');
    assert.equal(resolveTheme('dark', false), 'dark');
    assert.equal(resolveTheme('dark', true), 'dark');
    assert.equal(resolveTheme('system', true), 'dark');
    assert.equal(resolveTheme('system', false), 'light');
  });
});
