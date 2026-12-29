import { useEffect } from 'react';
import { EditorialLayout } from '../layouts/EditorialLayout';
import { useMarketData } from '../hooks/useMarketData';
import { resetSEO, setSEO } from '../lib/seo';
import { CONTACT_EMAIL, PAGE_SEO, SITE_URL } from '../../shared/site';
import { useLanguage } from '../i18n/useLanguage';

export function PrivacyPage() {
  const { prices, btcData, isLive } = useMarketData();
  const { t } = useLanguage();
  const seo = PAGE_SEO.privacy;

  useEffect(() => {
    setSEO({
      title: seo.title,
      description: seo.description,
      ogType: 'website',
      ogUrl: `${SITE_URL}/privacy`,
      canonical: `${SITE_URL}/privacy`,
    });
    return () => resetSEO();
  }, [seo.description, seo.title]);

  return (
    <EditorialLayout prices={prices} btcData={btcData} isLive={isLive}>
      <article className="mx-auto max-w-3xl space-y-8">
        <header className="border-b border-white/[0.08] pb-6">
          <p className="text-xs font-mono font-bold uppercase tracking-widest text-amber-400">{t('privacy.kicker')}</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{t('privacy.title')}</h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
            {t('privacy.lead')}
          </p>
        </header>

        <section className="editorial-card space-y-3 rounded-2xl p-5 sm:p-7">
          <h2 className="text-lg font-bold text-white">{t('privacy.controller')}</h2>
          <p className="text-sm leading-relaxed text-slate-300">
            {t('privacy.controllerBody')}{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-amber-300 hover:underline">
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </section>

        <section className="editorial-card space-y-3 rounded-2xl p-5 sm:p-7">
          <h2 className="text-lg font-bold text-white">{t('privacy.data')}</h2>
          <p className="text-sm leading-relaxed text-slate-300">
            {t('privacy.dataP1')}
          </p>
          <p className="text-sm leading-relaxed text-slate-300">
            {t('privacy.dataP2')}
          </p>
        </section>

        <section className="editorial-card space-y-3 rounded-2xl p-5 sm:p-7">
          <h2 className="text-lg font-bold text-white">{t('privacy.cookies')}</h2>
          <p className="text-sm leading-relaxed text-slate-300">
            {t('privacy.cookiesBody')}
          </p>
        </section>

        <section className="editorial-card space-y-3 rounded-2xl p-5 sm:p-7">
          <h2 className="text-lg font-bold text-white">{t('privacy.rights')}</h2>
          <p className="text-sm leading-relaxed text-slate-300">
            {t('privacy.rightsBody')}
          </p>
        </section>
      </article>
    </EditorialLayout>
  );
}
