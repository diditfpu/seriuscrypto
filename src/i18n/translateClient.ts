const CACHE_KEY = 'seriuscrypto-translate-cache-v1';
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_CACHE_ENTRIES = 400;
const BATCH_DELAY_MS = 24;

type CacheRecord = Record<string, { value: string; expiry: number }>;

const memoryCache = new Map<string, string>();
const inflight = new Map<string, Promise<string>>();

type QueueItem = {
  text: string;
  resolve: (value: string) => void;
};

let queue: QueueItem[] = [];
let flushTimer: number | null = null;

function hashText(text: string) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}

function cacheId(text: string) {
  return `id-en:${hashText(text)}:${text.length}`;
}

function readLocalCache(): CacheRecord {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as CacheRecord;
  } catch {
    return {};
  }
}

function writeLocalCache(record: CacheRecord) {
  try {
    const entries = Object.entries(record)
      .filter(([, item]) => item.expiry > Date.now())
      .sort((a, b) => b[1].expiry - a[1].expiry)
      .slice(0, MAX_CACHE_ENTRIES);
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // Ignore storage failures.
  }
}

function readCached(text: string): string | null {
  const id = cacheId(text);
  const memory = memoryCache.get(id);
  if (memory) return memory;
  const local = readLocalCache()[id];
  if (local && local.expiry > Date.now()) {
    memoryCache.set(id, local.value);
    return local.value;
  }
  return null;
}

function writeCached(text: string, value: string) {
  const id = cacheId(text);
  memoryCache.set(id, value);
  const record = readLocalCache();
  record[id] = { value, expiry: Date.now() + CACHE_TTL_MS };
  writeLocalCache(record);
}

async function requestTranslations(texts: string[]): Promise<string[]> {
  const chunks: string[][] = [];
  for (let i = 0; i < texts.length; i += 40) {
    chunks.push(texts.slice(i, i + 40));
  }

  const translated: string[] = [];
  for (const chunk of chunks) {
    const response = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texts: chunk, source: 'id', target: 'en' }),
    });
    if (!response.ok) {
      throw new Error(`Translate HTTP ${response.status}`);
    }
    const payload = (await response.json()) as { translations?: unknown; fallback?: unknown };
    if (!Array.isArray(payload.translations) || payload.translations.length !== chunk.length) {
      throw new Error('Invalid translation response');
    }
    let values = payload.translations.map((item, index) =>
      typeof item === 'string' && item.trim() ? item : chunk[index],
    );
    if (payload.fallback) {
      await new Promise((resolve) => window.setTimeout(resolve, 700));
      const retry = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texts: chunk, source: 'id', target: 'en' }),
      });
      if (retry.ok) {
        const retryPayload = (await retry.json()) as { translations?: unknown };
        if (Array.isArray(retryPayload.translations) && retryPayload.translations.length === chunk.length) {
          values = retryPayload.translations.map((item, index) =>
            typeof item === 'string' && item.trim() ? item : chunk[index],
          );
        }
      }
    }
    translated.push(...values);
  }
  return translated;
}

async function flushQueue() {
  const items = queue;
  queue = [];
  flushTimer = null;
  if (items.length === 0) return;

  const unique = [...new Set(items.map((item) => item.text))];
  try {
    const translated = await requestTranslations(unique);
    const mapped = new Map(unique.map((text, index) => [text, translated[index] || text]));
    unique.forEach((text, index) => {
      const value = translated[index] || text;
      if (value !== text) writeCached(text, value);
    });
    items.forEach((item) => item.resolve(mapped.get(item.text) || item.text));
  } catch {
    items.forEach((item) => item.resolve(item.text));
  } finally {
    unique.forEach((text) => inflight.delete(text));
  }
}

function enqueue(text: string) {
  return new Promise<string>((resolve) => {
    queue.push({ text, resolve });
    if (flushTimer == null) {
      flushTimer = window.setTimeout(() => {
        void flushQueue();
      }, BATCH_DELAY_MS);
    }
  });
}

function restoreWhitespace(original: string, translated: string) {
  const leading = original.match(/^\s*/)?.[0] ?? '';
  const trailing = original.match(/\s*$/)?.[0] ?? '';
  return `${leading}${translated.trim()}${trailing}`;
}

export async function translateToEnglish(text: string): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) return text;
  const cached = readCached(trimmed);
  if (cached) return restoreWhitespace(text, cached);
  const pending = inflight.get(trimmed);
  if (pending) return pending.then((value) => restoreWhitespace(text, value));
  const request = enqueue(trimmed);
  inflight.set(trimmed, request);
  return request.then((value) => restoreWhitespace(text, value));
}

export async function translateManyToEnglish(texts: string[]): Promise<string[]> {
  return Promise.all(texts.map((text) => translateToEnglish(text)));
}

export function extractHtmlTextSegments(html: string): string[] {
  if (typeof DOMParser === 'undefined' || !html) return [];
  const document = new DOMParser().parseFromString(`<div id="translate-root">${html}</div>`, 'text/html');
  const root = document.getElementById('translate-root');
  if (!root) return [];
  const segments: string[] = [];
  const visit = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const value = node.textContent || '';
      if (value.trim()) segments.push(value);
      return;
    }
    node.childNodes.forEach(visit);
  };
  visit(root);
  return segments;
}

export function applyHtmlTextSegments(html: string, translations: string[]): string {
  if (typeof DOMParser === 'undefined' || !html) return html;
  const document = new DOMParser().parseFromString(`<div id="translate-root">${html}</div>`, 'text/html');
  const root = document.getElementById('translate-root');
  if (!root) return html;
  let index = 0;
  const visit = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const value = node.textContent || '';
      if (value.trim()) {
        const next = translations[index];
        index += 1;
        if (typeof next === 'string') node.textContent = next;
      }
      return;
    }
    node.childNodes.forEach(visit);
  };
  visit(root);
  return root.innerHTML;
}

export async function translateHtmlToEnglish(html: string): Promise<string> {
  const segments = extractHtmlTextSegments(html);
  if (segments.length === 0) return html;
  const translated = await translateManyToEnglish(segments);
  return applyHtmlTextSegments(html, translated);
}
