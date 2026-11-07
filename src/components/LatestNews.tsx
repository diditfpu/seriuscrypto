import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, Eye, Newspaper } from 'lucide-react';
import { getPublishedArticles, type ArticleSummary } from '../services/articles';
import { ArticleImage } from './ArticleImage';

export function LatestNews() {
  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isMounted = true;
    getPublishedArticles()
      .then((publishedArticles) => {
        if (isMounted) setArticles(publishedArticles.slice(0, 6));
      })
      .catch((error: unknown) => {
        console.error('Latest news fetch error:', error);
        if (isMounted) setError(error instanceof Error ? error.message : 'Berita gagal dimuat.');
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const scroll = (direction: 'left' | 'right') => {
    scrollerRef.current?.scrollBy({
      left: direction === 'right' ? 340 : -340,
      behavior: 'smooth',
    });
  };

  return (
    <section id="latest-news" className="scroll-mt-24">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-mono font-semibold uppercase tracking-widest text-amber-400">
            <Newspaper className="h-3.5 w-3.5" /> Newsroom
          </p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-white sm:text-2xl">Berita Terbaru</h2>
          <p className="mt-1 text-xs text-slate-500">Insight pilihan redaksi, langsung dari newsroom.</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => scroll('left')} aria-label="Berita sebelumnya" className="rounded-full border border-amber-400/20 p-2 text-slate-400 transition hover:border-amber-400/50 hover:text-amber-300">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => scroll('right')} aria-label="Berita berikutnya" className="rounded-full border border-amber-400/20 p-2 text-slate-400 transition hover:border-amber-400/50 hover:text-amber-300">
            <ArrowRight className="h-4 w-4" />
          </button>
          <a href="/news" className="hidden text-xs font-semibold text-amber-300 hover:text-amber-200 sm:inline">Lihat semua</a>
        </div>
      </div>

      <div ref={scrollerRef} className="flex snap-x gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {isLoading && [1, 2, 3].map((item) => <div key={item} className="h-72 min-w-[280px] animate-pulse rounded-2xl border border-amber-400/10 bg-white/5 sm:min-w-[320px]" />)}
        {!isLoading && articles.map((article) => (
          <a key={article.id} href={`/news/${encodeURIComponent(article.slug)}`} className="group min-w-[280px] snap-start overflow-hidden rounded-2xl border border-amber-400/10 bg-white/[0.04] transition hover:-translate-y-1 hover:border-amber-400/40 sm:min-w-[320px]">
            <div className="h-40 overflow-hidden bg-white/5">
              {article.cover_image_url ? <ArticleImage url={article.cover_image_url} alt={article.title} width={640} height={360} loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-slate-600"><Newspaper className="h-8 w-8" /></div>}
            </div>
            <div className="p-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">{article.category}</span>
              <h3 className="mt-2 line-clamp-2 text-base font-bold leading-snug text-white">{article.title}</h3>
              <div className="mt-4 flex items-center justify-between gap-2 text-[11px] text-slate-500"><span className="flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" /> {article.published_at ? new Date(article.published_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Terbaru'}</span><span className="flex items-center gap-1.5"><Eye className="h-3.5 w-3.5" /> {article.views_count.toLocaleString('id-ID')}</span></div>
            </div>
          </a>
        ))}
        {!isLoading && error && <div className="w-full rounded-2xl border border-rose-400/20 bg-rose-500/10 p-8 text-center text-sm text-rose-300">{error}</div>}
        {!isLoading && !error && articles.length === 0 && <div className="w-full rounded-2xl border border-dashed border-amber-400/20 p-8 text-center text-sm text-slate-500">Belum ada berita yang dipublikasikan.</div>}
      </div>
    </section>
  );
}
