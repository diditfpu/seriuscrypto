const GOOGLE_TRANSLATE_URL = 'https://translate.googleapis.com/translate_a/single';
const MYMEMORY_URL = 'https://api.mymemory.translated.net/get';
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_CACHE_ENTRIES = 800;
const MAX_CHUNK_CHARS = 1400;
const PACK_CHAR_LIMIT = 1600;
const REQUEST_TIMEOUT_MS = 12000;
const MARKER_RE = /⟦(\d+)⟧\s?/g;

export type TranslateLang = 'id' | 'en';

type CacheEntry = {
  value: string;
  expiry: number;
};

const memoryCache = new Map<string, CacheEntry>();

function cacheKey(text: string, source: TranslateLang, target: TranslateLang) {
  return `${source}|${target}|${text}`;
}

function readCache(key: string): string | null {
  const entry = memoryCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiry) {
    memoryCache.delete(key);
    return null;
  }
  return entry.value;
}

function writeCache(key: string, value: string) {
  if (memoryCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = memoryCache.keys().next().value;
    if (oldest) memoryCache.delete(oldest);
  }
  memoryCache.set(key, { value, expiry: Date.now() + CACHE_TTL_MS });
}

function shouldRetryIdentity(sourceText: string, translated: string) {
  if (translated.trim() !== sourceText.trim()) return false;
  const words = sourceText.trim().split(/\s+/).filter(Boolean);
  return words.length >= 3 && /[A-Za-z]/.test(sourceText);
}

function cacheTranslation(sourceText: string, translated: string, source: TranslateLang, target: TranslateLang) {
  if (!translated.trim()) return;
  if (shouldRetryIdentity(sourceText, translated)) return;
  writeCache(cacheKey(sourceText, source, target), translated);
}

function withTimeout(ms: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return {
    signal: controller.signal,
    clear: () => clearTimeout(timer),
  };
}

function parseGooglePayload(payload: unknown): string {
  if (!Array.isArray(payload) || !Array.isArray(payload[0])) {
    throw new Error('Unexpected translation payload');
  }

  return payload[0]
    .map((part) => (Array.isArray(part) && typeof part[0] === 'string' ? part[0] : ''))
    .join('')
    .trim();
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function translateWithGoogle(text: string, source: TranslateLang, target: TranslateLang) {
  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const timeout = withTimeout(REQUEST_TIMEOUT_MS);
    try {
      const body = new URLSearchParams({ q: text });
      const url = `${GOOGLE_TRANSLATE_URL}?client=gtx&sl=${source}&tl=${target}&dt=t`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          'User-Agent': 'Mozilla/5.0 SeriusCryptoID-Translate/1.0',
        },
        body,
        signal: timeout.signal,
      });
      if (response.status === 429 || response.status >= 500) {
        throw new Error(`Google translate HTTP ${response.status}`);
      }
      if (!response.ok) {
        throw new Error(`Google translate HTTP ${response.status}`);
      }
      const translated = parseGooglePayload(await response.json());
      if (!translated) throw new Error('Empty Google translation');
      return translated;
    } catch (error) {
      lastError = error;
      if (attempt < 2) await sleep(350 * (attempt + 1));
    } finally {
      timeout.clear();
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Google translation failed');
}

async function translateWithMyMemory(text: string, source: TranslateLang, target: TranslateLang) {
  const timeout = withTimeout(REQUEST_TIMEOUT_MS);
  try {
    const url = `${MYMEMORY_URL}?q=${encodeURIComponent(text)}&langpair=${source}|${target}`;
    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 SeriusCryptoID-Translate/1.0' },
      signal: timeout.signal,
    });
    if (!response.ok) {
      throw new Error(`MyMemory HTTP ${response.status}`);
    }
    const payload = (await response.json()) as {
      responseStatus?: number;
      responseData?: { translatedText?: string };
    };
    const translated = payload.responseData?.translatedText?.trim() || '';
    if (!translated || payload.responseStatus === 429 || /MYMEMORY WARNING/i.test(translated)) {
      throw new Error('MyMemory translation unavailable');
    }
    return translated;
  } finally {
    timeout.clear();
  }
}

async function translateChunk(text: string, source: TranslateLang, target: TranslateLang) {
  try {
    return await translateWithGoogle(text, source, target);
  } catch (googleError) {
    console.warn('Primary translation provider failed', googleError);
    return translateWithMyMemory(text, source, target);
  }
}

