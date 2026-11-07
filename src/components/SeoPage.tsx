import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Eye,
  Globe2,
  Mail,
  Search,
  ShieldCheck,
  Tag,
  Target,
  TrendingUp,
  X,
} from 'lucide-react';
import { Footer } from './Footer';
import { AnimatedBackground } from './AnimatedBackground';
import { DynamicIsland } from './DynamicIsland';
import { IOSDock } from './IOSDock';
import { getCryptoPrices, type CryptoPriceData } from '../services/coingecko';
import { getPublishedArticles, type ArticleSummary } from '../services/articles';
import logoImg from '../assets/logo.jpg';
import { getOptimizedImageUrl } from '../lib/media';

const SITE_URL = 'https://seriuscrypto.id';

type SeoPageProps = {
  type: 'news' | 'about';
};

const pageContent = {
  news: {
    title: 'News Crypto Indonesia | SeriusCryptoID',
    description: 'Berita dan informasi terbaru seputar crypto, blockchain, aset digital, market, dan geopolitik dari SeriusCryptoID.',
    heading: 'News Crypto Indonesia',
  },
  about: {
    title: 'About SeriusCryptoID | Media Insight Crypto Indonesia',
    description: 'Kenali SeriusCryptoID, media independen yang menyajikan insight crypto, market, geopolitik, dan edukasi aset digital Indonesia.',
    heading: 'Tentang SeriusCryptoID',
  },
} as const;

function updateMetadata(type: SeoPageProps['type']) {
  const content = pageContent[type];
  const path = `/${type}`;

  document.title = content.title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', content.description);
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', content.title);
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', content.description);
  document.querySelector('meta[property="og:url"]')?.setAttribute('content', `${SITE_URL}${path}`);
  document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', content.title);
  document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', content.description);

  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = `${SITE_URL}${path}`;
}

