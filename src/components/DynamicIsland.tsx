import React, { useState } from 'react';
import {
  ArrowUpRight,
  Sparkles,
  X,
  ChevronDown,
  Mail,
} from 'lucide-react';
import { type CryptoPriceData, formatUSD } from '../services/coingecko';
import logoImg from '../assets/logo.jpg';

interface DynamicIslandProps {
  btcData?: CryptoPriceData;
  prices: Record<string, CryptoPriceData>;
  isLive: boolean;
}

export const DynamicIsland: React.FC<DynamicIslandProps> = ({
  btcData,
  prices,
  isLive,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const tickerCoins = ['bitcoin', 'ethereum', 'solana', 'binancecoin', 'ripple', 'dogecoin', 'cardano', 'avalanche-2', 'chainlink']
    .map((id) => prices[id])
    .filter((coin): coin is CryptoPriceData => Boolean(coin));
  const usdIdrRate = btcData && btcData.usd > 0 ? btcData.idr / btcData.usd : 0;

  const tickerItems = [
    ...(usdIdrRate > 0
      ? [{ label: 'USD/IDR', value: `Rp${Math.round(usdIdrRate).toLocaleString('id-ID')}`, change: undefined }]
      : []),
    ...tickerCoins.map((coin) => ({
      label: coin.symbol,
      value: formatUSD(coin.usd),
      change: coin.usd_24h_change,
    })),
  ];

  return (
    <>
      {/* Background Dim Overlay when expanded */}
      {isExpanded && (
        <div
          onClick={() => setIsExpanded(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300"
        />
      )}

      <header className="sticky top-0 z-50 w-full" aria-label="Market terminal">
        <div className="market-ticker border-b border-amber-400/10 bg-[#08090c]/90 backdrop-blur-xl">
          <div className="market-ticker__track flex w-max items-center gap-6 py-2 px-4">
            {[...tickerItems, ...tickerItems].map((item, index) => (
              <span key={`${item.label}-${index}`} className="inline-flex items-center gap-2 whitespace-nowrap text-[10px] sm:text-xs font-mono">
                <span className="font-bold text-amber-300">{item.label}</span>
                <span className="text-slate-200">{item.value}</span>
                {item.change !== undefined && (
                  <span className={item.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                    {item.change >= 0 ? '+' : ''}{item.change.toFixed(2)}%
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>

        <div className="flex justify-center px-3 pt-3 sm:px-4">
        <div
          onClick={() => !isExpanded && setIsExpanded(true)}
          role={!isExpanded ? 'button' : undefined}
          tabIndex={!isExpanded ? 0 : undefined}
          onKeyDown={(event) => {
            if (!isExpanded && (event.key === 'Enter' || event.key === ' ')) {
              event.preventDefault();
              setIsExpanded(true);
            }
          }}
          className={`transition-all duration-300 ease-out select-none ${
            isExpanded
              ? 'box-border w-[calc(100vw-1.5rem)] max-h-[calc(100vh-1.5rem)] max-h-[calc(100dvh-1.5rem)] max-w-md overflow-y-auto overscroll-contain bg-[#0c0e14]/95 backdrop-blur-3xl border border-amber-400/30 shadow-2xl shadow-black/90 rounded-[24px] p-3.5 sm:p-4 text-white ring-1 ring-amber-400/20'
              : 'ios-glass-pill box-border max-w-[calc(100vw-1rem)] rounded-full text-white/95 px-3 py-2 sm:px-5 sm:py-2.5 flex items-center gap-2.5 sm:gap-4 cursor-pointer hover:border-amber-400/50 hover:shadow-lg hover:shadow-amber-500/10 active:scale-[0.98]'
          }`}
        >
          {!isExpanded ? (
            // ================= COMPACT DYNAMIC ISLAND PILL =================
            <>
              {/* Brand Identity */}
              <div className="flex items-center gap-2">
                <div className="relative w-6 h-6 rounded-lg overflow-hidden shrink-0 border border-amber-400/40 shadow-sm shadow-amber-500/20">
                  <img src={logoImg} alt="seriuscryptoid" className="w-full h-full object-cover" />
                </div>

                <span className="relative flex h-2 w-2">
                  {isLive && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  )}
                  <span className={`relative inline-flex rounded-full h-2 w-2 ${isLive ? 'bg-emerald-500' : 'bg-amber-400'}`}></span>
                </span>

                <span className="text-[11px] sm:text-xs font-bold tracking-wider text-slate-100 uppercase flex items-center gap-1">
                  SeriusCrypto
                </span>
              </div>

              <div className="ml-auto flex items-center gap-1">
                <a
                  href="/news"
                  onClick={(event) => event.stopPropagation()}
                  className="news-highlight relative rounded-full border border-white/10 px-2 py-1 text-[10px] font-semibold text-slate-300 transition-colors hover:border-amber-400/40 hover:bg-amber-500/10 hover:text-amber-200"
                >
                  News
                </a>
                <a
                  href="/about"
                  onClick={(event) => event.stopPropagation()}
                  className="rounded-full border border-white/10 px-2 py-1 text-[10px] font-semibold text-slate-300 transition-colors hover:border-amber-400/40 hover:bg-amber-500/10 hover:text-amber-200"
                >
                  About
                </a>
              </div>

              {/* Elegant Pill Action Indicator */}
              <div className="flex items-center gap-1 text-[11px] text-amber-300/80 bg-amber-500/10 hover:bg-amber-500/20 px-2.5 py-0.5 rounded-full border border-amber-400/20 transition-colors">
                <span className="font-medium text-[10px]">Detail</span>
                <ChevronDown className="w-3 h-3 text-amber-400" />
              </div>
            </>
          ) : (
            <div className="w-full flex flex-col gap-3.5" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between border-b border-white/10 pb-3.5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl overflow-hidden border border-amber-400/40 shadow-lg shadow-amber-500/20 shrink-0 p-1 bg-black/60">
                    <img src={logoImg} alt="seriuscryptoid logo" className="w-full h-full object-cover rounded-xl" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm sm:text-base font-extrabold text-white tracking-tight">SeriusCryptoID</h4>
                      <span className="hidden sm:inline-flex text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">OFFICIAL MEDIA</span>
                    </div>
                    <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">Insight crypto, geopolitik, dan komunitas</p>
                  </div>
                </div>

                <button
                  onClick={() => setIsExpanded(false)}
                  className="w-8 h-8 rounded-lg bg-white/10 hover:bg-amber-400/20 text-slate-300 hover:text-white flex items-center justify-center transition-all active:scale-90"
                  title="Tutup panel"
                  aria-label="Tutup panel"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <a
                href="/news"
                onClick={(event) => event.stopPropagation()}
                className="news-highlight relative flex items-center justify-between rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-4 py-3 text-white transition hover:border-amber-400/40 hover:bg-amber-400/10"
              >
                <span>
                  <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-amber-300">Newsroom terbaru</span>
                  <span className="mt-0.5 block text-sm font-bold">Baca insight crypto hari ini</span>
                </span>
                <ArrowUpRight className="h-5 w-5 text-amber-300" />
              </a>

              <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-white">Terhubung dengan SeriusCryptoID</p>
                  <p className="mt-1 text-xs text-slate-400">Kirim pertanyaan, ide, atau peluang kolaborasi.</p>
                </div>
                <a href="mailto:hi@seriuscrypto.id?subject=Inquiry%20from%20seriuscrypto.id" className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-300">
                  <Mail className="w-4 h-4" /> hi@seriuscrypto.id
                </a>
              </div>

              <div>
                <div className="mb-2.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <span>Akses cepat</span>
                  <span className="font-mono text-amber-400">@seriuscryptoid</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <a
                    href="https://www.instagram.com/seriuscryptoid/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Buka Instagram SeriusCryptoID"
                    title="Instagram"
                    className="group relative flex h-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#ff649d] transition hover:border-[#ee2a7b]/40 hover:bg-[#ee2a7b]/15"
                  >
                    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.79 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>
                  </a>

                  <a
                    href="https://www.tiktok.com/@seriuscryptoid"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Buka TikTok SeriusCryptoID"
                    title="TikTok"
                    className="group relative flex h-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#00f2fe] transition hover:border-[#00f2fe]/40 hover:bg-[#00f2fe]/15"
                  >
                    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 1 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.82 4.47 6.27 6.27 0 0 0 1.86-4.47V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76c-.29-.02-.58-.04-.87-.07z" />
                    </svg>
                  </a>

                  <a
                    href="https://www.threads.com/@seriuscryptoid"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Buka Threads SeriusCryptoID"
                    title="Threads"
                    className="group relative flex h-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white transition hover:border-white/40 hover:bg-white/10"
                  >
                    <span className="text-2xl leading-none" aria-hidden="true">@</span>
                  </a>

                  <a
                    href="https://www.facebook.com/seriuscryptoid/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Buka Facebook SeriusCryptoID"
                    title="Facebook"
                    className="group relative flex h-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#60a5fa] transition hover:border-[#1877f2]/40 hover:bg-[#1877f2]/15"
                  >
                    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M24 12.073C24 5.446 18.627.073 12 .073S0 5.446 0 12.073c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953h-1.514c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                    </svg>
                  </a>

                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center gap-1.5 text-xs text-slate-400">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Insight independen untuk perspektif yang lebih luas
                </span>
              </div>
            </div>
          )}
        </div>
        </div>
      </header>
    </>
  );
};
