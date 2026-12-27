import type { VercelRequest, VercelResponse } from '@vercel/node';
import { SITE_URL } from '../shared/site.js';
import { escapeXml, getSupabaseClient, setXmlHeaders, withApiHandler } from './_lib/http.js';

const STATIC_PAGES = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/news', changefreq: 'daily', priority: '0.9' },
  { path: '/about', changefreq: 'monthly', priority: '0.6' },
  { path: '/contact', changefreq: 'monthly', priority: '0.5' },
  { path: '/privacy', changefreq: 'yearly', priority: '0.4' },
  { path: '/pedoman-media-siber', changefreq: 'yearly', priority: '0.4' },
] as const;

async function handler(_request: VercelRequest, response: VercelResponse) {
  const supabase = getSupabaseClient();
  let articles: Array<{ slug: string; updated_at: string | null; published_at: string | null }> = [];

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('articles')
        .select('slug, updated_at, published_at')
        .eq('status', 'published')
        .order('published_at', { ascending: false });

      if (!error) {
        articles = data || [];
      }
    } catch (error) {
      console.error('Unable to load sitemap articles', error);
    }
  }

  const staticUrls = STATIC_PAGES.map(
    (page) =>
      `  <url><loc>${SITE_URL}${page.path === '/' ? '/' : page.path}</loc><changefreq>${page.changefreq}</changefreq><priority>${page.priority}</priority></url>`,
  ).join('\n');

  const articleUrls = articles.map((article) => {
    const lastmodSource = article.updated_at || article.published_at;
    const lastmod = lastmodSource && !Number.isNaN(new Date(lastmodSource).getTime())
      ? new Date(lastmodSource).toISOString()
      : new Date().toISOString();
    return `
  <url>
    <loc>${SITE_URL}/news/${escapeXml(article.slug)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
  }).join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticUrls}${articleUrls}
</urlset>`;

  setXmlHeaders(response, 'application/xml; charset=utf-8');
  response.status(200).send(xml);
}

export default withApiHandler(handler);
