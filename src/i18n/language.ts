export type Language = 'id' | 'en';

export const LANGUAGE_STORAGE_KEY = 'seriuscrypto-lang';
export const DEFAULT_LANGUAGE: Language = 'id';

export function isLanguage(value: string | null | undefined): value is Language {
  return value === 'id' || value === 'en';
}

export function readQueryLanguage(search = window.location.search): Language | null {
  const value = new URLSearchParams(search).get('lang');
  return isLanguage(value) ? value : null;
}

export function readStoredLanguage(): Language | null {
  try {
    const value = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isLanguage(value) ? value : null;
  } catch {
    return null;
  }
}

export function persistLanguage(language: Language) {
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Ignore quota / private-mode failures.
  }
}

export function detectInitialLanguage(): Language {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;
  return readQueryLanguage() || readStoredLanguage() || DEFAULT_LANGUAGE;
}

export function localeFor(language: Language) {
  return language === 'en' ? 'en-US' : 'id-ID';
}

export function applyDocumentLanguage(language: Language) {
  document.documentElement.lang = language === 'en' ? 'en' : 'id';
}

export function syncLanguageQuery(language: Language) {
  const url = new URL(window.location.href);
  if (language === DEFAULT_LANGUAGE) {
    url.searchParams.delete('lang');
  } else {
    url.searchParams.set('lang', language);
  }
  const next = `${url.pathname}${url.search}${url.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next !== current) {
    window.history.replaceState(window.history.state, '', next);
  }
}
