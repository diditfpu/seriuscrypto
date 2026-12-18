import { createClient } from '@supabase/supabase-js';
import type { VercelRequest, VercelResponse } from '@vercel/node';

const SITE_URL = 'https://seriuscrypto.id';

function setMarkdownResponse(response: VercelResponse, content: string) {
  const body = `${content.trim()}\n`;
  response.setHeader('Content-Type', 'text/markdown; charset=utf-8');
  response.setHeader('x-markdown-tokens', String(Math.ceil(body.split(/\s+/).length * 1.3)));
  response.setHeader('Vary', 'Accept');
  response.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
  response.status(200).send(body);
}

export default async function handler(request: VercelRequest, response: VercelResponse) {
  const path = typeof request.query.path === 'string' ? request.query.path : '/';
  if (!['/', '/news', '/about', '/contact'].includes(path)) {
    response.status(404).send('Markdown page not found.');
    return;
  }

  if (path === '/') {
    setMarkdownResponse(response, `# SeriusCryptoID

SeriusCryptoID menyajikan insight crypto, data market, analisis geopolitik, dan edukasi aset digital Indonesia.

## Navigasi

- [Newsroom](${SITE_URL}/news)
- [Tentang SeriusCryptoID](${SITE_URL}/about)
- [Kontak Redaksi](${SITE_URL}/contact)
- [Market realtime](${SITE_URL}/#market)
`);
    return;
  }

  if (path === '/contact') {
    setMarkdownResponse(response, `# Kontak SeriusCryptoID

Hubungi tim redaksi dan kolaborasi SeriusCryptoID melalui email resmi: hi@seriuscrypto.id.

Kembali ke [SeriusCryptoID](${SITE_URL}/).
`);
    return;
  }

  if (path === '/about') {
    setMarkdownResponse(response, `# Tentang SeriusCryptoID

SeriusCryptoID adalah media independen Indonesia yang menyajikan insight crypto, market, geopolitik, dan edukasi aset digital.

## Fokus

- Analisis market dan aset digital
- Konteks makro ekonomi dan geopolitik
- Edukasi crypto dan blockchain

Kembali ke [SeriusCryptoID](${SITE_URL}/).
`);
    return;
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) {
    response.status(500).send('Markdown configuration is missing.');
    return;
  }

  const { data: articles, error } = await createClient(supabaseUrl, supabaseAnonKey)
    .from('articles')
    .select('title, slug, excerpt, category, published_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(50);

  if (error) {
    response.status(500).send('Unable to build News markdown.');
    return;
  }

  const stories = (articles || []).map((article) => [
    `## [${article.title}](${SITE_URL}/news/${encodeURIComponent(article.slug)})`,
    '',
    `- **Kategori:** ${article.category || 'News'}`,
    `- **Terbit:** ${article.published_at || 'Belum tersedia'}`,
    '',
    article.excerpt || '',
  ].join('\n')).join('\n\n');

  setMarkdownResponse(response, `# News Crypto Indonesia

Berita dan insight terbaru seputar crypto, blockchain, market, dan geopolitik.

${stories || 'Belum ada berita yang dipublikasikan.'}
`);
}
