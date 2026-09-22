import React, { useState } from 'react';
import {
  Share2,
  Mail,
  Copy,
  Check,
  ArrowUpRight,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const SocialHub: React.FC = () => {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const emailAddress = 'seriuscryptomedia@gmail.com';

  const handleCopyEmail = (e: React.MouseEvent) => {
    e.preventDefault();
    navigator.clipboard.writeText(emailAddress);
    setCopiedEmail(true);

    // Trigger celebratory confetti with gold theme
    try {
      confetti({
        particleCount: 45,
        spread: 65,
        origin: { y: 0.8 },
        colors: ['#e5b842', '#f3c85a', '#ffffff', '#10b981'],
      });
    } catch {
      // safe fallback
    }

    setTimeout(() => {
      setCopiedEmail(false);
    }, 2500);
  };

  const socials = [
    {
      id: 'instagram',
      name: 'Instagram',
      handle: '@seriuscryptoid',
      url: 'https://www.instagram.com/seriuscryptoid/',
      description: 'Daily insight, infografik makro ekonomi & visual breakdown geopolitik.',
      gradient: 'from-[#f9ce34]/20 via-[#ee2a7b]/20 to-[#6228d7]/25',
      borderHover: 'hover:border-[#ee2a7b]/50 hover:shadow-[#ee2a7b]/15',
      badgeColor: 'bg-[#ee2a7b]/20 text-[#ff75ab] border border-[#ee2a7b]/30',
      icon: (
        <svg className="w-6 h-6 text-[#ff649d]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
        </svg>
      ),
      actionLabel: 'Follow di Instagram',
    },
    {
      id: 'tiktok',
      name: 'TikTok',
      handle: '@seriuscryptoid',
      url: 'https://www.tiktok.com/@seriuscryptoid',
      description: 'Video edukasi cepat, rekap narasi crypto & analisis isu global viral.',
      gradient: 'from-[#00f2fe]/20 via-[#4facfe]/15 to-[#fe0979]/20',
      borderHover: 'hover:border-[#00f2fe]/50 hover:shadow-[#00f2fe]/15',
      badgeColor: 'bg-[#00f2fe]/20 text-[#38ef7d] border border-[#00f2fe]/30',
      icon: (
        <svg className="w-6 h-6 text-[#00f2fe]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.82 4.47 6.27 6.27 0 0 0 1.86-4.47V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76c-.29-.02-.58-.04-.87-.07z"/>
        </svg>
      ),
      actionLabel: 'Tonton di TikTok',
    },
    {
      id: 'threads',
      name: 'Threads',
      handle: '@seriuscryptoid',
      url: 'https://www.threads.com/@seriuscryptoid',
      description: 'Opini tajam, thread edukasi mendalam, dan diskusi bebas noise.',
      gradient: 'from-amber-300/10 via-white/5 to-slate-900/20',
      borderHover: 'hover:border-amber-400/40 hover:shadow-amber-500/10',
      badgeColor: 'bg-white/20 text-white border border-white/30',
      icon: (
        <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.97 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z"/>
        </svg>
      ),
      actionLabel: 'Ikuti di Threads',
    },
    {
      id: 'facebook',
      name: 'Facebook',
      handle: 'seriuscryptoid',
      url: 'https://www.facebook.com/seriuscryptoid/',
      description: 'Komunitas diskusi, rilis artikel panjang & update agenda makro.',
      gradient: 'from-[#1877f2]/20 via-[#0052cc]/15 to-transparent',
      borderHover: 'hover:border-[#1877f2]/50 hover:shadow-[#1877f2]/15',
      badgeColor: 'bg-[#1877f2]/20 text-[#60a5fa] border border-[#1877f2]/30',
      icon: (
        <svg className="w-6 h-6 text-[#1877f2]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
        </svg>
      ),
      actionLabel: 'Kunjungi Facebook',
    },
  ];

  return (
    <section id="socials" className="w-full pt-10 pb-6 scroll-mt-24">
      <div className="flex flex-col items-center text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full ios-glass-subtle border border-amber-400/30 text-amber-300 text-xs font-semibold mb-3">
          <Share2 className="w-3.5 h-3.5 text-amber-400" />
          Ekosistem Komunitas & Media
        </div>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
          Terhubung dengan <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-500 bg-clip-text text-transparent">@seriuscryptoid</span>
        </h2>
        <p className="mt-2 text-sm sm:text-base text-slate-400 max-w-xl">
          Dapatkan rangkuman cerdas, update makro, dan perspektif independen langsung di media sosial favorit Anda.
        </p>
      </div>

      {/* Grid of Social Channels */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {socials.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`group relative ios-glass rounded-[28px] p-5 sm:p-6 border border-amber-400/15 transition-all duration-300 transform hover:-translate-y-1.5 hover:shadow-2xl flex flex-col justify-between overflow-hidden ${item.borderHover}`}
          >
            {/* Ambient inner gradient */}
            <div className={`absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br ${item.gradient} rounded-full blur-2xl opacity-70 group-hover:opacity-100 transition-opacity`}></div>

            <div>
              {/* Header inside Card */}
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-black/50 border border-white/15 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                  {item.icon}
                </div>
                <div className="p-1.5 rounded-full bg-white/5 group-hover:bg-amber-400/20 text-slate-400 group-hover:text-amber-300 transition-all">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>

              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-bold text-white text-lg">{item.name}</h3>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${item.badgeColor}`}>
                  Official
                </span>
              </div>

              <p className="font-mono text-xs text-amber-300/90 font-medium mb-2.5">
                {item.handle}
              </p>

              <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                {item.description}
              </p>
            </div>

            {/* Action pill button */}
            <div className="mt-5 pt-3 border-t border-white/5 flex items-center justify-between text-xs font-semibold text-slate-300 group-hover:text-white">
              <span>{item.actionLabel}</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 text-amber-300" />
            </div>
          </a>
        ))}
      </div>

      {/* Official Email / Direct Inquiries Glass Card */}
      <div className="mt-6 ios-glass rounded-[30px] p-6 sm:p-8 border border-amber-400/25 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-amber-500/15 via-yellow-500/10 to-transparent rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4 text-left">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500/20 to-yellow-600/30 border border-amber-400/35 flex items-center justify-center shrink-0 shadow-xl shadow-amber-500/15">
              <Mail className="w-7 h-7 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white">Kolaborasi & Pertanyaan Resmi</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-medium">
                  Fast Response
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                Ingin berkolaborasi, kirim press release, atau media inquiry? Hubungi tim editorial kami.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 w-full md:w-auto justify-center">
            {/* Email Display & 1-Click Copy */}
            <div className="flex items-center bg-black/50 border border-amber-400/20 rounded-2xl px-4 py-2.5 gap-3 w-full sm:w-auto justify-between shadow-inner">
              <span className="font-mono text-xs sm:text-sm font-semibold text-slate-200 select-all">
                {emailAddress}
              </span>
              <button
                onClick={handleCopyEmail}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-amber-400/20 text-slate-300 hover:text-amber-300 transition-all active:scale-90"
                title="Salin alamat email"
              >
                {copiedEmail ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Direct Mailto Button */}
            <a
              href={`mailto:${emailAddress}?subject=Inquiry%20from%20seriuscrypto.id`}
              className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-amber-500/25 transition-all hover:scale-105 active:scale-95 shrink-0"
            >
              <span>Kirim Email</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Copied Notification Toast Bar */}
        {copiedEmail && (
          <div className="mt-4 py-1.5 px-3 bg-emerald-500/20 border border-emerald-500/30 rounded-xl text-center text-xs text-emerald-300 font-medium animate-fade-in flex items-center justify-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Alamat email {emailAddress} berhasil disalin ke papan klip!
          </div>
        )}
      </div>
    </section>
  );
};
