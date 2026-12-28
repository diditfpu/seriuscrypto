import { useEffect, useState } from 'react';
import { useLanguage } from '../i18n/useLanguage';
import { translateHtmlToEnglish, translateToEnglish } from '../i18n/translateClient';

export function useTranslatedText(text: string) {
  const { language } = useLanguage();
  const [translated, setTranslated] = useState({ source: '', value: '' });

  useEffect(() => {
    if (language !== 'en' || !text.trim()) {
      return;
    }

    let active = true;
    void translateToEnglish(text).then(async (value) => {
      if (!active) return;
      if (value.trim() === text.trim() && text.trim().split(/\s+/).length >= 3) {
        await new Promise((resolve) => window.setTimeout(resolve, 800));
        if (!active) return;
        value = await translateToEnglish(text);
      }
      if (active) setTranslated({ source: text, value });
    });

    return () => {
      active = false;
    };
  }, [language, text]);

  const ready = language === 'en' && translated.source === text;
  return {
    text: ready ? translated.value : text,
    isTranslating: language === 'en' && Boolean(text.trim()) && !ready,
  };
}

export function useTranslatedHtml(html: string) {
  const { language } = useLanguage();
  const [translated, setTranslated] = useState({ source: '', value: '' });

  useEffect(() => {
    if (language !== 'en' || !html.trim()) {
      return;
    }

    let active = true;
    void translateHtmlToEnglish(html).then((value) => {
      if (active) setTranslated({ source: html, value });
    });

    return () => {
      active = false;
    };
  }, [html, language]);

  const ready = language === 'en' && translated.source === html;
  return {
    html: ready ? translated.value : html,
    isTranslating: language === 'en' && Boolean(html.trim()) && !ready,
  };
}
