import {
  DEFAULT_OG_IMAGE,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_WIDTH,
  PAGE_SEO,
  SITE_LOCALE,
  SITE_NAME,
  SITE_URL,
  SOCIAL_PROFILES,
} from '../../shared/site.js';
import { formatIndonesianDateTimeCompact, toIsoDate } from '../../shared/dates.js';
import { escapeHtml, escapeJson } from './http.js';

const NAV_LINKS = [
  { href: '/', label: 'Beranda' },
  { href: '/news', label: 'Berita' },
  { href: '/about', label: 'Tentang' },
  { href: '/contact', label: 'Kontak' },
] as const;

const FOOTER_LINKS = [
  { href: '/', label: 'Beranda' },
  { href: '/news', label: 'Berita Terbaru' },
  { href: '/about', label: 'Tentang & Tim Redaksi' },
  { href: '/pedoman-media-siber', label: 'Pedoman Media Siber' },
  { href: '/privacy', label: 'Kebijakan Privasi' },
  { href: '/contact', label: 'Kontak' },
] as const;

export function organizationSchema() {
  return {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: {
      '@type': 'ImageObject',
      url: DEFAULT_OG_IMAGE,
      width: 1024,
      height: 1024,
    },
    email: 'hi@seriuscrypto.id',
    sameAs: [...SOCIAL_PROFILES],
  };
}

export function websiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: `${SITE_URL}/`,
    name: SITE_NAME,
    publisher: { '@id': `${SITE_URL}/#organization` },
    inLanguage: 'id-ID',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/news?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function renderNavHtml() {
  const links = NAV_LINKS.map(
    (link) =>
      `<a href="${link.href}" style="color:#e2e8f0;text-decoration:none;margin-right:14px;font-size:13px;font-weight:600;">${escapeHtml(link.label)}</a>`,
  ).join('');

  return `<header style="border-bottom:1px solid rgba(251,191,36,0.14);background:rgba(10,12,18,0.95);">
    <div style="max-width:72rem;margin:0 auto;padding:14px 16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
      <a href="/" style="color:#fff;text-decoration:none;font-weight:800;font-size:16px;">Serius<span style="color:#fbbf24;">Crypto</span>ID</a>
      <nav aria-label="Navigasi utama">${links}</nav>
    </div>
  </header>`;
}

export function renderFooterHtml() {
  const links = FOOTER_LINKS.map(
    (link) =>
      `<li style="margin:0 0 8px;"><a href="${link.href}" style="color:#cbd5e1;text-decoration:none;">${escapeHtml(link.label)}</a></li>`,
  ).join('');

  return `<footer style="margin-top:48px;border-top:1px solid rgba(255,255,255,0.08);background:#0a0c10;color:#94a3b8;">
    <div style="max-width:72rem;margin:0 auto;padding:32px 16px;">
      <p style="margin:0 0 12px;color:#fff;font-weight:700;"><a href="/" style="color:#fff;text-decoration:none;">SeriusCryptoID</a></p>
      <p style="margin:0 0 16px;max-width:40rem;font-size:13px;line-height:1.6;">Media independen yang menyajikan berita crypto, analisis makro ekonomi, dinamika geopolitik global, dan edukasi aset digital untuk pembaca Indonesia.</p>
      <nav aria-label="Tautan redaksi"><ul style="list-style:none;padding:0;margin:0 0 16px;">${links}</ul></nav>
      <p style="margin:0;font-size:12px;">© ${new Date().getFullYear()} SeriusCryptoID. Kontak: <a href="mailto:hi@seriuscrypto.id" style="color:#fbbf24;">hi@seriuscrypto.id</a></p>
    </div>
  </footer>`;
}

type DocumentOptions = {
  title: string;
  description: string;
  canonical: string;
  body: string;
  ogType?: 'website' | 'article';
  image?: string;
  robots?: string;
  jsonLd?: unknown;
  extraHead?: string;
};

