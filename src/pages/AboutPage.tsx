import { useEffect } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Globe2,
  Mail,
  Newspaper,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { EditorialLayout } from '../layouts/EditorialLayout';
import { useMarketData } from '../hooks/useMarketData';
import { resetSEO, setSEO } from '../lib/seo';
import logoImg from '../assets/logo.jpg';
import { CONTACT_EMAIL, EDITORIAL_TEAM, PAGE_SEO, PUBLISHER } from '../../shared/site';

const SITE_URL = 'https://seriuscrypto.id';

const STATS = [
  { value: '24/7', label: 'Pemantauan Pasar', sub: 'Data global realtime' },
  { value: '4', label: 'Kanal Media Sosial', sub: 'IG, TikTok, Threads, FB' },
  { value: '10JT+', label: 'Total Engagement', sub: 'Pembaca & komunitas' },
  { value: '100%', label: 'Independen', sub: 'Fokus literasi & DYOR' },
] as const;

const PILLARS = [
  {
    icon: BarChart3,
    iconBg: 'bg-amber-400/15 border-amber-400/30 text-amber-300',
    title: 'Data Pasar & On-Chain',
    description:
      'Analisis berbasis data likuiditas, pergerakan Bitcoin, aset digital utama, serta metrik pasar tanpa sensasionalisme.',
  },
  {
    icon: Globe2,
    iconBg: 'bg-cyan-400/15 border-cyan-400/30 text-cyan-300',
    title: 'Makro & Geopolitik',
    description:
      'Membedah dampak suku bunga bank sentral, kebijakan fiskal, dan dinamika geopolitik global terhadap arus modal crypto.',
  },
  {
    icon: ShieldCheck,
    iconBg: 'bg-emerald-400/15 border-emerald-400/30 text-emerald-300',
    title: 'Independen & Edukatif',
    description:
      'Fokus pada literasi jangka panjang dan manajemen risiko. Bukan sinyal beli/jual atau nasihat keuangan (DYOR).',
  },
  {
    icon: Target,
    iconBg: 'bg-purple-400/15 border-purple-400/30 text-purple-300',
    title: 'Ringkas & Bebas Noise',
    description:
      'Menyaring ribuan berita harian menjadi ringkasan terstruktur yang cepat dibaca di perangkat mobile maupun desktop.',
  },
] as const;

const PRINCIPLES = [
  {
    code: '01',
    title: 'Berbasis Data & Konteks Makro',
    text: 'Setiap liputan menghubungkan pergerakan harga kripto dengan arus likuiditas dan kebijakan ekonomi global.',
  },
  {
    code: '02',
    title: 'Jernih & Tanpa Sensasi',
    text: 'Menghindari clickbait berlebihan dan FOMO; fokus pada informasi yang relevan bagi pengambilan keputusan mandiri.',
  },
  {
    code: '03',
    title: 'Komitmen Edukasi Jangka Panjang',
    text: 'Membangun ekosistem pembaca Indonesia yang kritis, sadar risiko, dan selalu mengedepankan riset mandiri (DYOR).',
  },
] as const;

