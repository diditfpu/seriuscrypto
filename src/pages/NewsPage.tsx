import { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { EditorialLayout } from '../layouts/EditorialLayout';
import { ArticleCard } from '../components/ArticleCard';
import { Pagination } from '../components/Pagination';
import { useMarketData } from '../hooks/useMarketData';
import { getPublishedArticles, type ArticleSummary } from '../services/articles';
import { resetSEO, setSEO } from '../lib/seo';
import { useLanguage } from '../i18n/useLanguage';
import { translateCategory } from '../i18n/messages';

const SITE_URL = 'https://seriuscrypto.id';

export function NewsPage() {
  const { language, t } = useLanguage();
  const { prices, btcData, isLive } = useMarketData();
  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [currentPage, setCurrentPage] = useState(1);
  const [query, setQuery] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('q') || '';
  });

  useEffect(() => {
    setSEO({
      title: 'Berita Crypto & Geopolitik Terbaru | SeriusCryptoID',
      description:
        'Baca berita crypto Indonesia, analisis Bitcoin, likuiditas makro, dan perkembangan geopolitik terbaru dari newsroom SeriusCryptoID.',
      ogType: 'website',
      ogUrl: `${SITE_URL}/news`,
      canonical: `${SITE_URL}/news`,
    });

    let active = true;
    getPublishedArticles()
      .then((list) => {
        if (active) setArticles(list);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : 'load');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
      resetSEO();
    };
  }, []);

  const categories = useMemo(
    () => [
      'Semua',
      ...Array.from(new Set(articles.map((a) => a.category.trim()).filter(Boolean))).sort((a, b) =>
        a.localeCompare(b, 'id'),
      ),
    ],
    [articles],
  );

  const selectedCategory = categories.includes(activeCategory) ? activeCategory : 'Semua';

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((article) => {
      const matchCategory = selectedCategory === 'Semua' || article.category === selectedCategory;
      if (!matchCategory) return false;
      if (!q) return true;
      const haystack = `${article.title} ${article.excerpt} ${article.category} ${article.tags.join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [articles, selectedCategory, query]);

  const featured = !query && selectedCategory === 'Semua' ? filteredArticles[0] : undefined;
  const listPool = featured ? filteredArticles.slice(1) : filteredArticles;
  const itemsPerPage = 6;
  const totalPages = Math.max(1, Math.ceil(listPool.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedArticles = listPool.slice(
    (safePage - 1) * itemsPerPage,
    safePage * itemsPerPage,
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    document.getElementById('news-list')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <EditorialLayout prices={prices} btcData={btcData} isLive={isLive}>
      <div className="space-y-8">
        {/* Header & Search */}
        <section className="border-b border-white/[0.08] pb-6">
          <p className="text-xs font-mono font-bold uppercase tracking-widest text-amber-400">
            {t('news.kicker')}
          </p>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {t('news.title')}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            {t('news.lead')}
          </p>
          {language === 'en' && (
            <p className="mt-2 text-[11px] font-mono text-slate-500">{t('news.translating')}</p>
          )}

          {/* Search & Category Controls */}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder={t('news.searchPlaceholder')}
                aria-label={t('news.searchAria')}
                className="w-full rounded-xl border border-white/10 bg-[#101218] py-2.5 pl-9 pr-9 text-sm text-white placeholder:text-slate-500 outline-none focus:border-amber-400/50"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setCurrentPage(1);
                  }}
                  aria-label={t('news.clearSearch')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat);
                    setCurrentPage(1);
                  }}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    selectedCategory === cat
                      ? 'bg-amber-400 text-slate-950 font-bold'
                      : 'border border-white/[0.08] bg-[#101218] text-slate-300 hover:border-amber-400/40 hover:text-white'
                  }`}
                >
                  {cat === 'Semua' ? t('news.all') : translateCategory(language, cat)}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Results */}
        {isLoading && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-64 rounded-xl bg-white/[0.04] animate-pulse" />
            ))}
          </div>
        )}

        {!isLoading && error && (
          <div className="rounded-xl border border-rose-400/20 bg-rose-500/10 p-6 text-center text-sm text-rose-300">
            {error === 'load' ? t('news.loadError') : error}
          </div>
        )}

        {!isLoading && !error && filteredArticles.length === 0 && (
          <div className="rounded-xl border border-dashed border-white/10 p-10 text-center">
            <p className="text-sm font-semibold text-slate-300">{t('news.emptyTitle')}</p>
            <p className="mt-1 text-xs text-slate-500">{t('news.emptyHint')}</p>
          </div>
        )}

        {!isLoading && !error && filteredArticles.length > 0 && (
          <div id="news-list" className="scroll-mt-20 space-y-6">
            {featured && safePage === 1 && <ArticleCard article={featured} variant="featured" priority />}
            {paginatedArticles.length > 0 && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {paginatedArticles.map((article) => (
                  <ArticleCard key={article.id} article={article} variant="compact" />
                ))}
              </div>
            )}
            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              label={t('pagination.page')}
            />
          </div>
        )}
      </div>
    </EditorialLayout>
  );
}
