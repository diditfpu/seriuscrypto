import React, { useEffect } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Clock3, Mail, ShieldCheck } from 'lucide-react';
import { Footer } from './Footer';
import { AnimatedBackground } from './AnimatedBackground';
import logoImg from '../assets/logo.png';

const SITE_URL = 'https://seriuscrypto.id';

type SeoPageProps = {
  type: 'news' | 'about';
};

const pageContent = {
  news: {
    title: 'News Crypto Indonesia | SeriusCryptoID',
    description: 'Berita dan informasi terbaru seputar crypto, blockchain, aset digital, market, dan geopolitik dari SeriusCryptoID.',
    heading: 'News Crypto Indonesia',
  },
  about: {
    title: 'About SeriusCryptoID | Media Insight Crypto Indonesia',
    description: 'Kenali SeriusCryptoID, media independen yang menyajikan insight crypto, market, geopolitik, dan edukasi aset digital Indonesia.',
    heading: 'Tentang SeriusCryptoID',
  },
} as const;

function updateMetadata(type: SeoPageProps['type']) {
  const content = pageContent[type];
  const path = `/${type}`;

  document.title = content.title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', content.description);
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', content.title);
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', content.description);
  document.querySelector('meta[property="og:url"]')?.setAttribute('content', `${SITE_URL}${path}`);
  document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', content.title);
  document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', content.description);

  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = `${SITE_URL}${path}`;
}

const PageHeader: React.FC = () => (
  <header className="relative z-10 border-b border-amber-400/10">
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
      <a href="/" className="flex items-center gap-2.5 text-white font-bold" aria-label="Kembali ke beranda SeriusCryptoID">
        <img src={logoImg} alt="" className="w-9 h-9 rounded-xl border border-amber-400/40" />
        <span>SeriusCryptoID</span>
      </a>
      <nav aria-label="Navigasi halaman" className="flex items-center gap-4 text-xs sm:text-sm text-slate-300">
        <a href="/news" className="hover:text-amber-300 transition-colors">News</a>
        <a href="/about" className="hover:text-amber-300 transition-colors">About</a>
      </nav>
    </div>
  </header>
);

export const SeoPage: React.FC<SeoPageProps> = ({ type }) => {
  const content = pageContent[type];

  useEffect(() => {
    updateMetadata(type);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [type]);

  const structuredData = type === 'news'
    ? {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: content.title,
        description: content.description,
        url: `${SITE_URL}/news`,
        isPartOf: { '@type': 'WebSite', name: 'SeriusCryptoID', url: SITE_URL },
      }
    : {
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        name: content.title,
        description: content.description,
        url: `${SITE_URL}/about`,
        mainEntity: { '@type': 'Organization', name: 'SeriusCryptoID', url: SITE_URL },
      };

  return (
    <div className="relative isolate min-h-screen bg-[#08090c] text-slate-100">
      <AnimatedBackground />
      <PageHeader />
      <main className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
        <a href="/" className="inline-flex items-center gap-2 text-sm text-amber-300 hover:text-amber-200 transition-colors mb-8">
          <ArrowLeft className="w-4 h-4" /> Kembali ke beranda
        </a>

        {type === 'news' ? (
          <article>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full ios-glass-subtle border border-amber-400/30 text-amber-300 text-xs font-semibold mb-5">
              <Clock3 className="w-3.5 h-3.5" /> Segera hadir
            </div>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white">{content.heading}</h1>
            <p className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-slate-300">
              Kanal berita SeriusCryptoID sedang kami siapkan untuk menghadirkan informasi crypto, blockchain, Web3, market, dan geopolitik yang relevan untuk pembaca Indonesia.
            </p>
            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {['Berita market dan aset digital', 'Update blockchain dan Web3', 'Konteks geopolitik global'].map((item) => (
                <div key={item} className="ios-glass-subtle rounded-2xl p-5 border border-amber-400/15">
                  <BookOpen className="w-5 h-5 text-amber-300 mb-4" />
                  <h2 className="text-sm font-bold text-white">{item}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">Ringkasan dan analisis yang mudah dipahami, dengan sumber yang jelas.</p>
                </div>
              ))}
            </div>
          </article>
        ) : (
          <article>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full ios-glass-subtle border border-amber-400/30 text-amber-300 text-xs font-semibold mb-5">
              <ShieldCheck className="w-3.5 h-3.5" /> Independen & edukatif
            </div>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white">{content.heading}</h1>
            <div className="mt-6 max-w-3xl space-y-5 text-base leading-relaxed text-slate-300">
              <p>SeriusCryptoID adalah platform media independen Indonesia yang mengkaji dinamika aset kripto, likuiditas makro, dan perkembangan geopolitik dunia.</p>
              <p>Kami membantu pembaca memahami konteks di balik pergerakan pasar melalui insight yang informatif, data market realtime, dan edukasi aset digital tanpa bias.</p>
            </div>
            <div className="mt-10 ios-glass rounded-3xl p-6 sm:p-8 border border-amber-400/15">
              <h2 className="text-xl font-bold text-white">Prinsip editorial kami</h2>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2 text-sm text-slate-300">
                <li><strong className="text-amber-300">Kontekstual.</strong> Menghubungkan data market dengan faktor makro dan geopolitik.</li>
                <li><strong className="text-amber-300">Edukatif.</strong> Menyajikan informasi agar pembaca dapat melakukan riset mandiri.</li>
                <li><strong className="text-amber-300">Transparan.</strong> Membedakan fakta, analisis, dan opini dengan jelas.</li>
                <li><strong className="text-amber-300">Bebas kepentingan.</strong> Tidak memberikan rekomendasi investasi personal.</li>
              </ul>
            </div>
            <a href="mailto:hi@seriuscrypto.id" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-amber-300 hover:text-amber-200">
              <Mail className="w-4 h-4" /> Hubungi tim SeriusCryptoID <ArrowRight className="w-4 h-4" />
            </a>
          </article>
        )}
      </main>
      <div className="relative z-10"><Footer /></div>
      <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
    </div>
  );
};
