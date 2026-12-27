export interface SEOConfig {
  title: string;
  description: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  ogUrl?: string;
  canonical?: string;
  ldJson?: object;
  robots?: string;
  publishedTime?: string | null;
  modifiedTime?: string | null;
}

function setMetaContent(selector: string, value: string) {
  document.querySelector(selector)?.setAttribute('content', value);
}

function upsertMeta(selector: string, attributes: Record<string, string>, value: string) {
  let element = document.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    Object.entries(attributes).forEach(([key, attrValue]) => element?.setAttribute(key, attrValue));
    document.head.appendChild(element);
  }
  element.content = value;
}

function upsertJsonLd(ldJson: object) {
  const scripts = [...document.querySelectorAll<HTMLScriptElement>('script[type="application/ld+json"]')];
  const primary =
    document.querySelector<HTMLScriptElement>('#ld-json-primary') ||
    document.querySelector<HTMLScriptElement>('#ld-json-dynamic') ||
    scripts[0] ||
    document.createElement('script');

  if (!primary.parentNode) {
    primary.type = 'application/ld+json';
    document.head.appendChild(primary);
  }

  primary.id = 'ld-json-primary';
  primary.textContent = JSON.stringify(ldJson);

  scripts.forEach((script) => {
    if (script !== primary) script.remove();
  });
}

export function setSEO(config: SEOConfig): void {
  const {
    title,
    description,
    ogType,
    ogImage,
    ogUrl,
    canonical,
    ldJson,
    robots,
    publishedTime,
    modifiedTime,
  } = config;

  document.title = title;
  setMetaContent('meta[name="description"]', description);

  if (ogType) setMetaContent('meta[property="og:type"]', ogType);
  setMetaContent('meta[property="og:title"]', title);
  setMetaContent('meta[property="og:description"]', description);
  if (ogImage) setMetaContent('meta[property="og:image"]', ogImage);
  if (ogUrl) setMetaContent('meta[property="og:url"]', ogUrl);

  upsertMeta('meta[property="og:image:width"]', { property: 'og:image:width' }, '1280');
  upsertMeta('meta[property="og:image:height"]', { property: 'og:image:height' }, '720');

  if (publishedTime) {
    upsertMeta('meta[property="article:published_time"]', { property: 'article:published_time' }, publishedTime);
  }
  if (modifiedTime) {
    upsertMeta('meta[property="article:modified_time"]', { property: 'article:modified_time' }, modifiedTime);
  }

  setMetaContent('meta[name="twitter:title"]', title);
  setMetaContent('meta[name="twitter:description"]', description);
  if (ogImage) setMetaContent('meta[name="twitter:image"]', ogImage);

  if (robots) {
    let robotsEl = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robotsEl) {
      robotsEl = document.createElement('meta');
      robotsEl.name = 'robots';
      document.head.appendChild(robotsEl);
    }
    robotsEl.content = robots;
  }

  if (canonical) {
    let canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.rel = 'canonical';
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.href = canonical;

    document.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]').forEach((link) => {
      link.href = canonical;
    });
  }

  if (ldJson) {
    upsertJsonLd(ldJson);
  }
}

export function resetSEO(): void {
  setSEO({
    title: 'SeriusCryptoID — Berita Crypto, Market & Geopolitik',
    description:
      'SeriusCryptoID menyajikan insight crypto, data market realtime, analisis geopolitik, dan edukasi aset digital Indonesia.',
    ogType: 'website',
    ogImage: 'https://seriuscrypto.id/logo.jpg',
    ogUrl: 'https://seriuscrypto.id/',
    canonical: 'https://seriuscrypto.id/',
    robots: 'index, follow, max-image-preview:large',
  });
}
