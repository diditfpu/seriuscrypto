import type { VercelRequest, VercelResponse } from '@vercel/node';
import { withApiHandler } from './_lib/http.js';
import { translateTexts, type TranslateLang } from './_lib/translate.js';

const ALLOWED_LANGS = new Set<TranslateLang>(['id', 'en']);
const MAX_TEXTS = 60;
const MAX_TEXT_CHARS = 8000;
const MAX_TOTAL_CHARS = 28000;
const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT = 40;

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function clientIp(request: VercelRequest) {
  const forwarded = request.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0]?.trim() || 'unknown';
  }
  return request.socket?.remoteAddress || 'unknown';
}

function allowRequest(ip: string) {
  const now = Date.now();
  const current = rateBuckets.get(ip);
  if (!current || now > current.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (current.count >= RATE_LIMIT) return false;
  current.count += 1;
  return true;
}

function asLang(value: unknown, fallback: TranslateLang): TranslateLang | null {
  if (value == null || value === '') return fallback;
  if (typeof value !== 'string') return null;
  const normalized = value.trim().toLowerCase();
  return ALLOWED_LANGS.has(normalized as TranslateLang) ? (normalized as TranslateLang) : null;
}

function collectTexts(request: VercelRequest): string[] | null {
  if (request.method === 'GET') {
    const query = request.query.q ?? request.query.text;
    if (typeof query === 'string') return [query];
    if (Array.isArray(query) && query.every((item) => typeof item === 'string')) {
      return query;
    }
    return null;
  }

  const body = request.body as { q?: unknown; text?: unknown; texts?: unknown } | string | undefined;
  const parsed = typeof body === 'string' ? safeParse(body) : body;
  if (!parsed || typeof parsed !== 'object') return null;

  if (Array.isArray(parsed.texts) && parsed.texts.every((item) => typeof item === 'string')) {
    return parsed.texts;
  }
  if (typeof parsed.text === 'string') return [parsed.text];
  if (typeof parsed.q === 'string') return [parsed.q];
  return null;
}

function safeParse(value: string) {
  try {
    return JSON.parse(value) as { q?: unknown; text?: unknown; texts?: unknown };
  } catch {
    return null;
  }
}

function setCors(response: VercelResponse) {
  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

async function handler(request: VercelRequest, response: VercelResponse) {
  setCors(response);
  response.setHeader('X-Content-Type-Options', 'nosniff');

  if (request.method === 'OPTIONS') {
    response.status(204).end();
    return;
  }

  if (request.method !== 'GET' && request.method !== 'POST') {
    response.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  if (!allowRequest(clientIp(request))) {
    response.status(429).json({ error: 'Too many translation requests.' });
    return;
  }

  const body = typeof request.body === 'string' ? safeParse(request.body) : request.body;
  const source = asLang(
    request.method === 'GET' ? request.query.source : (body as { source?: unknown } | undefined)?.source,
    'id',
  );
  const target = asLang(
    request.method === 'GET' ? request.query.target : (body as { target?: unknown } | undefined)?.target,
    'en',
  );

  if (!source || !target) {
    response.status(400).json({ error: 'Only Indonesian and English are supported.' });
    return;
  }

  const texts = collectTexts(request);
  if (!texts || texts.length === 0) {
    response.status(400).json({ error: 'Provide text or texts to translate.' });
    return;
  }
  if (texts.length > MAX_TEXTS) {
    response.status(400).json({ error: 'Too many texts in one request.' });
    return;
  }

  const totalChars = texts.reduce((sum, text) => sum + text.length, 0);
  if (texts.some((text) => text.length > MAX_TEXT_CHARS) || totalChars > MAX_TOTAL_CHARS) {
    response.status(400).json({ error: 'Translation payload is too large.' });
    return;
  }

  const result = await translateTexts(texts, source, target);
  response.setHeader(
    'Cache-Control',
    result.fallback
      ? 'no-store'
      : 'public, s-maxage=86400, stale-while-revalidate=604800',
  );
  response.status(200).json({
    translations: result.translations,
    source,
    target,
    cached: result.cached,
    fallback: result.fallback,
  });
}

export default withApiHandler(handler);
