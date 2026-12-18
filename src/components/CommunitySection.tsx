import { ArrowUpRight, CheckCircle2, Users, Zap } from 'lucide-react';

const CHANNELS = [
  {
    id: 'instagram',
    name: 'Instagram',
    handle: '@seriuscryptoid',
    format: 'Infografik Harian',
    url: 'https://www.instagram.com/seriuscryptoid/',
    description: 'Visual breakdown makro ekonomi & geopolitik cepat dipahami.',
    iconBg: 'bg-pink-500/15 border-pink-400/35 text-pink-400',
    tagClass: 'bg-pink-500/10 text-pink-300 border-pink-400/20',
    glowColor: 'rgba(236, 72, 153, 0.14)',
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
      </svg>
    ),
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    handle: '@seriuscryptoid',
    format: 'Video Ringkas',
    url: 'https://www.tiktok.com/@seriuscryptoid',
    description: 'Rekap narasi crypto, edukasi cepat & isu global terkini.',
    iconBg: 'bg-cyan-500/15 border-cyan-400/35 text-cyan-300',
    tagClass: 'bg-cyan-500/10 text-cyan-300 border-cyan-400/20',
    glowColor: 'rgba(34, 211, 238, 0.14)',
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 1 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.82 4.47 6.27 6.27 0 0 0 1.86-4.47V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76c-.29-.02-.58-.04-.87-.07z" />
      </svg>
    ),
  },
  {
    id: 'threads',
    name: 'Threads',
    handle: '@seriuscryptoid',
    format: 'Thread Riset',
    url: 'https://www.threads.com/@seriuscryptoid',
    description: 'Opini tajam, analisis mendalam & diskusi pasar real-time.',
    iconBg: 'bg-white/10 border-white/25 text-white',
    tagClass: 'bg-white/[0.08] text-slate-200 border-white/15',
    glowColor: 'rgba(255, 255, 255, 0.08)',
    icon: (
      <span className="text-xl font-bold leading-none" aria-hidden="true">
        @
      </span>
    ),
  },
  {
    id: 'facebook',
    name: 'Facebook',
    handle: 'seriuscryptoid',
    format: 'Komunitas & Artikel',
    url: 'https://www.facebook.com/seriuscryptoid/',
    description: 'Rilis artikel panjang, agenda makro & forum diskusi pembaca.',
    iconBg: 'bg-blue-500/15 border-blue-400/35 text-blue-400',
    tagClass: 'bg-blue-500/10 text-blue-300 border-blue-400/20',
    glowColor: 'rgba(59, 130, 246, 0.14)',
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
] as const;

export function CommunitySection() {
  return (
    <section id="socials" className="scroll-mt-20 space-y-6">
      <div className="border-b border-white/[0.07] pb-3.5">
        <p className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-widest text-amber-400">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          Ekosistem &amp; Komunitas
        </p>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-white">
          Terhubung dengan{' '}
          <span className="bg-gradient-to-r from-amber-300 to-yellow-500 bg-clip-text text-transparent">
            @seriuscryptoid
          </span>
        </h2>
      </div>

      {/* Bento Grid: Featured Community Card + 2x2 Social Hub */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left Featured Bento Card: WhatsApp Community */}
        <div className="editorial-card-gold relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 sm:p-7 lg:col-span-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(251,191,36,0.2) 0%, transparent 70%)',
            }}
          />

          <div className="relative">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-[11px] font-mono font-bold text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              KOMUNITAS AKTIF
            </span>

            <h3 className="mt-4 text-2xl font-extrabold leading-snug tracking-tight text-white">
              Diskusi Pasar &amp; Geopolitik Tanpa Noise
            </h3>

            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              Bergabung dengan ribuan pembaca untuk bertukar sudut pandang seputar likuiditas makro, pergerakan Bitcoin, dan berita global harian.
            </p>

            <ul className="mt-5 space-y-2 text-xs text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-400" />
                <span>Update ringkasan berita &amp; agenda makro harian</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-400" />
                <span>10JT+ total engagement lintas kanal media</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-400" />
                <span>100% independen, edukatif &amp; gratis bergabung</span>
              </li>
            </ul>
          </div>

          <div className="relative mt-6 pt-5 border-t border-white/[0.08]">
            <a
              href="https://chat.whatsapp.com/Fp0mzzLWbY33ktQcqKmiRh"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 px-5 py-3 text-sm font-bold text-slate-950 shadow-[0_8px_24px_-6px_rgba(245,158,11,0.55)] transition-transform hover:scale-[1.01] active:scale-[0.99]"
            >
              <Zap className="h-4 w-4" />
              <span>Gabung Grup WhatsApp</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
              <Users className="h-3.5 w-3.5 text-amber-400/80" />
              <span>Terbuka untuk pemula hingga pengamat pasar</span>
            </p>
          </div>
        </div>

        {/* Right 2x2 Bento Social Tiles */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
          {CHANNELS.map((channel) => (
            <a
              key={channel.id}
              href={channel.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group editorial-card editorial-card-hover relative flex flex-col justify-between overflow-hidden rounded-2xl p-5"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full"
                style={{
                  background: `radial-gradient(circle, ${channel.glowColor} 0%, transparent 70%)`,
                }}
              />

              <div className="relative">
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border ${channel.iconBg}`}
                  >
                    {channel.icon}
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${channel.tagClass}`}
                  >
                    {channel.format}
                  </span>
                </div>

                <h3 className="mt-4 text-base font-extrabold text-white">{channel.name}</h3>
                <p className="mt-0.5 font-mono text-xs text-amber-300">{channel.handle}</p>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  {channel.description}
                </p>
              </div>

              <div className="relative mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 text-xs font-semibold text-slate-300 group-hover:text-amber-300">
                <span>Ikuti kanal</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
