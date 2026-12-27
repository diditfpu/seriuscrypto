import type { VercelRequest, VercelResponse } from '@vercel/node';
import { isWithinLastHours, toIsoDate } from '../shared/dates.js';
import { SITE_LANGUAGE, SITE_NAME, SITE_URL } from '../shared/site.js';
import { escapeXml, getSupabaseClient, setXmlHeaders, withApiHandler } from './_lib/http.js';

async function handler(_request: VercelRequest, response: VercelResponse) {
  const supabase = getSupabaseClient();
  let articles: Array<{ title: string; slug: string; published_at: string | null }> = [];

  if (supabase) {
    try {
      const since = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();
      const { data, error } = await supabase
        .from('articles')
        .select('title, slug, published_at')
        .eq('status', 'published')
        .gte('published_at', since)
        .order('published_at', { ascending: false });

      if (!error) {
        articles = data || [];
      }
    } catch (error) {
      console.error('Unable to load news sitemap articles', error);
    }
  }

  const urls = articles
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

export default withApiHandler(handler);
