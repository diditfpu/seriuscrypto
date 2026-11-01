import React, { useState } from 'react';
import {
  Sparkles,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  X,
  ShieldCheck,
  ArrowUpRight,
  ChevronDown
} from 'lucide-react';
import { type CryptoPriceData, formatUSD, formatIDR } from '../services/coingecko';
import logoImg from '../assets/logo.png';

interface DynamicIslandProps {
  btcData?: CryptoPriceData;
  isLive: boolean;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export const DynamicIsland: React.FC<DynamicIslandProps> = ({
  btcData,
  isLive,
  onRefresh,
  isRefreshing,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const priceChange = btcData?.usd_24h_change ?? 0;
  const isPositive = priceChange >= 0;

  return (
    <>
      {/* Background Dim Overlay when expanded */}
      {isExpanded && (
        <div
          onClick={() => setIsExpanded(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300"
        />
      )}

      <header className="sticky top-3.5 z-50 flex justify-center px-4 w-full">
        <div
          onClick={() => !isExpanded && setIsExpanded(true)}
          className={`transition-all duration-300 ease-out select-none ${
            isExpanded
              ? 'w-full max-w-lg bg-[#0c0e14]/95 backdrop-blur-3xl border border-amber-400/30 shadow-2xl shadow-black/90 rounded-[32px] p-6 text-white ring-1 ring-amber-400/20'
              : 'ios-glass-pill rounded-full text-white/95 px-3.5 sm:px-5 py-2 sm:py-2.5 flex items-center gap-3 sm:gap-4 cursor-pointer hover:border-amber-400/50 hover:shadow-lg hover:shadow-amber-500/10 active:scale-[0.98]'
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

                <span className="text-xs font-bold tracking-wider text-slate-100 uppercase flex items-center gap-1">
                  SeriusCryptoID
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                </span>
              </div>

              <div className="h-3 w-[1px] bg-amber-400/20 hidden sm:block"></div>

              {/* BTC Realtime Price */}
              <div className="flex items-center gap-1.5 font-mono text-xs sm:text-sm font-semibold">
                <span className="text-amber-400">BTC</span>
                <span>{btcData ? formatUSD(btcData.usd) : 'Loading...'}</span>
                {btcData && (
                  <span
                    className={`text-[11px] font-medium flex items-center ml-0.5 ${
                      isPositive ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {isPositive ? '+' : ''}{priceChange.toFixed(1)}%
                  </span>
                )}
              </div>

              {/* Elegant Pill Action Indicator */}
              <div className="ml-auto flex items-center gap-1 text-[11px] text-amber-300/80 bg-amber-500/10 hover:bg-amber-500/20 px-2.5 py-0.5 rounded-full border border-amber-400/20 transition-colors">
                <span className="font-medium text-[10px]">Info</span>
                <ChevronDown className="w-3 h-3 text-amber-400" />
              </div>
            </>
          ) : (
            // ================= EXPANDED PREMIUM iOS MODAL CARD =================
            <div className="w-full flex flex-col gap-5" onClick={(e) => e.stopPropagation()}>
              {/* Header: Brand & Close Button */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl overflow-hidden border border-amber-400/40 shadow-lg shadow-amber-500/20 shrink-0 p-1 bg-black/60">
                    <img src={logoImg} alt="seriuscryptoid logo" className="w-full h-full object-cover rounded-xl" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-base font-extrabold text-white tracking-tight">seriuscryptoid</h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                        Official Terminal
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">Portal Insight Crypto & Geopolitik Global</p>
                  </div>
                </div>

                <button
                  onClick={() => setIsExpanded(false)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-all active:scale-90"
                  title="Tutup"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Spotlight Bitcoin Live Price Display */}
              <div className="bg-gradient-to-br from-amber-500/10 via-black/40 to-black/60 border border-amber-400/25 rounded-2xl p-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span className="text-slate-300">Harga Spot Bitcoin Realtime</span>
                    <span className="text-[10px] text-amber-400 font-mono font-bold">24H UPDATE</span>
                  </div>

                  <div className="flex items-baseline gap-3">
                    <span className="text-2xl sm:text-3xl font-extrabold font-mono text-white tracking-tight">
                      {btcData ? formatUSD(btcData.usd) : 'Memuat data...'}
                    </span>

                    {btcData && (
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-lg flex items-center gap-1 ${
                          isPositive
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        }`}
                      >
                        {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {isPositive ? '+' : ''}{priceChange.toFixed(2)}%
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-slate-400 font-mono mt-0.5">
                    ≈ {btcData ? formatIDR(btcData.idr) : '-'}
                  </div>
                </div>

                {/* Refresh Action Button */}
                <button
                  onClick={onRefresh}
                  disabled={isRefreshing}
                  className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-amber-400/20 active:scale-95 shrink-0 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                  <span>{isRefreshing ? 'Memperbarui...' : 'Refresh Spot'}</span>
                </button>
              </div>

              {/* Quick Social Media Access Row */}
              <div>
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2.5 flex items-center justify-between">
                  <span>Akun Media Resmi Kami</span>
                  <span className="text-[10px] text-amber-400 font-mono">@seriuscryptoid</span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  <a
                    href="https://www.instagram.com/seriuscryptoid/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-[#ee2a7b]/20 border border-white/10 hover:border-[#ee2a7b]/40 flex flex-col items-center gap-1 text-center transition-all group"
                  >
                    <span className="text-xs font-bold text-slate-200 group-hover:text-white">Instagram</span>
                    <span className="text-[10px] text-slate-400">Visual</span>
                  </a>

                  <a
                    href="https://www.tiktok.com/@seriuscryptoid"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-[#00f2fe]/20 border border-white/10 hover:border-[#00f2fe]/40 flex flex-col items-center gap-1 text-center transition-all group"
                  >
                    <span className="text-xs font-bold text-slate-200 group-hover:text-white">TikTok</span>
                    <span className="text-[10px] text-slate-400">Video</span>
                  </a>

                  <a
                    href="https://www.threads.com/@seriuscryptoid"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-white/20 border border-white/10 hover:border-white/40 flex flex-col items-center gap-1 text-center transition-all group"
                  >
                    <span className="text-xs font-bold text-slate-200 group-hover:text-white">Threads</span>
                    <span className="text-[10px] text-slate-400">Opini</span>
                  </a>

                  <a
                    href="https://www.facebook.com/seriuscryptoid/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-[#1877f2]/20 border border-white/10 hover:border-[#1877f2]/40 flex flex-col items-center gap-1 text-center transition-all group"
                  >
                    <span className="text-xs font-bold text-slate-200 group-hover:text-white">Facebook</span>
                    <span className="text-[10px] text-slate-400">Halaman</span>
                  </a>
                </div>
              </div>

              {/* Footer Row in Modal */}
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Media independen & berimbang
                </span>
                <a
                  href="#market"
                  onClick={() => setIsExpanded(false)}
                  className="text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1 transition-colors"
                >
                  Lihat Grafik Lengkap <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}
        </div>
      </header>
    </>
  );
};
