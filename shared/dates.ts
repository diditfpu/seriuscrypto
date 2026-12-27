export function toIsoDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

export function clampModifiedDate(
  publishedAt: string | null | undefined,
  updatedAt: string | null | undefined,
): string | null {
  const published = toIsoDate(publishedAt);
  const modified = toIsoDate(updatedAt) || published;
  if (!published) return modified;
  if (!modified) return published;
  return new Date(modified).getTime() < new Date(published).getTime() ? published : modified;
}

export function formatIndonesianDate(value: string | null | undefined): string {
  const iso = toIsoDate(value);
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  });
}

export function isWithinLastHours(value: string | null | undefined, hours: number, now = Date.now()): boolean {
  const iso = toIsoDate(value);
  if (!iso) return false;
  return now - new Date(iso).getTime() <= hours * 60 * 60 * 1000;
}
