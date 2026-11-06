import { createClient } from '@supabase/supabase-js';
import type { VercelRequest, VercelResponse } from '@vercel/node';

const SITE_URL = 'https://seriuscrypto.id';

export default async function handler(request: VercelRequest, response: VercelResponse) {
  const shortSlug = typeof request.query.short_slug === 'string' ? request.query.short_slug : '';
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

  if (!shortSlug || !supabaseUrl || !supabaseAnonKey) {
    response.status(404).send('Short link not found.');
    return;
  }

  const { data, error } = await createClient(supabaseUrl, supabaseAnonKey)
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
}
