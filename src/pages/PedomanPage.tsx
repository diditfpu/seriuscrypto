import { useEffect } from 'react';
import { EditorialLayout } from '../layouts/EditorialLayout';
import { useMarketData } from '../hooks/useMarketData';
import { resetSEO, setSEO } from '../lib/seo';
import { CONTACT_EMAIL, PAGE_SEO, SITE_URL } from '../../shared/site';
import { useLanguage } from '../i18n/useLanguage';

export function PedomanPage() {
  const { prices, btcData, isLive } = useMarketData();
  const { t } = useLanguage();
  const seo = PAGE_SEO.pedoman;

  useEffect(() => {
    setSEO({
      title: seo.title,
      description: seo.description,
      ogType: 'website',
      ogUrl: `${SITE_URL}/pedoman-media-siber`,
      canonical: `${SITE_URL}/pedoman-media-siber`,
    });
    return () => resetSEO();
  }, [seo.description, seo.title]);

  return (
    <EditorialLayout prices={prices} btcData={btcData} isLive={isLive}>
      <article className="mx-auto max-w-3xl space-y-8">
        <header className="border-b border-white/[0.08] pb-6">
          <p className="text-xs font-mono font-bold uppercase tracking-widest text-amber-400">{t('guidelines.kicker')}</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{t('guidelines.title')}</h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
            {t('guidelines.lead')}
          </p>
        </header>

        <section className="editorial-card space-y-3 rounded-2xl p-5 sm:p-7">
          <h2 className="text-lg font-bold text-white">{t('guidelines.accuracy')}</h2>
          <p className="text-sm leading-relaxed text-slate-300">
            {t('guidelines.accuracyBody')}
          </p>
        </section>

        <section className="editorial-card space-y-3 rounded-2xl p-5 sm:p-7">
          <h2 className="text-lg font-bold text-white">{t('guidelines.independence')}</h2>
          <p className="text-sm leading-relaxed text-slate-300">
            {t('guidelines.independenceBody')}
          </p>
        </section>

        <section className="editorial-card space-y-3 rounded-2xl p-5 sm:p-7">
          <h2 className="text-lg font-bold text-white">{t('guidelines.corrections')}</h2>
          <p className="text-sm leading-relaxed text-slate-300">
            {t('guidelines.correctionsBody')}{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-amber-300 hover:underline">
              {CONTACT_EMAIL}
            </a>{' '}
            {t('guidelines.correctionsTail')}
          </p>
        </section>

        <p className="text-sm text-slate-400">
          <a href="/about" className="text-amber-300 hover:underline">
            {t('guidelines.profile')}
          </a>
          {' · '}
          <a href="/privacy" className="text-amber-300 hover:underline">
            {t('footer.privacy')}
          </a>
          {' · '}
          <a href="/contact" className="text-amber-300 hover:underline">
            {t('footer.contact')}
          </a>
        </p>
      </article>
    </EditorialLayout>
  );
}
