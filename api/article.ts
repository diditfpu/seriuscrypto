import type { VercelRequest, VercelResponse } from '@vercel/node';
import { renderArticleBodyHtml, stripHtml } from '../shared/articleHtml.js';
import { clampModifiedDate, formatIndonesianDateTime, toIsoDate } from '../shared/dates.js';
import {
  DEFAULT_AUTHOR,
  DEFAULT_OG_IMAGE,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_WIDTH,
  SITE_NAME,
  SITE_URL,
} from '../shared/site.js';
import { organizationSchema, renderDocument } from './_lib/document.js';
import {
  acceptsMarkdown,
  escapeHtml,
  getSupabaseClient,
  setHtmlHeaders,
  withApiHandler,
  type ArticleListItem,
  type ArticleRecord,
} from './_lib/http.js';

function setMarkdownResponse(response: VercelResponse, content: string) {
  const body = `${content.trim()}\n`;
  response.setHeader('Content-Type', 'text/markdown; charset=utf-8');
  response.setHeader('x-markdown-tokens', String(Math.ceil(body.split(/\s+/).length * 1.3)));
  response.setHeader('Vary', 'Accept');
  response.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
  response.status(200).send(body);
}

function articleUrl(slug: string) {
  return `${SITE_URL}/news/${encodeURIComponent(slug)}`;
}

