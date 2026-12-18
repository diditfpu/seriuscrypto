import { createClient } from '@supabase/supabase-js';
import type { VercelRequest, VercelResponse } from '@vercel/node';

type FeedCategory = 'Market' | 'Blockchain' | 'Regulasi' | 'Geopolitik';

interface RssFeedSource {
  name: string;
  url: string;
  category: FeedCategory;
  tier: 1 | 2;
}

interface ParsedRssItem {
  sourceName: string;
  sourceTier: 1 | 2;
  category: FeedCategory;
  title: string;
  link: string;
  summary: string;
  publishedAt: Date;
  imageUrl: string | null;
}

const RSS_FEEDS: RssFeedSource[] = [
  {
    name: 'CoinDesk',
    url: 'https://www.coindesk.com/arc/outboundfeeds/rss/',
    category: 'Market',
    tier: 1,
  },
  {
    name: 'Cointelegraph',
    url: 'https://cointelegraph.com/rss',
    category: 'Market',
    tier: 1,
  },
  {
    name: 'Decrypt',
    url: 'https://decrypt.co/feed',
    category: 'Blockchain',
    tier: 1,
  },
  {
    name: 'BBC World',
    url: 'https://feeds.bbci.co.uk/news/world/rss.xml',
    category: 'Geopolitik',
    tier: 1,
  },
  {
    name: 'CNBC Economy',
    url: 'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=20910258',
    category: 'Geopolitik',
    tier: 1,
  },
  {
    name: 'Federal Reserve',
    url: 'https://www.federalreserve.gov/feeds/press_all.xml',
    category: 'Regulasi',
    tier: 1,
  },
  {
    name: 'Google News Kripto ID',
    url: 'https://news.google.com/rss/search?q=bitcoin+OR+kripto+OR+crypto&hl=id&gl=ID&ceid=ID:id',
    category: 'Market',
    tier: 2,
  },
];

const SPAM_PATTERNS = [
  /\bsponsored\b/i,
  /\bpress release\b/i,
  /\bprice prediction\b/i,
  /\bairdrop\b/i,
  /\bgiveaway\b/i,
  /\bpresale\b/i,
  /\bpartnered content\b/i,
  /\badvertorial\b/i,
];

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'that', 'this', 'have', 'will', 'after', 'over',
  'into', 'about', 'amid', 'says', 'said', 'could', 'would', 'what', 'when', 'where',
  'yang', 'dan', 'untuk', 'dari', 'pada', 'dengan', 'akan', 'dalam', 'atau', 'oleh',
]);

function decodeEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, code) => String.fromCharCode(Number(code)))
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block: string, tagName: string): string {
  const regex = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const match = block.match(regex);
  return match ? decodeEntities(match[1]) : '';
}

function extractAtomLink(block: string): string {
  const hrefMatch = block.match(/<link[^>]+href=["']([^"']+)["'][^>]*\/?>/i);
  if (hrefMatch) return hrefMatch[1].trim();
  return extractTag(block, 'link');
}

