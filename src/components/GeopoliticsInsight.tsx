import React, { useState } from 'react';
import {
  Globe2,
  Clock,
  Sparkles,
  Layers,
  Lock,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  Landmark
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const GeopoliticsInsight: React.FC = () => {
  const [emailInput, setEmailInput] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleNotifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !emailInput.includes('@')) return;

    setIsSubscribed(true);
    try {
      confetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.7 },
      });
    } catch {
      // safe fallback
    }
  };

  const upcomingThemes = [
    {
      badge: 'Geopolitik Global',
      title: 'De-Dolarisasi BRICS & Posisi Cadangan Bitcoin',
      desc: 'Bagaimana tren diversifikasi cadangan devisa negara non-Barat membuka ruang bagi Bitcoin sebagai instrumen netral tanpa risiko sita (non-seizable asset).',
      icon: Globe2,
      impactTag: 'High Macro Impact',
    },
    {
      badge: 'Kebijakan Moneter',
      title: 'Siklus Likuiditas The Fed & Korelasi Volatilitas',
      desc: 'Analisis mendalam hubungan antara Neraca Bank Sentral global (M2 Liquidity) dengan fase bull run dan koreksi pasar aset digital.',
      icon: Landmark,
      impactTag: 'Liquidity Cycle',
    },
    {
      badge: 'On-Chain & Security',
      title: 'Arus Modal Institusi vs Ketegangan Konflik Regional',
      desc: 'Peta perpindahan modal saat eskalasi geopolitik: Apakah Bitcoin bertindak sebagai Digital Gold atau Risk Asset?',
      icon: TrendingUp,
      impactTag: 'Market Behavior',
    },
  ];

  return (
    <section id="insights" className="w-full pt-10 pb-16 scroll-mt-24">
      {/* Section Header */}
      <div className="flex flex-col items-center text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full ios-glass-subtle border border-amber-400/30 text-amber-300 text-xs font-semibold mb-3">
          <Clock className="w-3.5 h-3.5 text-amber-400" />
          Sedang Dalam Riset & Kurasi Editorial
        </div>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
          Insight Crypto & <span className="bg-gradient-to-r from-amber-400 via-orange-300 to-amber-500 bg-clip-text text-transparent">Geopolitik</span>
        </h2>
        <p className="mt-2 text-sm sm:text-base text-slate-400 max-w-xl">
          Eksplorasi independen menghubungkan data pasar kripto dengan peta percaturan ekonomi dan politik internasional.
        </p>
      </div>

      {/* Main Coming Soon iOS Glass Showcase Card */}
      <div className="relative ios-glass rounded-[32px] p-6 sm:p-10 border border-white/15 overflow-hidden">
        {/* Glow ambient */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Coming Soon Big Banner */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/10 pb-6 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300 shadow-lg shadow-amber-500/20">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-extrabold text-white">Editorial & Research Lab</h3>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-[11px] font-bold uppercase tracking-wider">
                  Coming Soon
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Nantikan serial artikel, infografik eksklusif, dan laporan investigatif.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-slate-400 bg-black/40 px-3 py-1.5 rounded-xl border border-white/10">
            <Lock className="w-3.5 h-3.5 text-amber-400" />
            <span>Peluncuran Bertahap Q2/Q3</span>
          </div>
        </div>

        {/* Sneak-peek Upcoming Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {upcomingThemes.map((theme, idx) => {
            const IconComponent = theme.icon;
            return (
              <div
                key={idx}
                className="relative bg-black/30 border border-white/10 hover:border-amber-400/30 rounded-2xl p-5 transition-all duration-300 group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white/10 text-amber-300">
                      {theme.badge}
                    </span>
                    <IconComponent className="w-4 h-4 text-slate-400 group-hover:text-amber-300 transition-colors" />
                  </div>

                  <h4 className="text-sm font-bold text-slate-100 group-hover:text-white leading-snug mb-2">
                    {theme.title}
                  </h4>

                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                    {theme.desc}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-slate-500">
                  <span>{theme.impactTag}</span>
                  <span className="text-amber-400/80 font-sans font-semibold text-[10px]">Preview</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Early Access / Notify Me Box */}
        <div className="bg-gradient-to-r from-amber-500/10 via-cyan-500/10 to-indigo-500/10 rounded-2xl p-5 sm:p-7 border border-white/15 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2 text-white font-bold text-base">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Dapatkan Notifikasi Pertama Saat Insight Terbit</span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-md">
              Jadilah yang pertama menerima analisis ringkas dan buletin geopolitik SeriusCryptoID langsung ke inbox Anda. Bebas spam.
            </p>
          </div>

          <div className="w-full md:w-auto">
            {!isSubscribed ? (
              <form onSubmit={handleNotifySubmit} className="flex flex-col sm:flex-row gap-2 w-full max-w-md">
                <input
                  type="email"
                  required
                  placeholder="Masukkan email Anda..."
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-black/50 border border-white/15 text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 min-w-[240px]"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all shadow-lg shadow-amber-400/20 active:scale-95 shrink-0"
                >
                  <span>Ingatkan Saya</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <div className="px-5 py-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs sm:text-sm font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Terima kasih! Kami akan memberi tahu Anda di <strong>{emailInput}</strong></span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

