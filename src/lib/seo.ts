export interface SEOConfig {
  title: string;
  description: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  ogUrl?: string;
  canonical?: string;
  ldJson?: object;
  robots?: string;
}

function setMetaContent(selector: string, value: string) {
  document.querySelector(selector)?.setAttribute('content', value);
}

export function setSEO(config: SEOConfig): void {
  const { title, description, ogType, ogImage, ogUrl, canonical, ldJson, robots } = config;

  document.title = title;
  setMetaContent('meta[name="description"]', description);

  if (ogType) setMetaContent('meta[property="og:type"]', ogType);
  setMetaContent('meta[property="og:title"]', title);
  setMetaContent('meta[property="og:description"]', description);
  if (ogImage) setMetaContent('meta[property="og:image"]', ogImage);
  if (ogUrl) setMetaContent('meta[property="og:url"]', ogUrl);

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
  }

  const existingLd = document.querySelector<HTMLScriptElement>('script[type="application/ld+json"]#ld-json-dynamic');
  if (ldJson) {
    const ldEl = existingLd ?? document.createElement('script');
    if (!existingLd) {
      ldEl.type = 'application/ld+json';
      ldEl.id = 'ld-json-dynamic';
      document.head.appendChild(ldEl);
    }
    ldEl.textContent = JSON.stringify(ldJson);
  } else if (existingLd) {
    existingLd.remove();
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
