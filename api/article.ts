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

function markdownText(value: string) {
  return value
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
  const slug = typeof request.query.slug === 'string' ? request.query.slug : '';
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

  if (!slug || !supabaseUrl || !supabaseAnonKey) {
    response.status(404).send('Artikel tidak ditemukan.');
    return;
  }

  const { data: article, error } = await createClient(supabaseUrl, supabaseAnonKey)
    .from('articles')
    .select(acceptsMarkdown(request)
      ? 'title, slug, excerpt, content, category, tags, cover_image_url, seo_title, seo_description, published_at, updated_at'
      : 'title, slug, excerpt, cover_image_url, seo_title, seo_description, published_at, updated_at')
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();

  if (error || !article) {
    response.status(404).send('Artikel tidak ditemukan.');
    return;
  }

  const title = article.seo_title || `${article.title} | SeriusCryptoID`;
  const description = article.seo_description || article.excerpt;
  const url = `${SITE_URL}/news/${encodeURIComponent(article.slug)}`;
  const image = article.cover_image_url || `${SITE_URL}/logo.jpg`;
  if (acceptsMarkdown(request)) {
    const tags = Array.isArray(article.tags) ? article.tags.map((tag: string) => `\`${tag}\``).join(', ') : '';
    setMarkdownResponse(response, [
      `# ${markdownText(article.title)}`,
      '',
      `- **Kategori:** ${markdownText(article.category || 'News')}`,
      `- **Terbit:** ${article.published_at || 'Belum tersedia'}`,
      `- **URL:** ${url}`,
      `- **Cover:** ${image}`,
      tags ? `- **Tag:** ${tags}` : '',
      '',
      markdownText(article.excerpt || ''),
      '',
      markdownText(article.content || ''),
    ].filter(Boolean).join('\n'));
    return;
  }
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.title,
    description,
    image: [image],
    datePublished: article.published_at,
    dateModified: article.updated_at,
    author: { '@type': 'Organization', name: 'SeriusCryptoID', url: SITE_URL },
    publisher: {
      '@type': 'Organization',
      name: 'SeriusCryptoID',
      url: SITE_URL,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.jpg` },
    },
    mainEntityOfPage: url,
  };

  response.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
  response.setHeader('Content-Type', 'text/html; charset=utf-8');
  response.status(200).send(`<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}">
    <link rel="canonical" href="${escapeHtml(url)}">
    <meta property="og:type" content="article">
    <meta property="og:site_name" content="SeriusCryptoID">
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
  <body>
    <div id="root"></div>
    <script type="module" src="/assets/index.js"></script>
  </body>
</html>`);
}