function splitLongText(text: string): string[] {
  if (text.length <= MAX_CHUNK_CHARS) return [text];

  const paragraphs = text.split(/(\n{2,})/);
  const chunks: string[] = [];
  let current = '';

  const pushCurrent = () => {
    if (current) {
      chunks.push(current);
      current = '';
    }
  };

  for (const part of paragraphs) {
    if ((current + part).length <= MAX_CHUNK_CHARS) {
      current += part;
      continue;
    }
    pushCurrent();
    if (part.length <= MAX_CHUNK_CHARS) {
      current = part;
      continue;
    }
    const sentences = part.split(/(?<=[.!?])\s+/);
    for (const sentence of sentences) {
      if ((current + (current ? ' ' : '') + sentence).length <= MAX_CHUNK_CHARS) {
        current = current ? `${current} ${sentence}` : sentence;
      } else {
        pushCurrent();
        if (sentence.length <= MAX_CHUNK_CHARS) {
          current = sentence;
        } else {
          for (let i = 0; i < sentence.length; i += MAX_CHUNK_CHARS) {
            chunks.push(sentence.slice(i, i + MAX_CHUNK_CHARS));
          }
        }
      }
    }
  }
  pushCurrent();
  return chunks.filter(Boolean);
}

async function translateLongText(text: string, source: TranslateLang, target: TranslateLang) {
  const chunks = splitLongText(text);
  const translated: string[] = [];
  for (const chunk of chunks) {
    translated.push(await translateChunk(chunk, source, target));
  }
  return translated.join(text.includes('\n\n') ? '' : ' ').replace(/[ \t]+\n/g, '\n').trim();
}

function packTexts(texts: string[]) {
  const packs: Array<{ indexes: number[]; payload: string }> = [];
  let indexes: number[] = [];
  let payload = '';

  texts.forEach((text, index) => {
    const piece = `⟦${index}⟧ ${text}`;
    if (payload && payload.length + piece.length + 1 > PACK_CHAR_LIMIT) {
      packs.push({ indexes, payload });
      indexes = [];
      payload = '';
    }
    indexes.push(index);
    payload = payload ? `${payload}\n${piece}` : piece;
  });

  if (payload) packs.push({ indexes, payload });
  return packs;
}

function unpackTexts(translated: string, expectedIndexes: number[]): Map<number, string> | null {
  const found = new Map<number, string>();
  const matches = [...translated.matchAll(MARKER_RE)];
  if (matches.length === 0) return null;

  for (let i = 0; i < matches.length; i += 1) {
    const match = matches[i];
    const index = Number(match[1]);
    const start = (match.index ?? 0) + match[0].length;
    const end = i + 1 < matches.length ? (matches[i + 1].index ?? translated.length) : translated.length;
    found.set(index, translated.slice(start, end).trim());
  }

  if (expectedIndexes.some((index) => !found.get(index))) return null;
  return found;
}

export async function translateTexts(
  texts: string[],
  source: TranslateLang,
  target: TranslateLang,
): Promise<{ translations: string[]; fallback: boolean; cached: boolean }> {
  if (source === target) {
    return { translations: texts, fallback: false, cached: true };
  }

  const translations = new Array<string>(texts.length);
  const pending: Array<{ index: number; text: string }> = [];
  let cachedCount = 0;

  texts.forEach((text, index) => {
    const trimmed = text.trim();
    if (!trimmed) {
      translations[index] = text;
      return;
    }
    const cached = readCache(cacheKey(trimmed, source, target));
    if (cached) {
      translations[index] = cached;
      cachedCount += 1;
      return;
    }
    pending.push({ index, text: trimmed });
  });

  let fallback = false;

  const translateOne = async (item: { index: number; text: string }) => {
    try {
      const translated = await translateLongText(item.text, source, target);
      translations[item.index] = translated || item.text;
      if (translated) cacheTranslation(item.text, translated, source, target);
      else fallback = true;
    } catch (error) {
      console.warn('Translation failed, using original text', error);
      translations[item.index] = item.text;
      fallback = true;
    }
  };

  const shortItems = pending.filter((item) => item.text.length <= MAX_CHUNK_CHARS);
  const longItems = pending.filter((item) => item.text.length > MAX_CHUNK_CHARS);

  const packs = packTexts(shortItems.map((item) => item.text));
  for (const pack of packs) {
    try {
      const packedTranslation = await translateChunk(pack.payload, source, target);
      const unpacked = unpackTexts(
        packedTranslation,
        pack.indexes,
      );
      if (!unpacked) throw new Error('Packed translation markers were lost');
      for (const localIndex of pack.indexes) {
        const item = shortItems[localIndex];
        let translated = unpacked.get(localIndex) || item.text;
        if (shouldRetryIdentity(item.text, translated)) {
          try {
            translated = await translateLongText(item.text, source, target);
          } catch (error) {
            console.warn('Identity translation retry failed', error);
            translated = item.text;
            fallback = true;
          }
        }
        translations[item.index] = translated || item.text;
        cacheTranslation(item.text, translations[item.index], source, target);
      }
    } catch (error) {
      console.warn('Packed translation failed, retrying individually', error);
      for (const localIndex of pack.indexes) {
        await translateOne(shortItems[localIndex]);
      }
    }
  }

  for (const item of longItems) {
    await translateOne(item);
  }

  return {
    translations: translations.map((value, index) => value || texts[index]),
    fallback,
    cached: pending.length === 0 && cachedCount > 0,
  };
}
