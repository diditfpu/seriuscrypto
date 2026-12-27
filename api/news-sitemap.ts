import type { VercelRequest, VercelResponse } from '@vercel/node';
import { isWithinLastHours, toIsoDate } from '../shared/dates';
import { SITE_LANGUAGE, SITE_NAME, SITE_URL } from '../shared/site';
import { escapeXml, getSupabaseClient, setXmlHeaders } from './_lib/http';

export default async function handler(_request: VercelRequest, response: VercelResponse) {
  const supabase = getSupabaseClient();
  if (!supabase) {
    response.status(500).send('News sitemap configuration is missing.');
    return;
  }

  const since = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();
  const { data, error } = await supabase
    .from('articles')
    .select('title, slug, published_at')
    .eq('status', 'published')
    .gte('published_at', since)
    .order('published_at', { ascending: false });

  if (error) {
    response.status(500).send('Unable to build news sitemap.');
    return;
  }

  const urls = (data || [])
    .filter((article) => isWithinLastHours(article.published_at, 48))
    .map((article) => {
      const published = toIsoDate(article.published_at) || new Date().toISOString();
      return `  <url>
    <loc>${SITE_URL}/news/${escapeXml(article.slug)}</loc>
    <news:news>
      <news:publication>
        <news:name>${escapeXml(SITE_NAME)}</news:name>
        <news:language>${SITE_LANGUAGE}</news:language>
      </news:publication>
      <news:publication_date>${published}</news:publication_date>
      <news:title>${escapeXml(article.title)}</news:title>
    </news:news>
  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urls}
</urlset>`;

  setXmlHeaders(response, 'application/xml; charset=utf-8');
  response.status(200).send(xml);
}
