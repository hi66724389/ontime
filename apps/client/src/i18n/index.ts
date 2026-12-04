import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { en } from './locales/en';
import { zhTW } from './locales/zh-TW';

export const LANGUAGE_STORAGE_KEY = 'ontime-ui-language';
export const DEFAULT_LANGUAGE = 'zh-TW' as const;
export const SUPPORTED_LANGUAGES = ['zh-TW', 'en'] as const;
export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export function isSupportedLanguage(lang: string | null | undefined): lang is AppLanguage {
  return lang === 'zh-TW' || lang === 'en';
}

export function getInitialLanguage(): AppLanguage {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (isSupportedLanguage(stored)) {
        return stored;
      }
    }
  } catch {
    // ignore storage access errors
  }
  return DEFAULT_LANGUAGE;
}

function syncDocumentLanguage(lng: string) {
  try {
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.lang = lng;
    }
  } catch {
    // ignore
  }
  try {
    if (typeof window !== 'undefined' && window.localStorage && isSupportedLanguage(lng)) {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lng);
    }
  } catch {
    // ignore
  }
}

const initialLanguage = getInitialLanguage();

void i18n.use(initReactI18next).init({
  resources: {
    'zh-TW': { translation: zhTW },
    en: { translation: en },
  },
  lng: initialLanguage,
  fallbackLng: 'en',
  supportedLngs: [...SUPPORTED_LANGUAGES],
  interpolation: {
    escapeValue: false,
  },
  returnNull: false,
});

if (typeof document !== 'undefined' && document.documentElement) {
  document.documentElement.lang = i18n.language || initialLanguage;
}

i18n.on('languageChanged', syncDocumentLanguage);

export function setAppLanguage(lng: AppLanguage) {
  return i18n.changeLanguage(lng);
}

export default i18n;
