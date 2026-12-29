import { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowRight, Newspaper, Sparkles, TrendingDown, TrendingUp } from 'lucide-react';
import { EditorialLayout } from '../layouts/EditorialLayout';
import { ArticleCard } from '../components/ArticleCard';
import { Pagination } from '../components/Pagination';
import { useMarketData } from '../hooks/useMarketData';
import { getPublishedArticles, type ArticleSummary } from '../services/articles';
import { formatUSD } from '../services/coingecko';
import { resetSEO } from '../lib/seo';
import { useLanguage } from '../i18n/useLanguage';

const MarketWidget = lazy(() =>
  import('../components/MarketWidget').then((m) => ({ default: m.MarketWidget })),
);
const CommunitySection = lazy(() =>
  import('../components/CommunitySection').then((m) => ({ default: m.CommunitySection })),
);
const AnnouncementPopup = lazy(() =>
  import('../components/AnnouncementPopup').then((m) => ({ default: m.AnnouncementPopup })),
);

const QUICK_COINS = [
  {
    id: 'bitcoin',
    name: 'Bitcoin',
    label: 'BTC',
    accent: 'text-amber-300',
    badgeClass: 'bg-[#f7931a]/15 border-[#f7931a]/35 text-[#f7931a]',
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M16.95 11.41c.82-.57 1.36-1.48 1.24-2.66-.16-1.6-1.45-2.36-3.25-2.66V3.5h-1.62v2.5c-.43 0-.86.01-1.29.02V3.5h-1.62v2.58H7.15v1.73h1.2c.66 0 .88.34.94.74v6.86c-.04.35-.24.71-.86.71H7.22l-.32 1.93h3.51v2.45h1.62v-2.43c.44.01.88.01 1.29.01v2.42h1.62v-2.47c2.71-.16 4.53-.84 4.77-3.36.19-2.01-.76-2.92-2.76-3.26zm-4.88-3.6c.93 0 3.74-.29 3.74 1.63 0 1.84-2.81 1.63-3.74 1.63V7.81zm0 8.33v-3.59c1.12 0 4.49-.32 4.49 1.79 0 2.04-3.37 1.8-4.49 1.8z" />
      </svg>
    ),
  },
  {
    id: 'ethereum',
    name: 'Ethereum',
    label: 'ETH',
    accent: 'text-cyan-300',
    badgeClass: 'bg-cyan-400/15 border-cyan-400/35 text-cyan-300',
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2L5.5 12.2 12 16l6.5-3.8L12 2zm0 15.4L5.5 13.6 12 22l6.5-8.4L12 17.4z" />
      </svg>
    ),
  },
  {
    id: 'solana',
    name: 'Solana',
    label: 'SOL',
    accent: 'text-purple-300',
    badgeClass: 'bg-purple-500/15 border-purple-400/35 text-purple-300',
    icon: (
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M5.6 16.4a.8.8 0 0 1 .57-.24h13.4a.4.4 0 0 1 .28.68l-2.45 2.45a.8.8 0 0 1-.57.24H3.43a.4.4 0 0 1-.28-.68l2.45-2.45zm0-11.6a.8.8 0 0 1 .57-.24h13.4a.4.4 0 0 1 .28.68l-2.45 2.45a.8.8 0 0 1-.57.24H3.43a.4.4 0 0 1-.28-.68L5.6 4.8zm13.25 5.8a.8.8 0 0 0-.57-.24H4.88a.4.4 0 0 0-.28.68l2.45 2.45a.8.8 0 0 0 .57.24h13.4a.4.4 0 0 0 .28-.68l-2.45-2.45z" />
      </svg>
    ),
  },
] as const;