async function handler(request: VercelRequest, response: VercelResponse) {
  const slug = typeof request.query.slug === 'string' ? request.query.slug.trim() : '';
  const supabase = getSupabaseClient();

  if (!slug || slug.length > 200 || !supabase) {
    setHtmlHeaders(response, 'public, s-maxage=60');
    response.status(404).send('Artikel tidak ditemukan.');
    return;
  }

  let article: ArticleRecord | null = null;
  try {
    const { data, error } = await supabase
      .from('articles')
      .select('title, slug, excerpt, content, category, tags, cover_image_url, seo_title, seo_description, published_at, updated_at')
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle();

    if (error || !data) {
      setHtmlHeaders(response, 'public, s-maxage=60');
      response.status(404).send('Artikel tidak ditemukan.');
      return;
    }
    article = data as ArticleRecord;
  } catch (error) {
    console.error('Unable to load article', error);
    setHtmlHeaders(response, 'public, s-maxage=60');
    response.status(404).send('Artikel tidak ditemukan.');
    return;
  }

  if (!article) {
    setHtmlHeaders(response, 'public, s-maxage=60');
    response.status(404).send('Artikel tidak ditemukan.');
    return;
  }

  const record = article;
  const title = record.seo_title || `${record.title} | ${SITE_NAME}`;
  const description = record.seo_description || record.excerpt || '';
  const excerpt = record.excerpt || record.seo_description || '';
  const url = articleUrl(record.slug);
  const image = record.cover_image_url || DEFAULT_OG_IMAGE;
  const datePublished = toIsoDate(record.published_at);
  const dateModified = clampModifiedDate(record.published_at, record.updated_at);
  const tags = Array.isArray(record.tags) ? record.tags.filter(Boolean) : [];

  if (acceptsMarkdown(request)) {
    setMarkdownResponse(response, [
      `# ${stripHtml(record.title)}`,
      '',
      `- **Kategori:** ${stripHtml(record.category || 'News')}`,
      `- **Penulis:** ${DEFAULT_AUTHOR.name}`,
      `- **Terbit:** ${formatIndonesianDateTime(record.published_at) || record.published_at || 'Belum tersedia'}`,
      `- **URL:** ${url}`,
      `- **Cover:** ${image}`,
      tags.length > 0 ? `- **Tag:** ${tags.map((tag) => `\`${tag}\``).join(', ')}` : '',
      '',
      stripHtml(excerpt),
      '',
      stripHtml(record.content || ''),
    ].filter(Boolean).join('\n'));
    return;
  }

  let relatedRows: ArticleListItem[] = [];
  try {
    const { data } = await supabase
      .from('articles')
      .select('title, slug, excerpt, category, published_at, updated_at, cover_image_url')
      .eq('status', 'published')
      .neq('slug', record.slug)
      .order('published_at', { ascending: false })
      .limit(12);
    relatedRows = (data || []) as ArticleListItem[];
  } catch (error) {
    console.error('Unable to load related articles', error);
  }

  const related = relatedRows
    .filter((item) => item.category === record.category)
    .slice(0, 4);

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'NewsArticle',
        headline: record.title,
        description,
        image: [
          {
            '@type': 'ImageObject',
            url: image,
            width: OG_IMAGE_WIDTH,
            height: OG_IMAGE_HEIGHT,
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
        publisher: organizationSchema(),
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        keywords: tags.join(', ') || undefined,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Berita', item: `${SITE_URL}/news` },
          { '@type': 'ListItem', position: 3, name: record.title, item: url },
        ],
      },
      organizationSchema(),
    ],
  };

  const relatedHtml = related.length
    ? `<aside style="margin-top:36px;">
        <h2 style="margin:0 0 12px;color:#fbbf24;font-size:0.85rem;letter-spacing:0.08em;text-transform:uppercase;">Baca Juga</h2>
        <ul style="list-style:none;padding:0;margin:0;">
          ${related
            .map(
              (item) =>
                `<li style="margin:0 0 10px;"><a href="/news/${encodeURIComponent(item.slug)}" style="color:#e2e8f0;text-decoration:none;">${escapeHtml(item.title)}</a></li>`,
            )
            .join('')}
        </ul>
      </aside>`
    : '';

  const tagsHtml = tags.length
    ? `<p style="margin:24px 0 0;">${tags
        .map(
          (tag) =>
            `<a href="/news?q=${encodeURIComponent(tag)}" style="display:inline-block;margin:0 8px 8px 0;color:#cbd5e1;text-decoration:none;">#${escapeHtml(tag)}</a>`,
        )
        .join('')}</p>`
    : '';

  const extraHead = [
    datePublished ? `<meta property="article:published_time" content="${escapeHtml(datePublished)}">` : '',
    dateModified ? `<meta property="article:modified_time" content="${escapeHtml(dateModified)}">` : '',
    `<meta property="article:author" content="${escapeHtml(DEFAULT_AUTHOR.url)}">`,
    `<meta property="og:image:alt" content="${escapeHtml(record.title)}">`,
  ].join('\n    ');

  const publishedLabel = formatIndonesianDateTime(record.published_at);
  const modifiedCandidate = dateModified ? formatIndonesianDateTime(dateModified) : '';
  const modifiedLabel = modifiedCandidate && publishedLabel && modifiedCandidate !== publishedLabel
    ? modifiedCandidate
    : '';

  setHtmlHeaders(response);
  response.status(200).send(renderDocument({
    title,
    description,
    canonical: url,
    ogType: 'article',
    image,
    jsonLd: structuredData,
    extraHead,
    body: `
      <nav aria-label="Breadcrumb" style="margin:0 0 18px;font-size:13px;color:#94a3b8;">
        <a href="/" style="color:#cbd5e1;text-decoration:none;">Beranda</a>
        <span> / </span>
        <a href="/news" style="color:#cbd5e1;text-decoration:none;">Berita</a>
        <span> / </span>
        <span>${escapeHtml(record.title)}</span>
      </nav>
      <article>
        <p style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#fbbf24;margin:0 0 8px;">${escapeHtml(record.category || 'Berita')}</p>
        <h1 style="font-size:clamp(1.75rem,3.5vw,2.5rem);font-weight:800;line-height:1.18;color:#fff;margin:0 0 14px;">${escapeHtml(record.title)}</h1>
        ${excerpt ? `<p style="font-size:16px;line-height:1.6;color:#94a3b8;margin:0 0 16px;">${escapeHtml(excerpt)}</p>` : ''}
        <p style="margin:0 0 20px;font-size:14px;color:#cbd5e1;">
          Oleh <a href="${escapeHtml(DEFAULT_AUTHOR.path)}" style="color:#fbbf24;text-decoration:none;">${escapeHtml(DEFAULT_AUTHOR.name)}</a>
          ${datePublished ? ` · <time datetime="${escapeHtml(datePublished)}">${escapeHtml(publishedLabel)}</time>` : ''}
          ${modifiedLabel && dateModified ? ` · Diperbarui <time datetime="${escapeHtml(dateModified)}">${escapeHtml(modifiedLabel)}</time>` : ''}
        </p>
        ${record.cover_image_url ? `<img src="${escapeHtml(record.cover_image_url)}" alt="${escapeHtml(record.title)}" width="${OG_IMAGE_WIDTH}" height="${OG_IMAGE_HEIGHT}" style="width:100%;height:auto;border-radius:16px;margin:0 0 24px;" />` : ''}
        <div>${renderArticleBodyHtml(record.content || '', escapeHtml)}</div>
        ${tagsHtml}
      </article>
      ${relatedHtml}
    `,
  }));
}

export default withApiHandler(handler);
