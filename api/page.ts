import type { VercelRequest, VercelResponse } from '@vercel/node';
import { PAGE_SEO, SITE_URL } from '../shared/site.js';
import {
  acceptsMarkdown,
  getSupabaseClient,
  setHtmlHeaders,
  withApiHandler,
  type ArticleListItem,
} from './_lib/http.js';
import { renderNotFoundPage, renderStaticPage } from './_lib/pages.js';

const PAGE_PATHS = new Set(Object.values(PAGE_SEO).map((page) => page.path));

function normalizePath(value: string) {
  const path = value.split('?')[0]?.replace(/\/+$/, '') || '/';
  return path === '' ? '/' : path;
}

async function loadArticles(limit: number): Promise<ArticleListItem[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  try {
    const { data, error } = await supabase
      .from('articles')
      .select('title, slug, excerpt, category, published_at, updated_at, cover_image_url')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(limit);

    if (error) return [];
    return (data || []) as ArticleListItem[];
  } catch (error) {
    console.error('Unable to load articles for SSR page', error);
    return [];
  }
}

function markdownForPage(path: string, articles: ArticleListItem[]) {
  if (path === '/') {
    const links = articles
      .slice(0, 10)
      .map((article) => `- [${article.title}](${SITE_URL}/news/${encodeURIComponent(article.slug)})`)
      .join('\n');
    return `# ${PAGE_SEO.home.h1}

${PAGE_SEO.home.description}

## Berita terbaru

${links || 'Belum ada berita yang dipublikasikan.'}

## Navigasi

- [Newsroom](${SITE_URL}/news)
- [Tentang & Tim Redaksi](${SITE_URL}/about)
- [Pedoman Media Siber](${SITE_URL}/pedoman-media-siber)
- [Kebijakan Privasi](${SITE_URL}/privacy)
- [Kontak Redaksi](${SITE_URL}/contact)
`;
  }

  if (path === '/news') {
    const stories = articles
      .map((article) => `## [${article.title}](${SITE_URL}/news/${encodeURIComponent(article.slug)})\n\n${article.excerpt || ''}`)
      .join('\n\n');
    return `# ${PAGE_SEO.news.h1}

${PAGE_SEO.news.description}

${stories || 'Belum ada berita yang dipublikasikan.'}
`;
  }

  if (path === '/about') {
    return `# ${PAGE_SEO.about.h1}

${PAGE_SEO.about.description}

SeriusCryptoID adalah media independen Indonesia yang dikelola oleh Sotoshi Nakamoto, Penanggung Jawab dan Pemimpin Redaksi.

- [Pedoman Media Siber](${SITE_URL}/pedoman-media-siber)
- [Kebijakan Privasi](${SITE_URL}/privacy)
- [Kontak](${SITE_URL}/contact)
`;
  }

  if (path === '/contact') {
    return `# ${PAGE_SEO.contact.h1}

Hubungi tim redaksi SeriusCryptoID melalui email resmi: hi@seriuscrypto.id.
`;
  }

  if (path === '/privacy') {
    return `# ${PAGE_SEO.privacy.h1}

${PAGE_SEO.privacy.description}

Kontak pengelola: hi@seriuscrypto.id
`;
  }

  if (path === '/pedoman-media-siber') {
    return `# ${PAGE_SEO.pedoman.h1}

${PAGE_SEO.pedoman.description}

Koreksi dan hak jawab: hi@seriuscrypto.id
`;
  }

  return null;
}

async function handler(request: VercelRequest, response: VercelResponse) {
  const rawPath = typeof request.query.path === 'string' ? request.query.path : '/';
  const path = normalizePath(rawPath);

  if (!PAGE_PATHS.has(path as (typeof PAGE_SEO)[keyof typeof PAGE_SEO]['path'])) {
    setHtmlHeaders(response, 'public, s-maxage=60, stale-while-revalidate=300');
    response.status(404).send(renderNotFoundPage());
    return;
  }

  const articles = path === '/' || path === '/news' ? await loadArticles(path === '/' ? 12 : 50) : [];

  if (acceptsMarkdown(request)) {
    const markdown = markdownForPage(path, articles);
    if (!markdown) {
      response.status(404).send('Markdown page not found.');
      return;
    }
    const body = `${markdown.trim()}\n`;
    response.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    response.setHeader('x-markdown-tokens', String(Math.ceil(body.split(/\s+/).length * 1.3)));
    response.setHeader('Vary', 'Accept');
    response.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
    response.status(200).send(body);
    return;
  }

  const html = renderStaticPage(path, articles);
  if (!html) {
    setHtmlHeaders(response, 'public, s-maxage=60, stale-while-revalidate=300');
    response.status(404).send(renderNotFoundPage());
    return;
  }

  setHtmlHeaders(response);
  response.status(200).send(html);
}

export default withApiHandler(handler);