function extractImageUrl(block: string): string | null {
  const mediaMatch =
    block.match(/<media:(?:content|thumbnail)[^>]+url=["'](https?:\/\/[^"']+)["']/i) ||
    block.match(/<enclosure[^>]+url=["'](https?:\/\/[^"']+\.(?:jpg|jpeg|png|webp)[^"']*)["']/i) ||
    block.match(/<img[^>]+src=["'](https?:\/\/[^"']+)["']/i);
  return mediaMatch ? mediaMatch[1].trim() : null;
}

function parseRssXml(xml: string, source: RssFeedSource): ParsedRssItem[] {
  const itemBlocks = xml.match(/<(?:item|entry)\b[\s\S]*?<\/(?:item|entry)>/gi) || [];
  const items: ParsedRssItem[] = [];

  for (const block of itemBlocks.slice(0, 12)) {
    const title = extractTag(block, 'title');
    const link = extractAtomLink(block);
    const fullEncoded = extractTag(block, 'content:encoded');
    const summary =
      (fullEncoded.length > 200 ? fullEncoded : '') ||
      extractTag(block, 'description') ||
      extractTag(block, 'summary') ||
      extractTag(block, 'content');
    const rawDate =
      extractTag(block, 'pubDate') ||
      extractTag(block, 'published') ||
      extractTag(block, 'updated');
    const publishedAt = rawDate ? new Date(rawDate) : new Date();
    const imageUrl = extractImageUrl(block);

    if (!title || title.length < 20) continue;
    if (!link || !/^https?:\/\//i.test(link)) continue;
    if (Number.isNaN(publishedAt.getTime())) continue;
    if (SPAM_PATTERNS.some((pattern) => pattern.test(title) || pattern.test(summary))) continue;

    items.push({
      sourceName: source.name,
      sourceTier: source.tier,
      category: source.category,
      title,
      link,
      summary: summary.slice(0, 2500),
      publishedAt,
      imageUrl,
    });
  }

  return items;
}

async function fetchArticleContext(url: string, fallbackSummary: string): Promise<string> {
  if (fallbackSummary.length >= 900) return fallbackSummary.slice(0, 3500);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; SeriusCryptoID-NewsroomBot/1.0; +https://seriuscrypto.id)',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    if (!res.ok) return fallbackSummary;
    const html = await res.text();
    const cleaned = html
      .replace(/<(script|style|nav|header|footer|aside|noscript|svg)[\s\S]*?<\/\1>/gi, ' ');
    const pMatches = cleaned.match(/<p\b[^>]*>[\s\S]*?<\/p>/gi) || [];
    const paragraphs = pMatches
      .map((p) => decodeEntities(p))
      .filter((text) => text.length >= 55 && !/cookie|subscribe|sign up|all rights reserved|newsletter/i.test(text));
    const extracted = paragraphs.slice(0, 14).join('\n\n').slice(0, 3500);
    return extracted.length > fallbackSummary.length ? extracted : fallbackSummary;
  } catch {
    return fallbackSummary;
  } finally {
    clearTimeout(timer);
  }
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 90);
}

function extractKeywords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length >= 4 && !STOPWORDS.has(word));
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[ch] || ch);
}

interface EditorialDraft {
  title: string;
  excerpt: string;
  content: string;
  category: FeedCategory;
  tags: string[];
  seo_title: string;
  seo_description: string;
}

