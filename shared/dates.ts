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

const WIB_TIME_ZONE = 'Asia/Jakarta';

function partValue(
  parts: Intl.DateTimeFormatPart[],
  type: Intl.DateTimeFormatPartTypes,
): string {
  return parts.find((part) => part.type === type)?.value || '';
}

function formatWibDateTime(
  value: string | null | undefined,
  month: 'long' | 'short',
  locale: 'id-ID' | 'en-GB' = 'id-ID',
): string {
  const iso = toIsoDate(value);
  if (!iso) return '';

  const parts = new Intl.DateTimeFormat(locale, {
    timeZone: WIB_TIME_ZONE,
    day: 'numeric',
    month,
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(iso));

  const day = partValue(parts, 'day');
  const monthLabel = partValue(parts, 'month');
  const year = partValue(parts, 'year');
  const hourRaw = partValue(parts, 'hour');
  const minuteRaw = partValue(parts, 'minute');
  if (!day || !monthLabel || !year || !hourRaw || !minuteRaw) return '';

  return `${day} ${monthLabel} ${year}, ${hourRaw.padStart(2, '0')}.${minuteRaw.padStart(2, '0')} WIB`;
}

/** Full Indonesian news stamp, e.g. `28 Desember 2026, 17.19 WIB`. */
export function formatIndonesianDateTime(value: string | null | undefined): string {
  return formatWibDateTime(value, 'long');
}

/** Compact card stamp, e.g. `28 Des 2026, 17.19 WIB`. */
export function formatIndonesianDateTimeCompact(value: string | null | undefined): string {
  return formatWibDateTime(value, 'short');
}

/** Locale-aware WIB stamp for the public UI. SSR/SEO keep the Indonesian helpers. */
export function formatDateTime(
  value: string | null | undefined,
  language: 'id' | 'en' = 'id',
): string {
  return formatWibDateTime(value, 'long', language === 'en' ? 'en-GB' : 'id-ID');
}

export function formatDateTimeCompact(
  value: string | null | undefined,
  language: 'id' | 'en' = 'id',
): string {
  return formatWibDateTime(value, 'short', language === 'en' ? 'en-GB' : 'id-ID');
}

export function isWithinLastHours(value: string | null | undefined, hours: number, now = Date.now()): boolean {
  const iso = toIsoDate(value);
  if (!iso) return false;
  return now - new Date(iso).getTime() <= hours * 60 * 60 * 1000;
}