export function AboutPage() {
  const { prices, btcData, isLive } = useMarketData();

  useEffect(() => {
    setSEO({
      title: PAGE_SEO.about.title,
      description: PAGE_SEO.about.description,
      ogType: 'website',
      ogUrl: `${SITE_URL}/about`,
      canonical: `${SITE_URL}/about`,
    });
    return () => resetSEO();
  }, []);

  return (
    <EditorialLayout prices={prices} btcData={btcData} isLive={isLive}>
      <div className="mx-auto max-w-5xl space-y-10">
        {/* Hero Masthead Card */}
        <section className="editorial-card-gold relative overflow-hidden rounded-3xl p-6 sm:p-9 lg:p-10">
          <div aria-hidden="true" className="hero-shimmer" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-400/10 px-3.5 py-1 text-[11px] font-mono font-bold uppercase tracking-wider text-amber-300">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                Profil Media Independen
              </span>

              <h1 className="mt-4 text-3xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-4xl lg:text-[2.65rem]">
                Tentang SeriusCryptoID &amp; Tim Redaksi
              </h1>
              <p className="mt-3 text-lg font-semibold text-slate-200 sm:text-xl">
                Menyaring Kebisingan Pasar, Menghadirkan{' '}
                <span className="bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
                  Perspektif Global
                </span>
              </p>

              <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                <strong className="text-amber-300">SeriusCryptoID</strong> adalah platform media dan edukasi independen Indonesia yang membedah keterkaitan antara aset kripto, kebijakan makro ekonomi, dan dinamika geopolitik dunia secara jernih.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="/news"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-[0_8px_20px_-6px_rgba(245,158,11,0.5)] transition-transform hover:scale-[1.02] sm:text-sm"
                >
                  <Newspaper className="h-4 w-4" />
                  <span>Baca Berita Terbaru</span>
                </a>
                <a
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-400/30 bg-white/[0.04] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:border-amber-400/50 hover:text-amber-300 sm:text-sm"
                >
                  <Mail className="h-4 w-4 text-amber-400" />
                  <span>Hubungi Redaksi</span>
                </a>
              </div>
            </div>

            {/* Brand Emblem Showcase */}
            <div className="hidden shrink-0 lg:flex lg:flex-col lg:items-center">
              <div className="relative rounded-3xl border border-amber-400/35 bg-black/50 p-3 shadow-[0_20px_50px_-15px_rgba(245,158,11,0.25)]">
                <img
                  src={logoImg}
                  alt="Logo SeriusCryptoID"
                  width={128}
                  height={128}
                  className="h-32 w-32 rounded-2xl object-cover"
                />
                <span className="absolute -bottom-2.5 -right-2.5 inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-[#0d1017] px-2.5 py-1 text-[10px] font-mono font-bold text-amber-300">
                  <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
                  OFFICIAL
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Strip */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {STATS.map((stat) => (
            <div key={stat.label} className="editorial-card rounded-2xl p-4 sm:p-5">
              <div className="font-mono text-2xl font-extrabold text-amber-400 sm:text-3xl">
                {stat.value}
              </div>
              <div className="mt-1.5 text-xs font-bold text-white sm:text-sm">{stat.label}</div>
              <div className="mt-0.5 text-[11px] text-slate-400">{stat.sub}</div>
            </div>
          ))}
        </section>

        {/* Editorial Story & Principles */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="editorial-card rounded-2xl p-6 sm:p-7 lg:col-span-5">
            <p className="text-xs font-mono font-bold uppercase tracking-widest text-amber-400">
              Latar Belakang
            </p>
            <h2 className="mt-2 text-xl font-extrabold text-white sm:text-2xl">
              Mengapa SeriusCryptoID Hadir?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Pasar aset digital bergerak 24 jam penuh dan sering kali dibanjiri informasi spekulatif. Pergerakan besar Bitcoin dan altcoin tidak pernah berdiri sendiri—ia sangat dipengaruhi oleh likuiditas dolar AS, keputusan bank sentral, hingga pergeseran geopolitik global.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Kami hadir untuk merangkum keterkaitan tersebut dalam bahasa Indonesia yang tajam, ringkas, dan mudah dicerna oleh investor maupun pengamat pasar.
            </p>
          </div>

          <div className="editorial-card rounded-2xl p-6 sm:p-7 lg:col-span-7">
            <p className="text-xs font-mono font-bold uppercase tracking-widest text-amber-400">
              Standar Redaksi
            </p>
            <h2 className="mt-2 text-xl font-extrabold text-white sm:text-2xl">
              Prinsip Editorial Kami
            </h2>
            <div className="mt-5 space-y-4">
              {PRINCIPLES.map((item) => (
                <div
                  key={item.code}
                  className="flex gap-3.5 rounded-xl border border-white/[0.06] bg-black/30 p-4"
                >
                  <span className="font-mono text-sm font-extrabold text-amber-400">
                    {item.code}
                  </span>
                  <div>
                    <h3 className="flex items-center gap-1.5 text-sm font-bold text-white">
                      {item.title}
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4 Editorial Pillars */}
        <section className="space-y-4">
          <div className="border-b border-white/[0.07] pb-3.5">
            <p className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-widest text-amber-400">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              Cakupan Liputan
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-white">
              4 Pilar Utama Redaksi
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="editorial-card editorial-card-hover rounded-2xl p-5 sm:p-6"
                >
                  <div
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${pillar.iconBg}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-white">{pillar.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400 sm:text-sm">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section id="redaksi" className="editorial-card scroll-mt-24 rounded-2xl p-6 sm:p-7">
          <p className="text-xs font-mono font-bold uppercase tracking-widest text-amber-400">
            Penerbit &amp; Redaksi
          </p>
          <h2 className="mt-2 text-xl font-extrabold text-white sm:text-2xl">
            Informasi Penerbit dan Tim Redaksi
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-3 text-sm text-slate-300 sm:grid-cols-2">
            <p>
              <span className="block text-xs uppercase tracking-wider text-slate-500">Nama media</span>
              {PUBLISHER.legalName}
            </p>
            <p>
              <span className="block text-xs uppercase tracking-wider text-slate-500">Situs resmi</span>
              <a href={PUBLISHER.url} className="text-amber-300 hover:underline">
                {PUBLISHER.url}
              </a>
            </p>
            <p>
              <span className="block text-xs uppercase tracking-wider text-slate-500">Email redaksi</span>
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-amber-300 hover:underline">
                {CONTACT_EMAIL}
              </a>
            </p>
            <p>
              <span className="block text-xs uppercase tracking-wider text-slate-500">Wilayah liputan</span>
              {PUBLISHER.areaServed}
            </p>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Misi editorial SeriusCryptoID adalah menyajikan berita crypto dan geopolitik yang akurat, berkonteks, dan
            edukatif. Nama penanggung jawab dapat diperbarui pada daftar berikut.
          </p>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {EDITORIAL_TEAM.map((member) => (
              <div key={member.role} className="rounded-xl border border-white/[0.06] bg-black/30 p-4">
                <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-400">{member.role}</p>
                <p className="mt-1 text-sm font-bold text-white">{member.name}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{member.bio}</p>
              </div>
            ))}
          </div>
          <p className="mt-5 text-xs text-slate-400">
            Baca{' '}
            <a href="/pedoman-media-siber" className="text-amber-300 hover:underline">
              Pedoman Media Siber
            </a>{' '}
            dan{' '}
            <a href="/privacy" className="text-amber-300 hover:underline">
              Kebijakan Privasi
            </a>
            .
          </p>
        </section>

        {/* Dual CTA Box */}
        <section className="editorial-card-gold flex flex-col items-start justify-between gap-5 rounded-2xl p-6 sm:flex-row sm:items-center sm:p-7">
          <div>
            <p className="text-xs font-mono font-bold uppercase tracking-widest text-amber-400">
              Kolaborasi &amp; Komunitas
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-white">
              Mari Terhubung dengan Tim SeriusCryptoID
            </h2>
            <p className="mt-1 text-xs text-slate-300 sm:text-sm">
              Kirim press release, ajukan kerja sama media, atau bergabung dalam diskusi harian komunitas.
            </p>
          </div>
          <div className="flex w-full flex-wrap gap-2.5 sm:w-auto sm:shrink-0">
            <a
              href="https://chat.whatsapp.com/Fp0mzzLWbY33ktQcqKmiRh"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-amber-400/35 bg-black/40 px-4 py-2.5 text-xs font-bold text-amber-300 transition-colors hover:bg-amber-400/15 sm:flex-initial"
            >
              <Zap className="h-4 w-4" />
              <span>Grup WhatsApp</span>
            </a>
            <a
              href="/contact"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition-transform hover:scale-[1.02] sm:flex-initial"
            >
              <span>Halaman Kontak</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </section>
      </div>
    </EditorialLayout>
  );
}
