import type { VercelRequest, VercelResponse } from '@vercel/node';
import { SITE_URL } from '../shared/site';
import { escapeXml, getSupabaseClient, setXmlHeaders } from './_lib/http';

const STATIC_PAGES = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/news', changefreq: 'daily', priority: '0.9' },
  { path: '/about', changefreq: 'monthly', priority: '0.6' },
  { path: '/contact', changefreq: 'monthly', priority: '0.5' },
  { path: '/privacy', changefreq: 'yearly', priority: '0.4' },
  { path: '/pedoman-media-siber', changefreq: 'yearly', priority: '0.4' },
] as const;

export default async function handler(_request: VercelRequest, response: VercelResponse) {
  const supabase = getSupabaseClient();

  if (!supabase) {
    response.status(500).send('Sitemap configuration is missing.');
    return;
  }

  const { data, error } = await supabase
    .from('articles')
    .select('slug, updated_at, published_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false });

  if (error) {
    response.status(500).send('Unable to build sitemap.');
    return;
  }

  const staticUrls = STATIC_PAGES.map(
    (page) =>
      `  <url><loc>${SITE_URL}${page.path === '/' ? '/' : page.path}</loc><changefreq>${page.changefreq}</changefreq><priority>${page.priority}</priority></url>`,
  ).join('\n');

  const articleUrls = (data || []).map((article) => `
  <url>
    <loc>${SITE_URL}/news/${escapeXml(article.slug)}</loc>
    <lastmod>${new Date(article.updated_at || article.published_at).toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`).join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticUrls}${articleUrls}
</urlset>`;

  setXmlHeaders(response, 'application/xml; charset=utf-8');
  response.status(200).send(xml);
}
