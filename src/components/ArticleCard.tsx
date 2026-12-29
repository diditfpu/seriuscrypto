import { ArrowUpRight, CalendarDays, Eye, Newspaper } from 'lucide-react';
import type { ArticleSummary } from '../services/articles';
import { formatDateTimeCompact, toIsoDate } from '../../shared/dates';
import { ArticleImage } from './ArticleImage';
import { useLanguage } from '../i18n/useLanguage';
import { localeFor } from '../i18n/language';
import { translateCategory } from '../i18n/messages';
import { useTranslatedText } from '../hooks/useTranslatedContent';

interface ArticleCardProps {
  article: ArticleSummary;
  variant?: 'featured' | 'compact';
  priority?: boolean;
}

function formatDate(dateString: string | null, language: 'id' | 'en', latestLabel: string) {
  if (!dateString) return latestLabel;
  return formatDateTimeCompact(dateString, language) || latestLabel;
}

export function ArticleCard({ article, variant = 'compact', priority = false }: ArticleCardProps) {
  const href = `/news/${encodeURIComponent(article.slug)}`;
  const { language, t } = useLanguage();
  const title = useTranslatedText(article.title);
  const excerpt = useTranslatedText(article.excerpt || '');
  const category = translateCategory(language, article.category);

  if (variant === 'featured') {
    return (
      <a
        href={href}
        className="group editorial-card-gold editorial-card-hover grid grid-cols-1 overflow-hidden rounded-2xl md:grid-cols-12"
      >
        <div className="relative aspect-video overflow-hidden bg-black/40 md:col-span-7 md:aspect-auto md:min-h-[320px]">
          {article.cover_image_url ? (
            <ArticleImage
              url={article.cover_image_url}
              alt={title.text}
              width={960}
              height={540}
              loading={priority ? 'eager' : 'lazy'}
              fetchPriority={priority ? 'high' : 'low'}
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full min-h-[220px] items-center justify-center text-slate-600">
              <Newspaper className="h-10 w-10" />
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0d0f16]/80 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-[#0d0f16]/70" />
          <span className="absolute left-3.5 top-3.5 rounded-full border border-amber-400/40 bg-[#0a0c12]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
            {t('card.featured')}
          </span>
        </div>

        <div className="flex flex-col justify-between p-5 sm:p-7 md:col-span-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-amber-400/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300 border border-amber-400/25">
                {category}
              </span>
              <time
                className="text-[11px] font-mono text-slate-400"
                dateTime={toIsoDate(article.published_at) || undefined}
              >
                {formatDate(article.published_at, language, t('card.latest'))}
              </time>
            </div>

            <h2 className={`mt-3.5 text-xl font-extrabold leading-snug tracking-tight text-white transition-colors group-hover:text-amber-300 sm:text-2xl ${title.isTranslating ? 'opacity-80' : ''}`}>
              {title.text}
            </h2>

            {article.excerpt && (
              <p className={`mt-3 line-clamp-3 text-sm leading-relaxed text-slate-300/90 ${excerpt.isTranslating ? 'opacity-80' : ''}`}>
                {excerpt.text}
              </p>
            )}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4 text-xs">
            <span className="inline-flex items-center gap-1.5 font-mono text-slate-400">
              <Eye className="h-3.5 w-3.5 text-amber-400/80" />
              {article.views_count.toLocaleString(localeFor(language))} {t('card.readers')}
            </span>
            <span className="inline-flex items-center gap-1 font-bold text-amber-300 group-hover:translate-x-0.5 transition-transform">
              {t('card.read')} <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </a>
    );
  }

  return (
    <a
      href={href}
      className="group editorial-card editorial-card-hover flex flex-col overflow-hidden rounded-2xl"
    >
      <div className="relative aspect-video overflow-hidden bg-black/40">
        {article.cover_image_url ? (
          <ArticleImage
            url={article.cover_image_url}
            alt={title.text}
            width={640}
            height={360}
            loading="lazy"
            fetchPriority="low"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-600">
            <Newspaper className="h-8 w-8" />
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0d0f16]/85 to-transparent" />
        <span className="absolute left-3 top-3 rounded-md border border-amber-400/30 bg-[#0a0c12]/85 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
          {category}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <h3 className={`line-clamp-2 text-base font-bold leading-snug text-white transition-colors group-hover:text-amber-300 ${title.isTranslating ? 'opacity-80' : ''}`}>
            {title.text}
          </h3>
          {article.excerpt && (
            <p className={`mt-2 line-clamp-2 text-xs leading-relaxed text-slate-400 ${excerpt.isTranslating ? 'opacity-80' : ''}`}>
              {excerpt.text}
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 text-[11px] text-slate-400">
          <time
            className="inline-flex items-center gap-1.5"
            dateTime={toIsoDate(article.published_at) || undefined}
          >
            <CalendarDays className="h-3.5 w-3.5 text-amber-400/70" />
            {formatDate(article.published_at, language, t('card.latest'))}
          </time>
          <span className="inline-flex items-center gap-1.5 font-mono">
            <Eye className="h-3.5 w-3.5 text-amber-400/70" />
            {article.views_count.toLocaleString(localeFor(language))}
          </span>
        </div>
      </div>
    </a>
  );
}
