export function parseTagsInput(value: string): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];

  for (const part of value.split(/[,，]/)) {
    const tag = part.trim().replace(/\s+/g, ' ');
    if (!tag) continue;
    const key = tag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    tags.push(tag);
  }

  return tags;
}

export function normalizeTags(tags: unknown): string[] {
  if (!Array.isArray(tags)) {
    return typeof tags === 'string' ? parseTagsInput(tags) : [];
  }

  return parseTagsInput(tags.map((tag) => String(tag ?? '')).join(', '));
}
