import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  applyDocumentLanguage,
  detectInitialLanguage,
  persistLanguage,
  readQueryLanguage,
  syncLanguageQuery,
  type Language,
} from './language';
import { translate } from './messages';
import { LanguageContext, type LanguageContextValue } from './useLanguage';

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => detectInitialLanguage());

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    persistLanguage(next);
    applyDocumentLanguage(next);
    syncLanguageQuery(next);
  }, []);

  useEffect(() => {
    persistLanguage(language);
    applyDocumentLanguage(language);
    if (readQueryLanguage()) {
      syncLanguageQuery(language);
    }
  }, [language]);

  useEffect(() => {
    const syncFromUrl = () => {
      const queryLanguage = readQueryLanguage();
      if (queryLanguage && queryLanguage !== language) {
        setLanguage(queryLanguage);
      }
    };
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, [language, setLanguage]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      t: (key) => translate(language, key),
    }),
    [language, setLanguage],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
