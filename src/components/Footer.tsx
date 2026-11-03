import React from 'react';
import { ShieldCheck } from 'lucide-react';
import logoImg from '../assets/logo.png';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-amber-400/15 pt-10 pb-28 text-slate-400 text-xs">
      <div className="max-w-5xl mx-auto px-4 flex flex-col items-center text-center gap-6">
        <div className="flex items-center gap-2.5 text-white font-bold text-base">
          <div className="w-8 h-8 rounded-xl overflow-hidden border border-amber-400/40 shadow-md shadow-amber-500/20">
            <img src={logoImg} alt="seriuscryptoid logo" className="w-full h-full object-cover" />
          </div>
          <span className="tracking-wide">SeriusCryptoID</span>
          <ShieldCheck className="w-4 h-4 text-amber-400" />
        </div>

        <p className="max-w-xl text-slate-400 text-xs leading-relaxed">
          Platform media independen yang didedikasikan untuk mengkaji dinamika pasar aset kripto, likuiditas makro, dan perkembangan geopolitik dunia tanpa bias.
        </p>

        <nav aria-label="Navigasi footer" className="flex flex-wrap items-center justify-center gap-4 text-slate-300 font-medium text-xs">
          <a href="#top" className="hover:text-amber-300 transition-colors">Beranda</a>
          <a href="#market" className="hover:text-amber-300 transition-colors">Market Crypto</a>
          <a href="#socials" className="hover:text-amber-300 transition-colors">Media Sosial</a>
          <a href="#insights" className="hover:text-amber-300 transition-colors">Insight Geopolitik</a>
        </nav>

        {/* Quick Footer Links */}
        <div className="flex flex-wrap items-center justify-center gap-4 text-slate-300 font-medium text-xs">
          <a
            href="https://www.instagram.com/seriuscryptoid/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-amber-300 transition-colors"
          >
            Instagram
          </a>
          <span>•</span>
          <a
            href="https://www.tiktok.com/@seriuscryptoid"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-amber-300 transition-colors"
          >
            TikTok
          </a>
          <span>•</span>
          <a
            href="https://www.threads.com/@seriuscryptoid"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-amber-300 transition-colors"
          >
            Threads
          </a>
          <span>•</span>
          <a
            href="https://www.facebook.com/seriuscryptoid/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-amber-300 transition-colors"
          >
            Facebook
          </a>
          <span>•</span>
          <a
            href="mailto:hi@seriuscrypto.id"
            className="hover:text-amber-300 transition-colors"
          >
            hi@seriuscrypto.id
          </a>
        </div>

        {/* Financial Disclaimer */}
        <div className="p-4 rounded-2xl bg-black/40 border border-amber-400/10 max-w-2xl text-[11px] text-slate-400 leading-normal">
          <span className="font-semibold text-slate-300">Disclaimer:</span> Seluruh konten dan analisis pada platform ini disediakan murni untuk keperluan edukasi dan wawasan umum, bukan merupakan rekomendasi, ajakan, atau nasihat keuangan/investasi (Financial Advice). Aset kripto memiliki volatilitas tinggi, lakukan riset mandiri (DYOR) sebelum mengambil keputusan finansial.
        </div>

        <div className="text-[11px] text-slate-500 flex items-center gap-1">
          <span>© {new Date().getFullYear()} SeriusCryptoID. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
};
