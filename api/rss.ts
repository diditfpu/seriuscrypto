import type { VercelRequest, VercelResponse } from '@vercel/node';
import { toIsoDate } from '../shared/dates';
import { PAGE_SEO, SITE_LANGUAGE, SITE_NAME, SITE_URL } from '../shared/site';
import { escapeXml, getSupabaseClient, setXmlHeaders } from './_lib/http';

export default async function handler(_request: VercelRequest, response: VercelResponse) {
  const supabase = getSupabaseClient();
  if (!supabase) {
    response.status(500).send('RSS configuration is missing.');
    return;
  }

  const { data, error } = await supabase
    .from('articles')
    .select('title, slug, excerpt, category, published_at, updated_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(40);

  if (error) {
    response.status(500).send('Unable to build RSS feed.');
    return;
  }

  const items = (data || [])
    .map((article) => {
      const url = `${SITE_URL}/news/${article.slug}`;
      const published = toIsoDate(article.published_at) || new Date().toISOString();
      return `    <item>
      <title>${escapeXml(article.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${new Date(published).toUTCString()}</pubDate>
      <category>${escapeXml(article.category || 'Berita')}</category>
      <description>${escapeXml(article.excerpt || article.title)}</description>
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${SITE_URL}/</link>
    <description>${escapeXml(PAGE_SEO.home.description)}</description>
    <language>${SITE_LANGUAGE}</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml"/>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>`;

  setXmlHeaders(response, 'application/rss+xml; charset=utf-8');
  response.status(200).send(xml);
}