async function rewriteWithGemini(
  item: ParsedRssItem,
  sourceContext: string,
  apiKey: string,
): Promise<{ draft: EditorialDraft | null; error?: string }> {
  const prompt = `Anda adalah jurnalis & editor senior media berita crypto, makro ekonomi, dan geopolitik Indonesia (SeriusCryptoID).
Tugas: Tulis ulang berita dari sumber berikut menjadi artikel berita Bahasa Indonesia yang komprehensif, tajam, mudah dibaca, dan bernilai editorial tinggi (target panjang 300-450 kata).

ATURAN KETAT:
- HANYA gunakan fakta, angka, dan nama yang ada di teks sumber. DILARANG mengarang angka, harga, atau kutipan yang tidak ada di sumber.
- Boleh menjelaskan konteks makro/istilah umum secara singkat agar pembaca Indonesia paham dampaknya.
- Output WAJIB JSON murni tanpa markdown code fence, dengan struktur:
  {
    "title": "Judul berita Bahasa Indonesia yang kuat (maks 85 karakter)",
    "excerpt": "Ringkasan padat 2 kalimat (maks 170 karakter)",
    "lead": "Paragraf pembuka (5W+1H) yang kuat dan informatif",
    "sections": [
      { "heading": "Subjudul Bagian 1", "paragraphs": ["Paragraf penjelasan detail...", "Paragraf lanjutan..."] },
      { "heading": "Dampak ke Pasar & Konteks Global", "paragraphs": ["Paragraf analisis konteks..."] }
    ],
    "key_points": ["Poin penting 1", "Poin penting 2", "Poin penting 3"],
    "category": "Market" | "Blockchain" | "Regulasi" | "Geopolitik",
    "tags": ["tag1", "tag2", "tag3", "tag4"],
    "seo_title": "Judul SEO (maks 60 karakter)",
    "seo_description": "Meta deskripsi SEO (maks 155 karakter)"
  }

SUMBER: ${item.sourceName}
KATEGORI AWAL: ${item.category}
JUDUL ASLI: ${item.title}
TEKS SUMBER:
${sourceContext || item.title}`;

  const models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
  let lastError = '';

  for (const model of models) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.3,
              responseMimeType: 'application/json',
            },
          }),
        },
      );

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        lastError = `${model} HTTP ${res.status}: ${errText.slice(0, 140)}`;
        continue;
      }

      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (typeof rawText !== 'string') {
        lastError = `${model} mengembalikan respons kosong`;
        continue;
      }

      const cleanedJson = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      const parsed = JSON.parse(cleanedJson) as {
        title?: string;
        excerpt?: string;
        lead?: string;
        sections?: { heading?: string; paragraphs?: string[] }[];
        key_points?: string[];
        category?: string;
        tags?: string[];
        seo_title?: string;
        seo_description?: string;
      };

      const validCategories: FeedCategory[] = ['Market', 'Blockchain', 'Regulasi', 'Geopolitik'];
      const category = validCategories.includes(parsed.category as FeedCategory)
        ? (parsed.category as FeedCategory)
        : item.category;

      const htmlParts: string[] = [];
      if (parsed.lead) {
        htmlParts.push(`<p>${escapeHtml(String(parsed.lead))}</p>`);
      }

      if (Array.isArray(parsed.key_points) && parsed.key_points.length > 0) {
        htmlParts.push('<h2>Poin Utama</h2>');
        htmlParts.push(
          `<ul>${parsed.key_points
            .map((pt) => `<li>${escapeHtml(String(pt))}</li>`)
            .join('')}</ul>`,
        );
      }

      if (Array.isArray(parsed.sections)) {
        for (const section of parsed.sections) {
          if (section.heading) {
            htmlParts.push(`<h2>${escapeHtml(String(section.heading))}</h2>`);
          }
          if (Array.isArray(section.paragraphs)) {
            for (const p of section.paragraphs) {
              if (p) htmlParts.push(`<p>${escapeHtml(String(p))}</p>`);
            }
          }
        }
      }

      if (htmlParts.length === 0) {
        htmlParts.push(`<p>${escapeHtml(parsed.excerpt || item.summary || item.title)}</p>`);
      }

      htmlParts.push(
        `<p><strong>Sumber asli:</strong> <a href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.sourceName)}</a></p>`,
      );

      return {
        draft: {
          title: (parsed.title || item.title).slice(0, 120),
          excerpt: (parsed.excerpt || item.summary || item.title).slice(0, 220),
          content: htmlParts.join('\n'),
          category,
          tags: Array.isArray(parsed.tags)
            ? parsed.tags.map((t) => String(t).toLowerCase().trim()).filter(Boolean).slice(0, 5)
            : [category.toLowerCase()],
          seo_title: (parsed.seo_title || parsed.title || item.title).slice(0, 65),
          seo_description: (parsed.seo_description || parsed.excerpt || item.summary || item.title).slice(0, 160),
        },
      };
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Gemini request gagal';
    }
  }

  return { draft: null, error: lastError };
}

function buildFallbackDraft(item: ParsedRssItem, sourceContext: string): EditorialDraft {
  const paragraphs = (sourceContext || item.summary || item.title)
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .slice(0, 6);

  const content = [
    ...paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`),
    `<p><em>Draft otomatis dari RSS terverifikasi (${escapeHtml(item.sourceName)}). Silakan tinjau, rapikan bahasa Indonesia, lalu publikasikan.</em></p>`,
    `<p><strong>Sumber asli:</strong> <a href="${escapeHtml(item.link)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.sourceName)}</a></p>`,
  ].join('\n');

  return {
    title: item.title.slice(0, 120),
    excerpt: (item.summary || item.title).slice(0, 200),
    content,
    category: item.category,
    tags: [item.category.toLowerCase(), item.sourceName.toLowerCase().replace(/\s+/g, '-')],
    seo_title: item.title.slice(0, 60),
    seo_description: (item.summary || item.title).slice(0, 155),
  };
}