export function HomePage() {
  const { language, t } = useLanguage();
  const { prices, btcData, chartPoints, isLoading: isMarketLoading, isLive, lastUpdated, refresh } =
    useMarketData({ includeChart: true });
  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [isNewsLoading, setIsNewsLoading] = useState(true);
  const [newsError, setNewsError] = useState('');
  const [newsSlide, setNewsSlide] = useState(1);

  useEffect(() => {
    resetSEO();
    let active = true;
    getPublishedArticles()
      .then((list) => {
        if (active) setArticles(list.slice(0, 10));
      })
      .catch((err: unknown) => {
        if (active) setNewsError(err instanceof Error ? err.message : 'load');
      })
      .finally(() => {
        if (active) setIsNewsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const leadArticle = articles[0];
  const slideArticles = articles.slice(1);
  const itemsPerSlide = 3;
  const totalSlides = Math.max(1, Math.ceil(slideArticles.length / itemsPerSlide));
  const safeSlide = Math.min(newsSlide, totalSlides);
  const visibleGridArticles = slideArticles.slice(
    (safeSlide - 1) * itemsPerSlide,
    safeSlide * itemsPerSlide,
  );

  return (
    <EditorialLayout prices={prices} btcData={btcData} isLive={isLive}>
      <div className="space-y-12">
        {/* Luxury Editorial Hero Masthead Card */}
        <section className="cine-hero editorial-card-gold relative overflow-hidden rounded-3xl p-5 sm:p-8 lg:p-10">
          {/* Lightweight GPU-composited right-to-left gold sheen */}
          <div aria-hidden="true" className="hero-shimmer" />
          {/* Subtle static gold corner accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(251,191,36,0.16) 0%, transparent 70%)',
            }}
          />

          <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <div className="cine-rise inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1 text-[11px] font-semibold text-amber-300">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                <span>{t('home.badge')}</span>
              </div>

              <h1 className="cine-rise cine-delay-1 mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[2.85rem] leading-[1.12]">
                {t('home.titleBefore')}{' '}
                <span className="bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
                  {t('home.titleAccent')}
                </span>{' '}
                {t('home.titleAfter')}
              </h1>

              <p className="cine-rise cine-delay-2 mt-3.5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                {t('home.lead')}
              </p>

              <div className="cine-rise cine-delay-3 mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="/news"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-[0_8px_24px_-6px_rgba(245,158,11,0.5)] transition-transform hover:scale-[1.02] active:scale-[0.98] sm:text-sm"
                >
                  <Newspaper className="h-4 w-4" />
                  <span>{t('home.explore')}</span>
                </a>
                <a
                  href="#market"
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-400/25 bg-white/[0.04] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:border-amber-400/50 hover:bg-amber-400/10 sm:text-sm"
                >
                  <TrendingUp className="h-4 w-4 text-amber-400" />
                  <span>{t('home.liveMarket')}</span>
                </a>
              </div>
            </div>

            {/* Right Quick Market Pulse Panel */}
            <div className="cine-rise cine-delay-4 lg:col-span-4">
              <div className="rounded-2xl border border-white/[0.08] bg-black/40 p-4">
                <div className="mb-3 flex items-center justify-between text-[11px] font-mono">
                  <span className="font-bold uppercase tracking-wider text-amber-300">
                    Market Pulse
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    {isLive ? 'LIVE' : 'SYNC'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 lg:grid-cols-1 lg:gap-2.5">
                  {QUICK_COINS.map((coin) => {
                    const data = prices[coin.id];
                    const positive = (data?.usd_24h_change ?? 0) >= 0;
                    return (
                      <a
                        key={coin.id}
                        href="#market"
                        className="flex flex-col justify-between rounded-xl border border-white/[0.06] bg-white/[0.03] px-3 py-2.5 transition-colors hover:border-amber-400/35 lg:flex-row lg:items-center"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${coin.badgeClass}`}
                          >
                            {coin.icon}
                          </span>
                          <div className="min-w-0">
                            <span className={`block font-mono text-xs font-bold leading-tight ${coin.accent}`}>
                              {coin.label}
                            </span>
                            <span className="hidden lg:block text-[10px] text-slate-400 leading-tight">
                              {coin.name}
                            </span>
                          </div>
                        </div>
                        <div className="mt-1 lg:mt-0 lg:text-right">
                          <div className="font-mono text-xs font-bold text-white sm:text-sm">
                            {data ? formatUSD(data.usd) : '—'}
                          </div>
                          {data && (
                            <div
                              className={`inline-flex items-center gap-0.5 font-mono text-[10px] font-semibold ${
                                positive ? 'text-emerald-400' : 'text-rose-400'
                              }`}
                            >
                              {positive ? (
                                <TrendingUp className="h-2.5 w-2.5" />
                              ) : (
                                <TrendingDown className="h-2.5 w-2.5" />
                              )}
                              {positive ? '+' : ''}
                              {data.usd_24h_change.toFixed(2)}%
                            </div>
                          )}
                        </div>
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Newsroom Section */}
        <section id="latest-news" className="scroll-mt-20 space-y-6">
          <div className="flex items-end justify-between gap-4 border-b border-white/[0.07] pb-3.5">
            <div>
              <p className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-widest text-amber-400">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                {t('home.newsroom')}
              </p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-white">
                {t('home.latestTitle')}
              </h2>
              {language === 'en' && (
                <p className="mt-1 text-[11px] font-mono text-slate-500">{t('news.translating')}</p>
              )}
            </div>
            <a
              href="/news"
              className="inline-flex items-center gap-1 rounded-lg border border-amber-400/25 bg-amber-400/10 px-3 py-1.5 text-xs font-bold text-amber-300 transition-colors hover:bg-amber-400 hover:text-slate-950"
            >
              <span>{t('home.allNews')}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>

          {isNewsLoading && (
            <div className="space-y-4">
              <div className="h-72 rounded-2xl bg-white/[0.04] animate-pulse" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-64 rounded-2xl bg-white/[0.04] animate-pulse" />
                ))}
              </div>
            </div>
          )}

          {!isNewsLoading && newsError && (
            <div className="rounded-xl border border-rose-400/20 bg-rose-500/10 p-6 text-center text-sm text-rose-300">
              {newsError === 'load' ? t('home.newsError') : newsError}
            </div>
          )}

          {!isNewsLoading && !newsError && articles.length === 0 && (
            <div className="rounded-xl border border-dashed border-white/10 p-8 text-center text-sm text-slate-500">
              {t('home.empty')}
            </div>
          )}

          {!isNewsLoading && leadArticle && (
            <div className="space-y-6">
              <ArticleCard article={leadArticle} variant="featured" priority />
              {visibleGridArticles.length > 0 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {visibleGridArticles.map((article) => (
                      <ArticleCard key={article.id} article={article} variant="compact" />
                    ))}
                  </div>
                  <Pagination
                    currentPage={safeSlide}
                    totalPages={totalSlides}
                    onPageChange={setNewsSlide}
                    label={t('pagination.slide')}
                  />
                </div>
              )}
            </div>
          )}
        </section>

        {/* Live Market Intelligence */}
        <section id="market" className="scroll-mt-20 space-y-4">
          <div className="border-b border-white/[0.07] pb-3.5">
            <p className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-widest text-amber-400">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              {t('home.marketKicker')}
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-white">
              {t('home.marketTitle')}
            </h2>
          </div>
          <Suspense fallback={<div className="h-72 rounded-2xl bg-white/[0.04] animate-pulse" />}>
            <MarketWidget
              prices={prices}
              chartPoints={chartPoints}
              isLoading={isMarketLoading}
              onRefresh={refresh}
              lastUpdated={lastUpdated}
            />
          </Suspense>
        </section>

        {/* Community & Social Channels */}
        <Suspense fallback={<div className="h-48 rounded-2xl bg-white/[0.04] animate-pulse" />}>
          <CommunitySection />
        </Suspense>
      </div>

      <Suspense fallback={null}>
        <AnnouncementPopup />
      </Suspense>
    </EditorialLayout>
  );
}
