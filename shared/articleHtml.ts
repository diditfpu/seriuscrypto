const HEADING_MAX_LENGTH = 120;
const HEADING_MAX_WORDS = 18;

export function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&apos;/gi, "'");
}

export function stripHtml(value: string): string {
  return decodeHtmlEntities(
    value
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|h[1-6]|li|tr)>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/\r/g, ''),
  )
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function isHeadingText(value: string): boolean {
  const text = value.replace(/\s+/g, ' ').trim();
  if (text.length < 8 || text.length > HEADING_MAX_LENGTH) return false;
  const words = text.split(' ').filter(Boolean);
  if (words.length < 2 || words.length > HEADING_MAX_WORDS) return false;
  if (/[.!;:]$/.test(text)) return false;
  if ((text.match(/[.!?]/g) || []).length > 1) return false;
  return true;
}

function isBoldOnly(innerHtml: string): boolean {
  const trimmed = innerHtml.trim();
  return /^<(b|strong)(\s[^>]*)?>[\s\S]*<\/\1>$/i.test(trimmed);
}

type ArticleBlock =
  | { kind: 'h2' | 'h3' | 'p'; text: string }
  | { kind: 'ul' | 'ol'; items: string[] };

function pushTextBlocks(blocks: ArticleBlock[], text: string) {
  for (const line of text.split(/\n+/)) {
    const clean = line.replace(/\s+/g, ' ').trim();
    if (!clean) continue;
    blocks.push({ kind: isHeadingText(clean) ? 'h2' : 'p', text: clean });
  }
}

export function parseArticleBlocks(content: string): ArticleBlock[] {
  const blocks: ArticleBlock[] = [];
  if (!content.trim()) return blocks;

  let remaining = content
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '');

  const tokenPattern =
    /<h2\b[^>]*>([\s\S]*?)<\/h2>|<h3\b[^>]*>([\s\S]*?)<\/h3>|<ul\b[^>]*>([\s\S]*?)<\/ul>|<ol\b[^>]*>([\s\S]*?)<\/ol>|<(p|div)\b[^>]*>([\s\S]*?)<\/\5>/gi;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenPattern.exec(remaining))) {
    pushTextBlocks(blocks, stripHtml(remaining.slice(lastIndex, match.index)));

    if (match[1] != null) {
      const text = stripHtml(match[1]).replace(/\s+/g, ' ').trim();
      if (text) blocks.push({ kind: 'h2', text });
    } else if (match[2] != null) {
      const text = stripHtml(match[2]).replace(/\s+/g, ' ').trim();
      if (text) blocks.push({ kind: 'h3', text });
    } else if (match[3] != null || match[4] != null) {
      const listHtml = match[3] ?? match[4] ?? '';
      const items = [...listHtml.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)]
        .map((item) => stripHtml(item[1]).replace(/\s+/g, ' ').trim())
        .filter(Boolean);
      if (items.length > 0) {
        blocks.push({ kind: match[3] != null ? 'ul' : 'ol', items });
      }
    } else {
      const inner = match[6] ?? '';
      const text = stripHtml(inner).replace(/\s+/g, ' ').trim();
      if (text) {
        blocks.push({
          kind: isBoldOnly(inner) || isHeadingText(text) ? 'h2' : 'p',
          text,
        });
      }
    }

    lastIndex = match.index + match[0].length;
  }

  pushTextBlocks(blocks, stripHtml(remaining.slice(lastIndex)));
  return blocks;
}

export function renderArticleBodyHtml(
  content: string,
  escapeHtml: (value: string) => string,
): string {
  return parseArticleBlocks(content)
    .map((block) => {
      if (block.kind === 'h2') {
        return `<h2 style="margin:28px 0 12px;font-size:1.35rem;line-height:1.3;color:#fff;">${escapeHtml(block.text)}</h2>`;
      }
      if (block.kind === 'h3') {
        return `<h3 style="margin:22px 0 10px;font-size:1.15rem;line-height:1.3;color:#fff;">${escapeHtml(block.text)}</h3>`;
      }
      if (block.kind === 'ul' || block.kind === 'ol') {
        const items = block.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
        return `<${block.kind} style="margin:0 0 16px 1.25rem;line-height:1.75;color:#cbd5e1;">${items}</${block.kind}>`;
      }
      if (block.kind === 'p') {
        return `<p style="margin:0 0 16px;line-height:1.75;color:#cbd5e1;">${escapeHtml(block.text)}</p>`;
      }
      return '';
    })
    .join('');
}