export function renderDocument(options: DocumentOptions) {
  const image = options.image || DEFAULT_OG_IMAGE;
  const robots = options.robots || 'index, follow, max-image-preview:large';
  const ogType = options.ogType || 'website';
  const jsonLd = options.jsonLd
    ? `<script type="application/ld+json" id="ld-json-primary">${escapeJson(options.jsonLd)}</script>`
    : '';

  return `<!doctype html>
<html lang="id" class="dark">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(options.title)}</title>
    <meta name="description" content="${escapeHtml(options.description)}">
    <meta name="robots" content="${escapeHtml(robots)}">
    <meta name="author" content="${SITE_NAME}">
    <link rel="icon" href="/favicon.svg" type="image/svg+xml">
    <link rel="canonical" href="${escapeHtml(options.canonical)}">
    <link rel="alternate" hreflang="id" href="${escapeHtml(options.canonical)}">
    <link rel="alternate" hreflang="x-default" href="${escapeHtml(options.canonical)}">
    <link rel="alternate" type="application/rss+xml" title="${SITE_NAME} RSS" href="${SITE_URL}/rss.xml">
    <meta property="og:type" content="${ogType}">
    <meta property="og:site_name" content="${SITE_NAME}">
    <meta property="og:locale" content="${SITE_LOCALE}">
    <meta property="og:title" content="${escapeHtml(options.title)}">
    <meta property="og:description" content="${escapeHtml(options.description)}">
    <meta property="og:url" content="${escapeHtml(options.canonical)}">
    <meta property="og:image" content="${escapeHtml(image)}">
    <meta property="og:image:width" content="${OG_IMAGE_WIDTH}">
    <meta property="og:image:height" content="${OG_IMAGE_HEIGHT}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escapeHtml(options.title)}">
    <meta name="twitter:description" content="${escapeHtml(options.description)}">
    <meta name="twitter:image" content="${escapeHtml(image)}">
    <link rel="stylesheet" href="/assets/app.css">
    ${options.extraHead || ''}
    ${jsonLd}
  </head>
  <body style="margin:0;background:#08090c;color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <div id="root">
      ${renderNavHtml()}
      <main style="max-width:72rem;margin:0 auto;padding:32px 16px;">
        ${options.body}
      </main>
      ${renderFooterHtml()}
    </div>
    <script type="module" src="/assets/app.js"></script>
  </body>
</html>`;
}

export function renderArticleCards(
  articles: Array<{ title: string; slug: string; excerpt: string; category: string; published_at: string | null }>,
) {
  if (articles.length === 0) {
    return '<p>Belum ada berita yang dipublikasikan.</p>';
  }

  return `<ul style="list-style:none;padding:0;margin:0;display:grid;gap:16px;">
    ${articles
      .map((article) => {
        const href = `/news/${encodeURIComponent(article.slug)}`;
        const publishedIso = toIsoDate(article.published_at);
        const publishedLabel = formatIndonesianDateTimeCompact(article.published_at);
        const publishedHtml = publishedIso && publishedLabel
          ? `<p style="margin:8px 0 0;font-size:12px;color:#94a3b8;"><time datetime="${escapeHtml(publishedIso)}">${escapeHtml(publishedLabel)}</time></p>`
          : '';
        return `<li style="border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:16px;background:#101218;">
          <p style="margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#fbbf24;">${escapeHtml(article.category || 'Berita')}</p>
          <h2 style="margin:0 0 8px;font-size:1.15rem;line-height:1.35;"><a href="${href}" style="color:#fff;text-decoration:none;">${escapeHtml(article.title)}</a></h2>
          ${article.excerpt ? `<p style="margin:0;color:#94a3b8;line-height:1.6;">${escapeHtml(article.excerpt)}</p>` : ''}
          ${publishedHtml}
        </li>`;
      })
      .join('')}
  </ul>`;
}

export function homeJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [organizationSchema(), websiteSchema()],
  };
}

export function pageJsonLd(path: string, title: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organizationSchema(),
      websiteSchema(),
      {
        '@type': 'WebPage',
        name: title,
        description,
        url: `${SITE_URL}${path === '/' ? '/' : path}`,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        inLanguage: 'id-ID',
      },
    ],
  };
}

export { PAGE_SEO };
