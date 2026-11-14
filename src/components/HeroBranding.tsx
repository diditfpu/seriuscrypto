import React from 'react';
import { ShieldCheck, Zap, Sparkles, Newspaper } from 'lucide-react';
import logoImg from '../assets/logo.jpg';

export const HeroBranding: React.FC = () => {
  return (
    <section className="relative pt-6 pb-12 sm:pb-16 flex flex-col items-center text-center">
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-80 h-80 bg-amber-500/20 rounded-full blur-[110px] pointer-events-none -z-10"></div>

      <div className="relative mb-6 group">
        <div className="absolute -inset-2 bg-gradient-to-r from-amber-500/40 via-yellow-400/30 to-amber-600/40 rounded-[32px] blur-xl opacity-75 group-hover:opacity-100 transition-opacity duration-500"></div>
        <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-[28px] ios-glass p-2.5 border border-amber-400/40 shadow-2xl flex items-center justify-center overflow-hidden transform group-hover:scale-105 transition-all duration-300">
          <img src={logoImg} alt="Logo SeriusCryptoID" fetchPriority="high" className="w-full h-full object-cover rounded-[20px] shadow-inner" />
          <div className="absolute top-0 inset-x-0 h-1/2 bg-gradient-to-b from-white/20 to-transparent rounded-t-[28px] pointer-events-none"></div>
        </div>
        <div className="absolute -bottom-2 -right-2 bg-amber-500 text-slate-950 p-1.5 rounded-full shadow-lg border-2 border-[#08090c]">
          <ShieldCheck className="w-4 h-4 fill-slate-950 text-amber-300" />
        </div>
      </div>

      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full ios-glass-subtle border border-amber-400/40 text-amber-300 text-xs sm:text-sm font-semibold mb-6 shadow-lg shadow-amber-500/10">
        <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
        <span>Media Insight Crypto &amp; Geopolitik</span>
        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
      </div>

      <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-4xl leading-[1.1] px-2">
        Menavigasi Arah <br className="hidden sm:inline" />
        <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-500 bg-clip-text text-transparent">
          Market &amp; Geopolitik
        </span>{' '}
        Global
      </h1>

      <p className="mt-5 text-sm sm:text-lg md:text-xl text-slate-300 max-w-2xl font-normal leading-relaxed px-2">
        Selamat datang di <strong className="text-amber-300 font-semibold">SeriusCryptoID</strong>. Kami menyaring kebisingan pasar untuk menyajikan analisis makro ekonomi, dinamika geopolitik, dan data on-chain esensial.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
        <a href="https://chat.whatsapp.com/Fp0mzzLWbY33ktQcqKmiRh" target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto justify-center px-5 sm:px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-bold text-sm flex items-center gap-2 shadow-xl shadow-amber-500/25 transition-all hover:scale-105 active:scale-95">
          <Zap className="w-4 h-4 text-slate-950" />
          <span>Gabung Grup Komunitas</span>
        </a>
        <a href="#latest-news" className="w-full sm:w-auto justify-center px-5 sm:px-6 py-3 rounded-2xl ios-glass hover:bg-white/10 text-white font-semibold text-sm flex items-center gap-2 border border-amber-400/30 transition-all hover:scale-105 active:scale-95">
          <Newspaper className="w-4 h-4 text-amber-400" />
          <span>Baca Berita Terbaru</span>
        </a>
      </div>

      <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-3 w-full max-w-3xl">
        <div className="ios-glass-subtle rounded-2xl p-3.5 border border-amber-400/15 text-center">
          <div className="text-xl sm:text-2xl font-bold font-mono text-amber-300">24/7</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Realtime Market Feeds</div>
        </div>
        <div className="ios-glass-subtle rounded-2xl p-3.5 border border-amber-400/15 text-center">
          <div className="text-xl sm:text-2xl font-bold font-mono text-amber-400">4</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Platform Medsos Aktif</div>
        </div>
        <div className="ios-glass-subtle rounded-2xl p-3.5 border border-amber-400/15 text-center">
          <div className="text-xl sm:text-2xl font-bold font-mono text-amber-300">10JT+</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Total Engagement</div>
        </div>
        <div className="ios-glass-subtle rounded-2xl p-3.5 border border-amber-400/15 text-center">
          <div className="text-xl sm:text-2xl font-bold font-mono text-amber-200">100%</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Independen &amp; Edukatif</div>
        </div>
      </div>
    </section>
  );
};
