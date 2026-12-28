import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  ChevronRight,
  Clock3,
  Copy,
  Eye,
  Share2,
  Tag,
} from 'lucide-react';
import { EditorialLayout } from '../layouts/EditorialLayout';
import { ArticleImage } from '../components/ArticleImage';
import { useMarketData } from '../hooks/useMarketData';
import {
  getPublishedArticleByShortSlug,
  getPublishedArticleBySlug,
  getPublishedArticles,
  incrementArticleView,
  type Article,
  type ArticleSummary,
} from '../services/articles';
import { getActivePopup, type PopupSettings } from '../services/popup';
import { isSafeHttpUrl, sanitizeRichText } from '../lib/richText';
import { resetSEO, setSEO } from '../lib/seo';
import { clampModifiedDate, toIsoDate } from '../../shared/dates';
import { DEFAULT_AUTHOR, SITE_URL, SOCIAL_PROFILES } from '../../shared/site';
import { useLanguage } from '../i18n/useLanguage';
import { localeFor } from '../i18n/language';
import { translateCategory } from '../i18n/messages';
import { useTranslatedHtml, useTranslatedText } from '../hooks/useTranslatedContent';

function RelatedArticleLink({ related }: { related: ArticleSummary }) {
  const title = useTranslatedText(related.title);
  return (
    <a
      href={`/news/${encodeURIComponent(related.slug)}`}
      className="group flex gap-3"
    >
      <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-white/[0.04]">
        {related.cover_image_url && (
          <ArticleImage
            url={related.cover_image_url}
            alt={title.text}
            width={160}
            height={96}
            quality={65}
            className="h-full w-full object-cover"
          />
        )}
      </div>
      <span className="text-xs font-semibold leading-snug text-slate-300 group-hover:text-amber-300">
        {title.text}
      </span>
    </a>
  );
}

function applyArticleSEO(article: Article) {
  const title = article.seo_title || `${article.title} — SeriusCryptoID`;
  const description =
    article.seo_description ||
    article.excerpt ||
    article.content?.replace(/<[^>]+>/g, '').slice(0, 160) ||
    '';
  const image = article.cover_image_url || `${SITE_URL}/logo.jpg`;
  const url = `${SITE_URL}/news/${article.slug}`;
  const datePublished = toIsoDate(article.published_at);
  const dateModified = clampModifiedDate(article.published_at, article.updated_at);

  setSEO({
    title,
    description,
    ogType: 'article',
    ogImage: image,
    ogUrl: url,
    canonical: url,
    publishedTime: datePublished,
    modifiedTime: dateModified,
    ldJson: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'NewsArticle',
          headline: article.title,
          description,
          image: [
            {
              '@type': 'ImageObject',
              url: image,
              width: 1280,
              height: 720,
            },
          ],
          datePublished,
          dateModified,
          inLanguage: 'id-ID',
          author: {
            '@type': 'Person',
            name: DEFAULT_AUTHOR.name,
            url: DEFAULT_AUTHOR.url,
            jobTitle: DEFAULT_AUTHOR.jobTitle,
          },
          publisher: {
            '@type': 'Organization',
            name: 'SeriusCryptoID',
            url: SITE_URL,
            logo: {
              '@type': 'ImageObject',
              url: `${SITE_URL}/logo.jpg`,
            },
            sameAs: [...SOCIAL_PROFILES],
          },
          mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': url,
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Berita', item: `${SITE_URL}/news` },
            { '@type': 'ListItem', position: 3, name: article.title, item: url },
          ],
        },
      ],
    },
  });
}

