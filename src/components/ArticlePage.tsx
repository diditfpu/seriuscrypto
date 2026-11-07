import { useEffect, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowUpRight, CalendarDays, Clock3, Copy, Eye, Music2, Share2, Tag } from 'lucide-react';
import { AnimatedBackground } from './AnimatedBackground';
import { DynamicIsland } from './DynamicIsland';
import { Footer } from './Footer';
import { IOSDock } from './IOSDock';
import { getCryptoPrices, type CryptoPriceData } from '../services/coingecko';
import { getPublishedArticleByShortSlug, getPublishedArticleBySlug, getPublishedArticles, incrementArticleView, type Article, type ArticleSummary } from '../services/articles';
import { getActivePopup, type PopupSettings } from '../services/popup';
import logoImg from '../assets/logo.jpg';
import { sanitizeRichText } from '../lib/richText';
import { getOptimizedImageUrl } from '../lib/media';

const SITE_URL = 'https://seriuscrypto.id';

function setMeta(selector: string, attribute: string, value: string) {
  document.querySelector(selector)?.setAttribute(attribute, value);
}

function updateArticleMetadata(article: Article) {
  const title = article.seo_title || `${article.title} | SeriusCryptoID`;
  const description = article.seo_description || article.excerpt;
  const url = `${SITE_URL}/news/${article.slug}`;
  document.title = title;
  setMeta('meta[name="description"]', 'content', description);
  setMeta('meta[property="og:type"]', 'content', 'article');
  setMeta('meta[property="og:title"]', 'content', title);
  setMeta('meta[property="og:description"]', 'content', description);
  setMeta('meta[property="og:url"]', 'content', url);
  setMeta('meta[property="og:image"]', 'content', article.cover_image_url || `${SITE_URL}/logo.jpg`);
  setMeta('meta[name="twitter:title"]', 'content', title);
  setMeta('meta[name="twitter:description"]', 'content', description);
  setMeta('meta[name="twitter:image"]', 'content', article.cover_image_url || `${SITE_URL}/logo.jpg`);

  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = url;
}