export default async function handler(request: VercelRequest, response: VercelResponse) {
  if (request.method !== 'GET' && request.method !== 'POST') {
    response.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const cronSecret = process.env.CRON_SECRET;
  const geminiApiKey = process.env.GEMINI_API_KEY?.trim();

  if (!supabaseUrl || !supabaseAnonKey) {
    response.status(500).json({ error: 'Konfigurasi Supabase belum lengkap.' });
    return;
  }

  const authHeader = request.headers.authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  const isCronAuth = Boolean(cronSecret && bearerToken && bearerToken === cronSecret);

  let dbClient;
  let authorId: string | null = null;

  if (isCronAuth) {
    if (!supabaseServiceKey) {
      response.status(500).json({ error: 'SUPABASE_SERVICE_ROLE_KEY diperlukan untuk mode Cron otomatis.' });
      return;
    }
    dbClient = createClient(supabaseUrl, supabaseServiceKey);
    const { data: adminProfile } = await dbClient
      .from('profiles')
      .select('id')
      .in('role', ['admin', 'editor'])
      .limit(1)
      .maybeSingle();
    authorId = process.env.AUTO_NEWS_AUTHOR_ID || adminProfile?.id || null;
  } else if (bearerToken) {
    dbClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: `Bearer ${bearerToken}` } },
    });
    const { data: userData, error: userError } = await dbClient.auth.getUser(bearerToken);
    if (userError || !userData.user) {
      response.status(401).json({ error: 'Sesi admin tidak valid. Silakan login kembali.' });
      return;
    }
    const { data: profile } = await dbClient
      .from('profiles')
      .select('id, role')
      .eq('id', userData.user.id)
      .maybeSingle();
    if (!profile || !['admin', 'editor'].includes(profile.role)) {
      response.status(403).json({ error: 'Akses ditolak. Hanya staff editorial yang diizinkan.' });
      return;
    }
    authorId = userData.user.id;
  } else {
    response.status(401).json({ error: 'Otorisasi diperlukan.' });
    return;
  }

  if (!authorId) {
    response.status(500).json({ error: 'Author profile tidak ditemukan di tabel profiles.' });
    return;
  }

  const requestedLimit = Number(request.query.limit ?? 3);
  const maxInsert = Math.min(Math.max(Number.isFinite(requestedLimit) ? requestedLimit : 3, 1), 6);

  // 1. Fetch all free RSS feeds in parallel
  const feedResults = await Promise.allSettled(
    RSS_FEEDS.map(async (source) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      try {
        const res = await fetch(source.url, {
          signal: controller.signal,
          headers: { 'User-Agent': 'SeriusCryptoID-NewsroomBot/1.0 (+https://seriuscrypto.id)' },
        });
        if (!res.ok) return [] as ParsedRssItem[];
        const xml = await res.text();
        return parseRssXml(xml, source);
      } finally {
        clearTimeout(timer);
      }
    }),
  );

  const nowMs = Date.now();
  const maxAgeMs = 36 * 60 * 60 * 1000;
  const allItems: ParsedRssItem[] = [];
  let activeSources = 0;

  for (const result of feedResults) {
    if (result.status === 'fulfilled' && result.value.length > 0) {
      activeSources += 1;
      for (const item of result.value) {
        if (nowMs - item.publishedAt.getTime() <= maxAgeMs) {
          allItems.push(item);
        }
      }
    }
  }

  if (allItems.length === 0) {
    response.status(200).json({
      inserted: 0,
      scanned: 0,
      activeSources,
      aiConfigured: Boolean(geminiApiKey),
      aiRewritten: false,
      message: 'Tidak ada berita baru dalam 36 jam terakhir dari sumber RSS.',
    });
    return;
  }

  // 2. Deduplicate against existing recent articles
  const { data: existingArticles } = await dbClient
    .from('articles')
    .select('slug, title')
    .order('created_at', { ascending: false })
    .limit(150);

  const existingSlugs = new Set((existingArticles || []).map((a) => a.slug));
  const existingKeywordSets = (existingArticles || []).map((a) => new Set(extractKeywords(a.title)));

  // 3. Cross-source validation scoring
  const keywordDocCount = new Map<string, number>();
  for (const item of allItems) {
    const uniqueWords = new Set(extractKeywords(item.title));
    for (const word of uniqueWords) {
      keywordDocCount.set(word, (keywordDocCount.get(word) || 0) + 1);
    }
  }

  const scoredCandidates = allItems
    .map((item) => {
      const words = extractKeywords(item.title);
      const crossSourceHits = words.filter((w) => (keywordDocCount.get(w) || 0) >= 2).length;
      const tierScore = item.sourceTier === 1 ? 3 : 1;
      const recencyBonus = Math.max(0, 2 - (nowMs - item.publishedAt.getTime()) / (18 * 3600 * 1000));
      return {
        item,
        words,
        score: tierScore + crossSourceHits * 1.5 + recencyBonus,
      };
    })
    .sort((a, b) => b.score - a.score);

  const selected: ParsedRssItem[] = [];
  const selectedKeywordSets: Set<string>[] = [];

  for (const candidate of scoredCandidates) {
    if (selected.length >= maxInsert) break;
    const candidateSlug = slugify(candidate.item.title);
    if (!candidateSlug || existingSlugs.has(candidateSlug)) continue;

    const isDuplicate = [...existingKeywordSets, ...selectedKeywordSets].some((wordSet) => {
      if (candidate.words.length === 0 || wordSet.size === 0) return false;
      const overlap = candidate.words.filter((w) => wordSet.has(w)).length;
      return overlap / Math.min(candidate.words.length, wordSet.size) >= 0.55;
    });

    if (isDuplicate) continue;

    selected.push(candidate.item);
    selectedKeywordSets.push(new Set(candidate.words));
    existingSlugs.add(candidateSlug);
  }

  // 4. Fetch full article context in parallel, then rewrite with Gemini
  const contexts = await Promise.all(
    selected.map((item) => fetchArticleContext(item.link, item.summary)),
  );

  let insertedCount = 0;
  let aiRewrittenCount = 0;
  let aiError: string | undefined;
  const insertedTitles: string[] = [];

  for (let i = 0; i < selected.length; i++) {
    const item = selected[i];
    const sourceContext = contexts[i];

    let draft: EditorialDraft;
    if (geminiApiKey) {
      const aiResult = await rewriteWithGemini(item, sourceContext, geminiApiKey);
      if (aiResult.draft) {
        aiRewrittenCount += 1;
        draft = aiResult.draft;
      } else {
        aiError = aiResult.error;
        draft = buildFallbackDraft(item, sourceContext);
      }
    } else {
      draft = buildFallbackDraft(item, sourceContext);
    }

    const baseSlug = slugify(draft.title) || slugify(item.title);
    const finalSlug = existingSlugs.has(baseSlug)
      ? `${baseSlug}-${Math.floor(Date.now() / 1000).toString(36)}`
      : baseSlug;
    existingSlugs.add(finalSlug);

    const { error: insertError } = await dbClient.from('articles').insert({
      title: draft.title,
      slug: finalSlug,
      excerpt: draft.excerpt,
      content: draft.content,
      cover_image_url: item.imageUrl,
      category: draft.category,
      tags: draft.tags,
      status: 'draft',
      seo_title: draft.seo_title,
      seo_description: draft.seo_description,
      published_at: null,
      scheduled_at: null,
      author_id: authorId,
    });

    if (!insertError) {
      insertedCount += 1;
      insertedTitles.push(draft.title);
    }
  }

  response.setHeader('Cache-Control', 'no-store');
  response.status(200).json({
    inserted: insertedCount,
    scanned: allItems.length,
    activeSources,
    aiConfigured: Boolean(geminiApiKey),
    aiRewritten: aiRewrittenCount > 0,
    aiError,
    titles: insertedTitles,
  });
}