export const SeoPage: React.FC<SeoPageProps> = ({ type }) => {
  const content = pageContent[type];
  const [prices, setPrices] = useState<Record<string, CryptoPriceData>>({});
  const [isLive, setIsLive] = useState(true);
  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [isArticlesLoading, setIsArticlesLoading] = useState(type === 'news');
  const [articlesError, setArticlesError] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('Semua');
  const [query, setQuery] = useState('');
  const [selectedArticle, setSelectedArticle] = useState<ArticleSummary | null>(null);
  const newsCategories = useMemo(() => [
    'Semua',
    ...Array.from(new Set(articles.map((article) => article.category.trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'id')),
  ], [articles]);

  useEffect(() => {
    updateMetadata(type);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [type]);

  useEffect(() => {
    let isMounted = true;
    const fetchPrices = async () => {
      try {
        const priceData = await getCryptoPrices();
        if (isMounted) {
          setPrices(priceData);
          setIsLive(true);
        }
      } catch (error) {
        console.error('News header price fetch error:', error);
        if (isMounted) setIsLive(false);
      }
    };
    void fetchPrices();
    const interval = window.setInterval(fetchPrices, 60000);
    return () => {
      isMounted = false;
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (type !== 'news') return;
    let isMounted = true;
    setIsArticlesLoading(true);
    getPublishedArticles()
      .then((publishedArticles) => {
        if (isMounted) {
          setArticles(publishedArticles);
          setArticlesError('');
        }
      })
      .catch((error: unknown) => {
        if (isMounted) setArticlesError(error instanceof Error ? error.message : 'Gagal memuat berita.');
      })
      .finally(() => {
        if (isMounted) setIsArticlesLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [type]);

  const structuredData = type === 'news'
    ? {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: content.title,
        description: content.description,
        url: `${SITE_URL}/news`,
        isPartOf: { '@type': 'WebSite', name: 'SeriusCryptoID', url: SITE_URL },
      }
    : {
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        name: content.title,
        description: content.description,
        url: `${SITE_URL}/about`,
        mainEntity: { '@type': 'Organization', name: 'SeriusCryptoID', url: SITE_URL },
      };

  const filteredArticles = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return articles.filter((article) => {
      const matchesCategory = activeCategory === 'Semua' || article.category === activeCategory;
      const matchesQuery =
        !normalizedQuery ||
        `${article.title} ${article.excerpt} ${article.category}`.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, articles, query]);

  useEffect(() => {
    if (!newsCategories.includes(activeCategory)) setActiveCategory('Semua');
  }, [activeCategory, newsCategories]);

  const featuredArticle = articles[0];

  const openArticle = (article: ArticleSummary) => {
    window.location.href = `/news/${encodeURIComponent(article.slug)}`;
  };

  return (
    <div className="relative isolate min-h-screen bg-[#08090c] text-slate-100">
      <AnimatedBackground />
      <DynamicIsland prices={prices} btcData={prices.bitcoin} isLive={isLive} />
      <main className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
        <a href="/" className="inline-flex items-center gap-2 text-sm text-amber-300 hover:text-amber-200 transition-colors mb-8">
          <ArrowLeft className="w-4 h-4" /> Kembali ke beranda
        </a>

        {type === 'news' ? (
          <article>
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full ios-glass-subtle border border-amber-400/30 text-amber-300 text-xs font-semibold">
                <TrendingUp className="w-3.5 h-3.5" /> Newsroom SeriusCryptoID
              </div>
              <span className="text-xs text-slate-500">Diperbarui setiap hari oleh redaksi</span>
            </div>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white">{content.heading}</h1>
            <p className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-slate-300">
              Berita, insight, dan konteks terbaru seputar crypto, blockchain, market, dan geopolitik untuk pembaca Indonesia.
            </p>

            {isArticlesLoading && <div className="mt-10 h-72 animate-pulse rounded-3xl border border-amber-400/10 bg-white/5" />}
            {!isArticlesLoading && featuredArticle && (
              <button
                type="button"
                onClick={() => openArticle(featuredArticle)}
                className="group mt-10 w-full overflow-hidden rounded-3xl ios-glass text-left border border-amber-400/20 hover:border-amber-300/50 transition-colors"
              >
                <div className="grid md:grid-cols-[1.15fr_1fr]">
                  <img src={featuredArticle.cover_image_url ? getOptimizedImageUrl(featuredArticle.cover_image_url, 960) : logoImg} alt={featuredArticle.title} width="960" height="540" fetchPriority="high" decoding="async" className="h-56 w-full object-cover md:h-full md:min-h-72 transition-transform duration-500 group-hover:scale-105" />
                  <div className="p-6 sm:p-8">
                    <span className="text-xs font-bold uppercase tracking-[0.18em] text-amber-300">Berita utama</span>
                    <h2 className="mt-4 text-2xl sm:text-3xl font-bold leading-tight text-white">{featuredArticle.title}</h2>
                    <p className="mt-4 text-sm leading-relaxed text-slate-300">{featuredArticle.excerpt}</p>
                    <ArticleMeta article={featuredArticle} />
                    <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-amber-300">Baca berita <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" /></span>
                  </div>
                </div>
              </button>
            )}

            <div className="mt-12 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-amber-400">Latest stories</p>
                <h2 className="mt-1 text-2xl font-bold text-white">Berita terbaru</h2>
              </div>
              <label className="relative block sm:w-64">
                <Search className="absolute left-3 top-1/2 w-4 h-4 -translate-y-1/2 text-slate-500" />
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari berita..." className="w-full rounded-xl border border-amber-400/15 bg-white/5 py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-amber-400/50" />
              </label>
            </div>
            <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
              {newsCategories.map((category) => (
                <button key={category} type="button" onClick={() => setActiveCategory(category)} className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${activeCategory === category ? 'bg-amber-400 text-slate-950' : 'border border-amber-400/15 bg-white/5 text-slate-300 hover:border-amber-400/40 hover:text-white'}`}>
                  {category}
                </button>
              ))}
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {!isArticlesLoading && filteredArticles.filter((article) => article.id !== featuredArticle?.id).map((article) => (
                <button key={article.id} type="button"                 onClick={() => openArticle(article)} className="group overflow-hidden rounded-2xl ios-glass-subtle text-left border border-amber-400/10 hover:border-amber-300/40 transition-colors">
                  <img src={article.cover_image_url ? getOptimizedImageUrl(article.cover_image_url, 640) : logoImg} alt={article.title} width="640" height="360" loading="lazy" decoding="async" className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="p-5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300"><Tag className="w-3 h-3" /> {article.category}</span>
                    <h3 className="mt-3 text-lg font-bold leading-snug text-white">{article.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">{article.excerpt}</p>
                    <ArticleMeta article={article} />
                  </div>
                </button>
              ))}
            </div>
            {!isArticlesLoading && articlesError && (
              <div className="mt-6 rounded-2xl border border-rose-400/20 bg-rose-500/10 p-5 text-sm text-rose-300">{articlesError}</div>
            )}
            {!isArticlesLoading && !articlesError && filteredArticles.filter((article) => article.id !== featuredArticle?.id).length === 0 && (
              <div className="mt-6 rounded-2xl border border-dashed border-amber-400/20 p-10 text-center text-sm text-slate-400">{articles.length === 0 ? 'Belum ada berita yang dipublikasikan.' : 'Berita tidak ditemukan. Coba kata kunci atau kategori lain.'}</div>
            )}
          </article>
        ) : (
          <article>
            <section className="relative overflow-hidden rounded-[2rem] border border-amber-400/20 bg-gradient-to-br from-amber-400/[0.12] via-white/[0.03] to-transparent p-6 sm:p-10">
              <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-amber-400/15 blur-3xl" />
              <div className="relative">
                <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300">
                  <ShieldCheck className="h-3.5 w-3.5" /> Media independen Indonesia
                </div>
                <h1 className="mt-5 max-w-3xl text-4xl font-extrabold tracking-tight text-white sm:text-6xl">{content.heading}</h1>
                <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  Membaca pasar dengan lebih jernih melalui data, konteks, dan perspektif yang relevan.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <a href="/news" className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300">
                    Jelajahi newsroom <ArrowUpRight className="h-4 w-4" />
                  </a>
                  <a href="mailto:hi@seriuscrypto.id" className="inline-flex items-center gap-2 rounded-xl border border-amber-400/25 px-4 py-2.5 text-sm font-semibold text-amber-300 transition hover:bg-amber-400/10">
                    Hubungi redaksi <Mail className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </section>

            <section className="mt-8 grid gap-4 sm:grid-cols-3">
              <AboutMetric icon={<BarChart3 />} value="Realtime" label="Market intelligence" />
              <AboutMetric icon={<Globe2 />} value="360°" label="Konteks makro & geopolitik" />
              <AboutMetric icon={<Target />} value="1 tujuan" label="Insight yang lebih jernih" />
            </section>

            <section className="mt-12 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
              <div>
                <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-amber-400">Why SeriusCryptoID</p>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">Bukan sekadar mengikuti harga.</h2>
                <div className="mt-5 space-y-4 text-sm leading-7 text-slate-300">
                  <p>SeriusCryptoID mengkaji dinamika aset kripto, likuiditas makro, dan geopolitik untuk membantu pembaca memahami alasan di balik pergerakan pasar.</p>
                  <p>Kami menyaring informasi yang bising menjadi insight yang ringkas, informatif, dan dapat digunakan sebagai fondasi riset mandiri.</p>
                </div>
              </div>
              <div className="ios-glass rounded-3xl border border-amber-400/15 p-6 sm:p-7">
                <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-amber-400">What we cover</p>
                <div className="mt-5 space-y-4">
                  <AboutFocus icon={<TrendingUp />} title="Market & aset digital" text="Data harga, momentum, likuiditas, dan narasi pasar." />
                  <AboutFocus icon={<Globe2 />} title="Makro & geopolitik" text="Konteks global yang memengaruhi sentimen dan risiko." />
                  <AboutFocus icon={<BarChart3 />} title="Edukasi praktis" text="Penjelasan konsep agar keputusan tetap berbasis pemahaman." />
                </div>
              </div>
            </section>

            <section className="mt-10 rounded-3xl border border-amber-400/15 bg-white/[0.025] p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-amber-400">Editorial standard</p>
                  <h2 className="mt-2 text-2xl font-bold text-white">Prinsip yang kami pegang</h2>
                </div>
                <span className="text-xs text-slate-500">Dibangun untuk pembaca yang ingin berpikir kritis.</span>
              </div>
              <ul className="mt-7 grid gap-5 sm:grid-cols-2">
                <AboutPrinciple title="Kontekstual" text="Menghubungkan data market dengan faktor makro dan geopolitik." />
                <AboutPrinciple title="Edukatif" text="Menyajikan informasi yang mendorong riset mandiri." />
                <AboutPrinciple title="Transparan" text="Membedakan fakta, analisis, dan opini dengan jelas." />
                <AboutPrinciple title="Bebas kepentingan" text="Tidak memberikan rekomendasi investasi personal." />
              </ul>
            </section>

            <section className="mt-10 flex flex-col items-start justify-between gap-5 rounded-3xl border border-amber-400/20 bg-amber-400/[0.07] p-6 sm:flex-row sm:items-center sm:p-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-300">Tetap terinformasi</p>
                <h2 className="mt-2 text-xl font-bold text-white">Temukan perspektif berikutnya.</h2>
                <p className="mt-1 text-sm text-slate-400">Baca berita terbaru dari newsroom SeriusCryptoID.</p>
              </div>
              <a href="/news" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300">Lihat berita <ArrowRight className="h-4 w-4" /></a>
            </section>
          </article>
        )}
      </main>
      <div className="relative z-10"><Footer /></div>
      <IOSDock />
      <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
      {selectedArticle && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={selectedArticle.title}>
          <div className="ios-glass max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-amber-400/25">
            <div className="relative">
              <img src={selectedArticle.cover_image_url ? getOptimizedImageUrl(selectedArticle.cover_image_url, 800) : logoImg} alt={selectedArticle.title} width="800" height="450" loading="lazy" decoding="async" className="h-52 w-full object-cover sm:h-64" />
              <button type="button" onClick={() => setSelectedArticle(null)} aria-label="Tutup berita" className="absolute right-4 top-4 rounded-full bg-slate-950/80 p-2 text-white hover:text-amber-300"><X className="h-5 w-5" /></button>
            </div>
            <div className="p-6 sm:p-8">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-300">{selectedArticle.category}</span>
              <h2 className="mt-3 text-2xl font-bold leading-tight text-white sm:text-3xl">{selectedArticle.title}</h2>
              <ArticleMeta article={selectedArticle} />
              <p className="mt-6 text-base leading-relaxed text-slate-300">{selectedArticle.excerpt}</p>
              <a href={`/news/${encodeURIComponent(selectedArticle.slug)}`} className="mt-6 inline-flex rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300">Baca artikel lengkap</a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ArticleMeta: React.FC<{ article: ArticleSummary }> = ({ article }) => (
  <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
    <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" /> {article.published_at ? new Date(article.published_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Belum terbit'}</span>
    <span>•</span>
    <span className="inline-flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5" /> 5 menit baca</span>
    <span>•</span>
    <span className="inline-flex items-center gap-1.5"><Eye className="h-3.5 w-3.5" /> {article.views_count.toLocaleString('id-ID')} pembaca</span>
  </div>
);

function AboutMetric({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="ios-glass-subtle rounded-2xl border border-amber-400/15 p-5">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/10 text-amber-300">
          {React.cloneElement(icon as React.ReactElement<{ className?: string }>, { className: 'h-4 w-4' })}
        </span>
        <div>
          <p className="font-mono text-lg font-bold text-white">{value}</p>
          <p className="text-xs text-slate-500">{label}</p>
        </div>
      </div>
    </div>
  );
}

function AboutFocus({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-400/20 bg-amber-400/10 text-amber-300">
        {React.cloneElement(icon as React.ReactElement<{ className?: string }>, { className: 'h-4 w-4' })}
      </span>
      <div>
        <h3 className="text-sm font-bold text-white">{title}</h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-400">{text}</p>
      </div>
    </div>
  );
}

function AboutPrinciple({ title, text }: { title: string; text: string }) {
  return (
    <li className="flex gap-3 text-sm leading-relaxed text-slate-300">
      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
      <span><strong className="text-white">{title}.</strong> {text}</span>
    </li>
  );
}
