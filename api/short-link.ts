import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSupabaseClient, withApiHandler } from './_lib/http.js';

const SITE_URL = 'https://seriuscrypto.id';

async function handler(request: VercelRequest, response: VercelResponse) {
  const shortSlug = typeof request.query.short_slug === 'string' ? request.query.short_slug : '';
  const supabase = getSupabaseClient();

  if (!shortSlug || !supabase) {
    response.status(404).send('Short link not found.');
    return;
  }

  try {
    const { data, error } = await supabase
      .from('articles')
      .select('slug')
      .eq('short_slug', shortSlug)
      .eq('status', 'published')
      .maybeSingle();

    if (error || !data) {
      response.status(404).send('Short link not found.');
      return;
    }

    response.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
    response.redirect(301, `${SITE_URL}/news/${encodeURIComponent(data.slug)}`);
  } catch (error) {
    console.error('Unable to resolve short link', error);
    response.status(404).send('Short link not found.');
  }
}

export default withApiHandler(handler);
