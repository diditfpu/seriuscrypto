export const SITE_URL = 'https://seriuscrypto.id';
export const SITE_NAME = 'SeriusCryptoID';
export const SITE_LANGUAGE = 'id';
export const SITE_LOCALE = 'id_ID';
export const CONTACT_EMAIL = 'hi@seriuscrypto.id';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/logo.jpg`;
export const OG_IMAGE_WIDTH = 1280;
export const OG_IMAGE_HEIGHT = 720;

export const SOCIAL_PROFILES = [
  'https://www.instagram.com/seriuscryptoid/',
  'https://www.tiktok.com/@seriuscryptoid',
  'https://www.threads.com/@seriuscryptoid',
  'https://www.facebook.com/seriuscryptoid/',
] as const;

export const DEFAULT_AUTHOR = {
  name: 'Sotoshi Nakamoto',
  path: '/about#redaksi',
  url: `${SITE_URL}/about#redaksi`,
  jobTitle: 'Penanggung Jawab & Pemimpin Redaksi',
} as const;

export const EDITORIAL_TEAM = [
  {
    role: 'Penanggung Jawab & Pemimpin Redaksi',
    name: 'Sotoshi Nakamoto',
    bio: 'Mengelola SeriusCryptoID secara independen, termasuk kebijakan penerbitan, standar liputan, dan keputusan publikasi.',
  },
] as const;

export const PUBLISHER = {
  legalName: 'SeriusCryptoID',
  brandName: SITE_NAME,
  url: SITE_URL,
  email: CONTACT_EMAIL,
  areaServed: 'Indonesia',
  foundingNote: 'Media independen berbahasa Indonesia.',
} as const;

export const PAGE_SEO = {
  home: {
    path: '/',
    title: 'SeriusCryptoID — Berita Crypto, Market & Geopolitik',
    description:
      'SeriusCryptoID menyajikan insight crypto, data market realtime, analisis geopolitik, dan edukasi aset digital Indonesia.',
    h1: 'Berita Crypto, Analisis Market & Geopolitik Global',
  },
  news: {
    path: '/news',
    title: 'Berita Crypto & Geopolitik Terbaru | SeriusCryptoID',
    description:
      'Baca berita crypto Indonesia, analisis Bitcoin, likuiditas makro, dan perkembangan geopolitik terbaru dari newsroom SeriusCryptoID.',
    h1: 'Berita Crypto & Geopolitik Indonesia',
  },
  about: {
    path: '/about',
    title: 'Tentang & Tim Redaksi | SeriusCryptoID',
    description:
      'Profil SeriusCryptoID, misi editorial, struktur tim redaksi, dan informasi penerbit media independen crypto Indonesia.',
    h1: 'Tentang SeriusCryptoID & Tim Redaksi',
  },
  contact: {
    path: '/contact',
    title: 'Kontak Redaksi & Kolaborasi | SeriusCryptoID',
    description:
      'Hubungi tim redaksi SeriusCryptoID melalui email resmi hi@seriuscrypto.id untuk press release, kolaborasi media, koreksi, atau pertanyaan umum.',
    h1: 'Kontak Redaksi & Kolaborasi',
  },
  privacy: {
    path: '/privacy',
    title: 'Kebijakan Privasi | SeriusCryptoID',
    description:
      'Kebijakan privasi SeriusCryptoID: data yang dikumpulkan, cookie, analitik, hak pembaca, dan kontak pengelola data.',
    h1: 'Kebijakan Privasi',
  },
  pedoman: {
    path: '/pedoman-media-siber',
    title: 'Pedoman Media Siber & Kebijakan Editorial | SeriusCryptoID',
    description:
      'Pedoman media siber, standar editorial, verifikasi, koreksi, dan hak jawab yang diterapkan redaksi SeriusCryptoID.',
    h1: 'Pedoman Media Siber & Kebijakan Editorial',
  },
} as const;

export const PUBLIC_PATHS = [
  '/',
  '/news',
  '/about',
  '/contact',
  '/privacy',
  '/pedoman-media-siber',
  '/admin',
] as const;