export function ArticlePage({ slug, isShortLink = false }: { slug: string; isShortLink?: boolean }) {
  const [article, setArticle] = useState<Article | null>(null);
  const [prices, setPrices] = useState<Record<string, CryptoPriceData>>({});
  const [isLive, setIsLive] = useState(true);
  const [error, setError] = useState('');
  const [relatedArticles, setRelatedArticles] = useState<ArticleSummary[]>([]);
  const [copied, setCopied] = useState(false);
  const [activePopup, setActivePopup] = useState<PopupSettings | null>(null);

  useEffect(() => {
    let isMounted = true;
    (isShortLink ? getPublishedArticleByShortSlug(slug) : getPublishedArticleBySlug(slug))
      .then((result) => {
        if (!isMounted) return;
        if (!result) {
          setError('Artikel tidak ditemukan.');
          return;
        }
        setArticle(result);
        updateArticleMetadata(result);
        void getPublishedArticles()
          .then((publishedArticles) => {
            if (isMounted) {
              setRelatedArticles(publishedArticles.filter((item) => item.id !== result.id && item.category === result.category).slice(0, 3));
            }
          })
          .catch((relatedError: unknown) => console.error('Related articles fetch error:', relatedError));
        void incrementArticleView(result.id)
          .then((viewsCount) => {
            if (isMounted) setArticle((current) => current ? { ...current, views_count: viewsCount } : current);
          })
          .catch((viewError: unknown) => console.error('Article view tracking error:', viewError));
      })
      .catch((loadError: unknown) => {
        if (isMounted) setError(loadError instanceof Error ? loadError.message : 'Gagal memuat artikel.');
      });

    return () => {
      isMounted = false;
    };
  }, [isShortLink, slug]);

  useEffect(() => {
    getActivePopup()
      .then((popup) => setActivePopup(popup))
      .catch((popupError: unknown) => console.error('Article info popup fetch error:', popupError));
  }, []);

  useEffect(() => {
    let isMounted = true;
    const fetchPrices = async () => {
      try {
        const priceData = await getCryptoPrices();
        if (isMounted) {
          setPrices(priceData);
          setIsLive(true);
        }
      } catch (priceError) {
        console.error('Article header price fetch error:', priceError);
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

  const shareArticle = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: article?.title, text: article?.excerpt, url });
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const structuredData = article ? {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.title,
    description: article.seo_description || article.excerpt,
    image: article.cover_image_url ? [article.cover_image_url] : [`${SITE_URL}/logo.jpg`],
    datePublished: article.published_at,
    dateModified: article.updated_at,
    author: { '@type': 'Organization', name: 'SeriusCryptoID', url: SITE_URL },
    publisher: { '@type': 'Organization', name: 'SeriusCryptoID', logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.jpg` } },
    mainEntityOfPage: `${SITE_URL}/news/${article.slug}`,
  } : null;

  return (
    <div className="relative isolate min-h-screen overflow-x-hidden bg-[#08090c] text-slate-100">
      <AnimatedBackground />
      <DynamicIsland prices={prices} btcData={prices.bitcoin} isLive={isLive} />
      <main className="relative z-10 mx-auto min-w-0 max-w-6xl px-4 py-8 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <a href="/news" className="inline-flex items-center gap-2 text-sm text-amber-300 transition hover:text-amber-200"><ArrowLeft className="h-4 w-4" /> Kembali ke News</a>
          <span className="hidden text-xs font-mono uppercase tracking-[0.18em] text-slate-500 sm:block">Editorial desk</span>
        </div>
        {error ? (
          <div className="mt-10 rounded-3xl border border-rose-400/20 bg-rose-500/10 p-8 text-center text-rose-300">{error}</div>
        ) : !article ? (
          <div className="mt-10 h-96 animate-pulse rounded-3xl border border-amber-400/10 bg-white/5" />
        ) : (
          <article className="mt-10">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
              <div>
                <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-widest text-amber-300"><Tag className="h-3.5 w-3.5" /> {article.category}</div>
                <h1 className="mt-4 break-words text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">{article.title}</h1>
                <p className="mt-5 max-w-3xl break-words text-base leading-relaxed text-slate-300 sm:text-lg">{article.excerpt}</p>
                <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" /> {article.published_at ? new Date(article.published_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Belum terbit'}</span>
              <span>•</span><span className="inline-flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5" /> 5 menit baca</span>
              <span>•</span><span className="inline-flex items-center gap-1.5"><Eye className="h-3.5 w-3.5" /> {article.views_count.toLocaleString('id-ID')} pembaca</span>
                </div>
                <div className="mt-8 overflow-hidden rounded-3xl border border-amber-400/15 bg-white/[0.03] shadow-2xl shadow-black/30">
                  <img src={article.cover_image_url ? getOptimizedImageUrl(article.cover_image_url, 1200, 80) : logoImg} alt={article.title} width="1200" height="675" fetchPriority="high" decoding="async" className="max-h-[34rem] min-h-48 w-full object-cover sm:min-h-0" />
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-4 py-3 text-xs text-slate-500">
                    <span className="break-words">Foto: SeriusCryptoID newsroom</span>
                    <button type="button" onClick={() => void shareArticle()} className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200"><Share2 className="h-3.5 w-3.5" /> {copied ? 'Link disalin' : 'Bagikan'}</button>
                  </div>
                </div>
                <div className="mt-8 min-w-0 rounded-3xl border border-amber-400/10 bg-white/[0.025] p-4 sm:p-8">
                  <div className="mb-6 flex items-center gap-3 border-b border-white/10 pb-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-400/15 text-sm font-bold text-amber-300">SC</div>
                    <div><p className="text-sm font-bold text-white">Redaksi SeriusCryptoID</p><p className="text-xs text-slate-500">Media insight crypto & geopolitik</p></div>
                  </div>
                  <div className="rich-article-content min-w-0 text-base leading-8 text-slate-300" dangerouslySetInnerHTML={{ __html: sanitizeRichText(article.content) }} />
                </div>
              </div>
              <aside className="space-y-5">
                {activePopup && <div className="overflow-hidden rounded-3xl border border-amber-400/25 bg-amber-400/[0.07]">
                  {activePopup.image_url && <img src={getOptimizedImageUrl(activePopup.image_url, 640, 65)} alt={activePopup.headline} width="640" height="360" loading="lazy" decoding="async" className="h-36 w-full object-cover" />}
                  <div className="p-5">
                    <p className="text-xs font-bold uppercase tracking-widest text-amber-300">Info terkini</p>
                    <h2 className="mt-3 text-lg font-bold leading-snug text-white">{activePopup.headline}</h2>
                    {activePopup.target_url && <a href={activePopup.target_url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 hover:text-amber-200">Selengkapnya <ArrowUpRight className="h-3.5 w-3.5" /></a>}
                  </div>
                </div>}
                <div className="rounded-3xl border border-amber-400/15 bg-white/[0.04] p-5">
                  <p className="text-xs font-bold uppercase tracking-widest text-amber-300">Tentang artikel</p>
                  <div className="mt-5 space-y-4 text-sm text-slate-400">
                    <p><strong className="block text-white">Topik</strong>{article.category}</p>
                    <p><strong className="block text-white">Dibaca</strong>{article.views_count.toLocaleString('id-ID')} kali</p>
                    <p><strong className="block text-white">Waktu baca</strong>Sekitar 5 menit</p>
                  </div>
                  <button type="button" onClick={() => void shareArticle()} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400/25 px-4 py-2.5 text-sm font-semibold text-amber-300 hover:bg-amber-400/10"><Copy className="h-4 w-4" /> {copied ? 'Link disalin' : 'Salin link artikel'}</button>
                </div>
                <div className="rounded-3xl border border-amber-400/10 bg-white/[0.025] p-5">
                  <div className="flex items-center gap-2"><Share2 className="h-4 w-4 text-amber-300" /><p className="text-xs font-bold uppercase tracking-widest text-amber-300">Ikuti kami</p></div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-500">Update crypto, market, dan geopolitik dari akun resmi SeriusCryptoID.</p>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <SocialLink label="Instagram" href="https://www.instagram.com/seriuscryptoid/" icon={<InstagramIcon />} />
                    <SocialLink label="TikTok" href="https://www.tiktok.com/@seriuscryptoid" icon={<Music2 className="h-3.5 w-3.5" />} />
                    <SocialLink label="Threads" href="https://www.threads.com/@seriuscryptoid" icon={<ThreadsIcon />} />
                    <SocialLink label="Facebook" href="https://www.facebook.com/seriuscryptoid/" icon={<FacebookIcon />} />
                  </div>
                </div>
                {relatedArticles.length > 0 && <div className="rounded-3xl border border-amber-400/10 bg-white/[0.025] p-5"><p className="text-xs font-bold uppercase tracking-widest text-amber-300">Baca juga</p><div className="mt-4 space-y-4">                {relatedArticles.map((related) => <a key={related.id} href={`/news/${encodeURIComponent(related.slug)}`} className="group flex gap-3"><div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-white/10">{related.cover_image_url && <img src={getOptimizedImageUrl(related.cover_image_url, 160, 65)} alt={related.title} width="160" height="96" loading="lazy" decoding="async" className="h-full w-full object-cover" />}</div><span className="text-sm font-semibold leading-snug text-slate-300 group-hover:text-amber-300">{related.title}<ArrowUpRight className="ml-1 inline h-3.5 w-3.5" /></span></a>)}</div></div>}
              </aside>
            </div>
          </article>
        )}
      </main>
      <div className="relative z-10"><Footer /></div>
      <IOSDock />
      {structuredData && <script type="application/ld+json">{JSON.stringify(structuredData)}</script>}
    </div>
  );
}

function SocialLink({ label, href, icon }: { label: string; href: string; icon: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className="min-w-0 inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2 text-[11px] font-semibold text-slate-300 transition hover:border-amber-400/40 hover:text-amber-200"><span className="shrink-0">{icon}</span><span className="truncate">{label}</span></a>;
}

function ThreadsIcon() {
  return <span aria-hidden="true" className="flex h-3.5 w-3.5 items-center justify-center rounded-full border border-current text-[9px] font-bold leading-none">@</span>;
}

function InstagramIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5">
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5">
      <path d="M13.5 21v-8h2.75l.5-3h-3.25V8.1c0-.87.29-1.6 1.65-1.6h1.75V3.82A23 23 0 0 0 14.35 3C11.86 3 10 4.52 10 7.3V10H7v3h3v8h3.5Z" />
    </svg>
  );
}
