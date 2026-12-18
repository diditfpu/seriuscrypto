import { ArrowUpRight, Zap } from 'lucide-react';

const CHANNELS = [
  {
    id: 'instagram',
    name: 'Instagram',
    handle: '@seriuscryptoid',
    url: 'https://www.instagram.com/seriuscryptoid/',
    description: 'Infografik harian makro ekonomi & visual breakdown geopolitik.',
    iconBg: 'bg-pink-500/15 border-pink-400/30 text-pink-400',
    badgeClass: 'bg-pink-500/15 text-pink-300 border-pink-400/25',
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
    url: 'https://www.tiktok.com/@seriuscryptoid',
    description: 'Video edukasi ringkas, rekap narasi crypto & isu global.',
    iconBg: 'bg-cyan-500/15 border-cyan-400/30 text-cyan-300',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/25',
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
    url: 'https://www.threads.com/@seriuscryptoid',
    description: 'Opini cepat, thread riset mendalam, dan diskusi pasar bebas noise.',
    iconBg: 'bg-white/10 border-white/25 text-white',
    badgeClass: 'bg-white/10 text-slate-200 border-white/20',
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
    url: 'https://www.facebook.com/seriuscryptoid/',
    description: 'Komunitas diskusi, rilis artikel panjang & agenda makro.',
    iconBg: 'bg-blue-500/15 border-blue-400/30 text-blue-400',
    badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-400/25',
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
      <div className="flex flex-col justify-between gap-3 border-b border-white/[0.07] pb-3.5 sm:flex-row sm:items-end">
        <div>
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
        <a
          href="https://chat.whatsapp.com/Fp0mzzLWbY33ktQcqKmiRh"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 px-4 py-2.5 text-xs font-bold text-slate-950 shadow-[0_6px_20px_-6px_rgba(245,158,11,0.5)] transition-transform hover:scale-[1.02] active:scale-[0.98]"
        >
          <Zap className="h-4 w-4" />
          <span>Gabung Grup WhatsApp</span>
        </a>
      </div>

      {/* Social Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CHANNELS.map((channel) => (
          <a
            key={channel.id}
            href={channel.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group editorial-card editorial-card-hover flex flex-col justify-between rounded-2xl p-5"
          >
            <div>
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border ${channel.iconBg}`}
                >
                  {channel.icon}
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-amber-300" />
              </div>

              <div className="mt-4 flex items-center gap-2">
                <h3 className="text-base font-bold text-white">{channel.name}</h3>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${channel.badgeClass}`}
                >
                  Official
                </span>
              </div>
              <p className="mt-0.5 font-mono text-xs text-amber-300">{channel.handle}</p>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
                {channel.description}
              </p>
            </div>

            <span className="mt-4 border-t border-white/[0.06] pt-3 text-[11px] font-semibold text-slate-300 group-hover:text-amber-300">
              Kunjungi kanal →
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
