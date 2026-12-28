import { useLanguage } from '../i18n/useLanguage';

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t('lang.switch')}
      className={`inline-flex items-center rounded-xl border border-white/[0.08] bg-black/45 p-0.5 font-mono text-[11px] font-bold ${
        compact ? '' : 'sm:p-1'
      }`}
    >
      {(['id', 'en'] as const).map((code, index) => (
        <span key={code} className="inline-flex items-center">
          {index > 0 && <span className="px-0.5 text-slate-600">|</span>}
          <button
            type="button"
            onClick={() => setLanguage(code)}
            aria-pressed={language === code}
            className={`rounded-lg px-2 py-1 transition-colors ${
              language === code
                ? 'border border-amber-400/30 bg-amber-400/20 text-amber-300'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {code === 'id' ? t('lang.id') : t('lang.en')}
          </button>
        </span>
      ))}
    </div>
  );
}