function estimateReadingMinutes(html: string) {
  const words = html.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function ArticlePage({
  slug,
  isShortLink = false,
}: {
  slug: string;
  isShortLink?: boolean;
}) {
  const { prices, btcData, isLive } = useMarketData();
  const { language, t } = useLanguage();
  const [article, setArticle] = useState<Article | null>(null);
  const [relatedArticles, setRelatedArticles] = useState<ArticleSummary[]>([]);
  const [activePopup, setActivePopup] = useState<PopupSettings | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const sanitizedContent = article ? sanitizeRichText(article.content) : '';
  const translatedTitle = useTranslatedText(article?.title || '');
  const translatedExcerpt = useTranslatedText(article?.excerpt || '');
  const translatedBody = useTranslatedHtml(sanitizedContent);
  const translatedPopup = useTranslatedText(activePopup?.headline || '');
  const isTranslatingArticle =
    language === 'en' &&
    Boolean(article) &&
    (translatedTitle.isTranslating || translatedExcerpt.isTranslating || translatedBody.isTranslating);

  useEffect(() => {
    let isMounted = true;
    (isShortLink ? getPublishedArticleByShortSlug(slug) : getPublishedArticleBySlug(slug))
      .then((result) => {
        if (!isMounted) return;
        if (!result) {
          setError('not-found');
          return;
        }
        setArticle(result);
        applyArticleSEO(result);

        void getPublishedArticles()
          .then((list) => {
            if (isMounted) {
              setRelatedArticles(
                list
                  .filter((item) => item.id !== result.id && item.category === result.category)
                  .slice(0, 4),
              );
            }
          })
          .catch(() => {});

        void incrementArticleView(result.id)
          .then((viewsCount) => {
            if (isMounted) {
              setArticle((curr) => (curr ? { ...curr, views_count: viewsCount } : curr));
            }
          })
          .catch(() => {});
      })
      .catch((loadError: unknown) => {
        if (isMounted) {
          setError(loadError instanceof Error ? loadError.message : 'load');
        }
      });

    return () => {
      isMounted = false;
      resetSEO();
    };
  }, [isShortLink, slug]);

  useEffect(() => {
    getActivePopup()
      .then((popup) => setActivePopup(popup))
      .catch(() => {});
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

  return (
    <EditorialLayout prices={prices} btcData={btcData} isLive={isLive}>
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
        <a href="/" className="hover:text-amber-300">{t('article.home')}</a>
        <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
        <a href="/news" className="hover:text-amber-300">{t('article.news')}</a>
        {article && (
          <>
            <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
            <span className="truncate max-w-[220px] sm:max-w-md text-slate-300">{translatedTitle.text}</span>
          </>
        )}
      </nav>

      {error && (
        <div className="rounded-2xl border border-rose-400/20 bg-rose-500/10 p-8 text-center">
          <p className="text-base font-bold text-rose-200">
            {error === 'not-found' ? t('article.notFound') : error === 'load' ? t('article.loadError') : error}
          </p>
          <a
            href="/news"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950"
          >
            <ArrowLeft className="h-4 w-4" /> {t('article.back')}
          </a>
        </div>
      )}

      {!error && !article && (
        <div className="space-y-4">
          <div className="h-10 w-3/4 rounded-xl bg-white/[0.04] animate-pulse" />
          <div className="h-64 rounded-2xl bg-white/[0.04] animate-pulse" />
          <div className="h-40 rounded-xl bg-white/[0.04] animate-pulse" />
        </div>
      )}

      {article && (
        <article className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Main Editorial Column */}
          <div className="lg:col-span-8">
            <header className="border-b border-white/[0.08] pb-6">
              <span className="inline-block rounded-md bg-amber-400/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                {translateCategory(language, article.category)}
              </span>
              {isTranslatingArticle && (
                <p className="mt-3 inline-flex items-center gap-2 text-[11px] font-mono text-amber-300/90">
                  <span className="h-3 w-3 rounded-full border border-amber-400/30 border-t-amber-300 animate-spin" />
                  {t('article.translating')}
                </p>
              )}
              {language === 'en' && !isTranslatingArticle && (
                <p className="mt-3 text-[11px] font-mono text-slate-500">{t('article.translatedNote')}</p>
              )}
              <h1 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
                {translatedTitle.text}
              </h1>
              {article.excerpt && (
                <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                  {translatedExcerpt.text}
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                <a href={DEFAULT_AUTHOR.path} className="font-semibold text-slate-200 hover:text-amber-300">
                  {DEFAULT_AUTHOR.name}
                </a>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5 text-amber-400" />
                  <time dateTime={article.published_at || article.created_at}>
                    {new Date(article.published_at || article.created_at).toLocaleDateString(localeFor(language), {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </time>
                </span>
                {clampModifiedDate(article.published_at, article.updated_at) &&
                  article.published_at &&
                  clampModifiedDate(article.published_at, article.updated_at) !== toIsoDate(article.published_at) && (
                    <span className="inline-flex items-center gap-1.5">
                      {t('article.updated')}
                      <time dateTime={clampModifiedDate(article.published_at, article.updated_at) || undefined}>
                        {new Date(article.updated_at).toLocaleDateString(localeFor(language), {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </time>
                    </span>
                  )}
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 className="h-3.5 w-3.5 text-amber-400" />
                  {estimateReadingMinutes(article.content)} {t('article.minRead')}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <Eye className="h-3.5 w-3.5 text-amber-400" />
                  {article.views_count.toLocaleString(localeFor(language))}
                </span>
              </div>
            </header>

            {article.cover_image_url && (
              <figure className="my-6 overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.03]">
                <ArticleImage
                  url={article.cover_image_url}
                  alt={translatedTitle.text}
                  width={1200}
                  height={675}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="aspect-video w-full object-cover"
                />
              </figure>
            )}

            <div
              className={`rich-article-content text-base leading-8 text-slate-200 ${translatedBody.isTranslating ? 'opacity-80' : ''}`}
              dangerouslySetInnerHTML={{ __html: translatedBody.html }}
            />

            {/* Tags & Share Footer */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6">
              {article.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <Tag className="h-3.5 w-3.5 text-amber-400" />
                  {article.tags.map((tag) => (
                    <a
                      key={tag}
                      href={`/news?q=${encodeURIComponent(tag)}`}
                      className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-slate-300 hover:border-amber-400/40 hover:text-amber-300"
                    >
                      #{tag}
                    </a>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => void shareArticle()}
                className="inline-flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-xs font-bold text-amber-300 transition-colors hover:bg-amber-400 hover:text-slate-950"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>{copied ? t('article.copied') : t('article.copy')}</span>
              </button>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            {activePopup?.headline && (
              <div className="overflow-hidden rounded-2xl border border-amber-400/25 bg-[#101218]">
                {activePopup.image_url && (
                  <ArticleImage
                    url={activePopup.image_url}
                    alt={translatedPopup.text}
                    width={640}
                    height={360}
                    className="aspect-video w-full object-cover"
                  />
                )}
                <div className="p-5">
                  <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-400">
                    {t('article.info')}
                  </p>
                  <p className="mt-2 text-base font-bold text-white">{translatedPopup.text}</p>
                  {isSafeHttpUrl(activePopup.target_url) && (
                    <a
                      href={activePopup.target_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                    >
                      {t('article.more')} <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-white/[0.08] bg-[#101218] p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-400">
                <Share2 className="h-3.5 w-3.5" />
                <span>{t('article.follow')}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-400">
                {t('article.followLead')}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-semibold">
                <a href="https://www.instagram.com/seriuscryptoid/" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-center text-slate-200 hover:border-amber-400/40 hover:text-amber-300">Instagram</a>
                <a href="https://www.tiktok.com/@seriuscryptoid" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-center text-slate-200 hover:border-amber-400/40 hover:text-amber-300">TikTok</a>
                <a href="https://www.threads.com/@seriuscryptoid" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-center text-slate-200 hover:border-amber-400/40 hover:text-amber-300">Threads</a>
                <a href="https://www.facebook.com/seriuscryptoid/" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-center text-slate-200 hover:border-amber-400/40 hover:text-amber-300">Facebook</a>
              </div>
            </div>

            {relatedArticles.length > 0 && (
              <div className="rounded-2xl border border-white/[0.08] bg-[#101218] p-5">
                <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
                  {t('article.readAlso')}
                </p>
                <div className="mt-4 space-y-4">
                  {relatedArticles.map((related) => (
                    <RelatedArticleLink key={related.id} related={related} />
                  ))}
                </div>
              </div>
            )}
          </aside>
        </article>
      )}
    </EditorialLayout>
  );
}
