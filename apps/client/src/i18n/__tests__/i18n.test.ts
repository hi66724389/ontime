import { langEn } from 'ontime-types';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { langZhTw } from '../../translation/languages/zh-TW';
import i18n, { DEFAULT_LANGUAGE, LANGUAGE_STORAGE_KEY, getInitialLanguage, setAppLanguage } from '../index';
import { en } from '../locales/en';
import { zhTW } from '../locales/zh-TW';

function flattenDictionary(obj: Record<string, unknown>, prefix = ''): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, flattenDictionary(value as Record<string, unknown>, fullKey));
    } else {
      result[fullKey] = String(value ?? '');
    }
  }
  return result;
}

function extractPlaceholders(text: string): string[] {
  const matches = text.match(/\{\{\s*[\w.]+\s*\}\}/g);
  if (!matches) return [];
  return matches.map((m) => m.replace(/\{\{|\}\}|\s+/g, '')).sort();
}

describe('i18n locale dictionaries', () => {
  const flatEn = flattenDictionary(en);
  const flatZhTw = flattenDictionary(zhTW);
  const enKeys = Object.keys(flatEn).sort();
  const zhTwKeys = Object.keys(flatZhTw).sort();

  it('has 100% identical key structure between en and zh-TW', () => {
    expect(zhTwKeys).toEqual(enKeys);
  });

  it('has no empty string values in en or zh-TW', () => {
    for (const key of enKeys) {
      expect(flatEn[key].trim().length, `en.${key} should not be empty`).toBeGreaterThan(0);
      expect(flatZhTw[key].trim().length, `zh-TW.${key} should not be empty`).toBeGreaterThan(0);
    }
  });

  it('preserves identical interpolation placeholders between en and zh-TW', () => {
    for (const key of enKeys) {
      const enPlaceholders = extractPlaceholders(flatEn[key]);
      const zhPlaceholders = extractPlaceholders(flatZhTw[key]);
      expect(zhPlaceholders, `Placeholders mismatch for key "${key}"`).toEqual(enPlaceholders);
    }
  });
});

describe('view translation dictionaries (ontime-types vs zh-TW)', () => {
  const enViewKeys = Object.keys(langEn).sort();
  const zhTwViewKeys = Object.keys(langZhTw).sort();

  it('has 100% identical keys between langEn and langZhTw', () => {
    expect(zhTwViewKeys).toEqual(enViewKeys);
  });

  it('has no empty string values in langZhTw', () => {
    for (const key of enViewKeys) {
      const value = langZhTw[key as keyof typeof langZhTw];
      expect(value.trim().length, `langZhTw[${key}] should not be empty`).toBeGreaterThan(0);
    }
  });
});

describe('i18n initialization and language switching', () => {
  beforeEach(async () => {
    window.localStorage.removeItem(LANGUAGE_STORAGE_KEY);
    await setAppLanguage(DEFAULT_LANGUAGE);
  });

  afterEach(async () => {
    window.localStorage.removeItem(LANGUAGE_STORAGE_KEY);
    await setAppLanguage(DEFAULT_LANGUAGE);
  });

  it('defaults to zh-TW when localStorage has no saved preference', () => {
    expect(getInitialLanguage()).toBe('zh-TW');
    expect(i18n.language).toBe('zh-TW');
    expect(document.documentElement.lang).toBe('zh-TW');
  });

  it('switches to en, persists to localStorage, and updates <html lang>', async () => {
    await setAppLanguage('en');

    expect(i18n.language).toBe('en');
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(i18n.t('common.save')).toBe('Save');

    await setAppLanguage('zh-TW');

    expect(i18n.language).toBe('zh-TW');
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('zh-TW');
    expect(document.documentElement.lang).toBe('zh-TW');
    expect(i18n.t('common.save')).toBe('儲存');
  });
});
