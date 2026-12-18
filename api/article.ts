import { createClient } from '@supabase/supabase-js';
import type { VercelRequest, VercelResponse } from '@vercel/node';

const SITE_URL = 'https://seriuscrypto.id';

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character] || character);
}

function escapeJson(value: unknown) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

function acceptsMarkdown(request: VercelRequest) {
  const accept = request.headers.accept || '';
  return accept.split(',').some((value) => value.trim().split(';')[0] === 'text/markdown');
}

function stripToPlainText(value: string) {
  return value
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h[1-6]|li)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/\r?\n{3,}/g, '\n\n')
    .trim();
}

function setMarkdownResponse(response: VercelResponse, content: string) {
  const body = `${content.trim()}\n`;
  response.setHeader('Content-Type', 'text/markdown; charset=utf-8');
  response.setHeader('x-markdown-tokens', String(Math.ceil(body.split(/\s+/).length * 1.3)));
  response.setHeader('Vary', 'Accept');
  response.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
  response.status(200).send(body);
}

export default async function handler(request: VercelRequest, response: VercelResponse) {
  const slug = typeof request.query.slug === 'string' ? request.query.slug.trim() : '';
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

  if (!slug || slug.length > 200 || !supabaseUrl || !supabaseAnonKey) {
    response.status(404).send('Artikel tidak ditemukan.');
    return;
  }

  const { data: article, error } = await createClient(supabaseUrl, supabaseAnonKey)
    .from('articles')
    .select('title, slug, excerpt, content, category, tags, cover_image_url, seo_title, seo_description, published_at, updated_at')
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();

  if (error || !article) {
    response.status(404).send('Artikel tidak ditemukan.');
    return;
  }

  const title = article.seo_title || `${article.title} | SeriusCryptoID`;
  const description = article.seo_description || article.excerpt || '';
  const url = `${SITE_URL}/news/${encodeURIComponent(article.slug)}`;
  const image = article.cover_image_url || `${SITE_URL}/logo.jpg`;
  const plainBody = stripToPlainText(article.content || '');

  if (acceptsMarkdown(request)) {
    const tags = Array.isArray(article.tags) ? article.tags.map((tag: string) => `\`${tag}\``).join(', ') : '';
    setMarkdownResponse(response, [
      `# ${stripToPlainText(article.title)}`,
      '',
      `- **Kategori:** ${stripToPlainText(article.category || 'News')}`,
      `- **Terbit:** ${article.published_at || 'Belum tersedia'}`,
      `- **URL:** ${url}`,
      `- **Cover:** ${image}`,
      tags ? `- **Tag:** ${tags}` : '',
      '',
      stripToPlainText(article.excerpt || ''),
      '',
      plainBody,
    ].filter(Boolean).join('\n'));
    return;
  }

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'NewsArticle',
        headline: article.title,
        description,
        image: [image],
        datePublished: article.published_at,
        dateModified: article.updated_at || article.published_at,
        author: { '@type': 'Organization', name: 'SeriusCryptoID', url: SITE_URL },
        publisher: {
          '@type': 'Organization',
          name: 'SeriusCryptoID',
          url: SITE_URL,
          logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.jpg` },
        },
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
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
  };

  const bodyParagraphsHtml = plainBody
    .split(/\n+/)
    .filter(Boolean)
    .slice(0, 30)
    .map((paragraph) => `<p style="margin:0 0 16px;line-height:1.75;color:#cbd5e1;">${escapeHtml(paragraph)}</p>`)
    .join('');

  response.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  response.setHeader('Vary', 'Accept');
  response.status(200).send(`<!doctype html>
<html lang="id" class="dark">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}">
    <meta name="robots" content="index, follow, max-image-preview:large">
    <link rel="icon" href="/favicon.svg" type="image/svg+xml">
    <link rel="canonical" href="${escapeHtml(url)}">
    <link rel="alternate" hreflang="id" href="${escapeHtml(url)}">
    <link rel="alternate" hreflang="x-default" href="${escapeHtml(url)}">
    <meta property="og:type" content="article">
    <meta property="og:site_name" content="SeriusCryptoID">
    <meta property="og:locale" content="id_ID">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:url" content="${escapeHtml(url)}">
    <meta property="og:image" content="${escapeHtml(image)}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escapeHtml(title)}">
    <meta name="twitter:description" content="${escapeHtml(description)}">
    <meta name="twitter:image" content="${escapeHtml(image)}">
    <link rel="stylesheet" href="/assets/styles.css">
    <script type="application/ld+json">${escapeJson(structuredData)}</script>
  </head>
  <body style="margin:0;background:#08090c;color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <div id="root">
      <main style="max-width:48rem;margin:0 auto;padding:32px 16px;">
        <article>
          <p style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#fbbf24;margin:0 0 8px;">${escapeHtml(article.category || 'Berita')}</p>
          <h1 style="font-size:clamp(1.75rem,3.5vw,2.5rem);font-weight:800;line-height:1.18;color:#fff;margin:0 0 14px;">${escapeHtml(article.title)}</h1>
          ${description ? `<p style="font-size:16px;line-height:1.6;color:#94a3b8;margin:0 0 24px;">${escapeHtml(description)}</p>` : ''}
          ${article.cover_image_url ? `<img src="${escapeHtml(article.cover_image_url)}" alt="${escapeHtml(article.title)}" style="width:100%;height:auto;border-radius:16px;margin:0 0 24px;" />` : ''}
          <div>${bodyParagraphsHtml}</div>
        </article>
      </main>
    </div>
    <script type="module" src="/assets/index.js"></script>
  </body>
</html>`);
}
