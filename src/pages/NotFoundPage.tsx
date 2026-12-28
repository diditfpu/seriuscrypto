import { useEffect } from 'react';
import { EditorialLayout } from '../layouts/EditorialLayout';
import { useMarketData } from '../hooks/useMarketData';
import { resetSEO, setSEO } from '../lib/seo';
import { useLanguage } from '../i18n/useLanguage';

export function NotFoundPage() {
  const { prices, btcData, isLive } = useMarketData();
  const { t } = useLanguage();

  useEffect(() => {
    setSEO({
      title: 'Halaman tidak ditemukan | SeriusCryptoID',
      description: 'Halaman yang Anda tuju tidak tersedia di SeriusCryptoID.',
      robots: 'noindex, follow',
    });
    return () => resetSEO();
  }, []);

  return (
    <EditorialLayout prices={prices} btcData={btcData} isLive={isLive}>
      <div className="mx-auto max-w-xl rounded-2xl border border-white/[0.08] bg-[#101218] p-8 text-center">
        <p className="text-xs font-mono font-bold uppercase tracking-widest text-amber-400">404</p>
        <h1 className="mt-2 text-3xl font-extrabold text-white">{t('notFound.title')}</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          {t('notFound.lead')}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a href="/" className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950">
            {t('nav.home')}
          </a>
          <a href="/news" className="rounded-xl border border-amber-400/30 px-4 py-2 text-xs font-bold text-amber-300">
            {t('nav.news')}
          </a>
        </div>
      </div>
    </EditorialLayout>
  );
}
