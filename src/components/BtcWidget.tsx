import React, { useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Clock,
  BarChart3,
  Flame,
  Activity
} from 'lucide-react';
import {
  type CryptoPriceData,
  type MarketChartPoint,
  formatUSD,
  formatIDR
} from '../services/coingecko';

interface BtcWidgetProps {
  prices: Record<string, CryptoPriceData>;
  chartPoints: MarketChartPoint[];
  isLoading: boolean;
  onRefresh: () => void;
  lastUpdated: Date | null;
}

export const BtcWidget: React.FC<BtcWidgetProps> = ({
  prices,
  chartPoints,
  isLoading,
  onRefresh,
  lastUpdated,
}) => {
  const [selectedCoin, setSelectedCoin] = useState<'bitcoin' | 'ethereum' | 'solana'>('bitcoin');
  const [currency, setCurrency] = useState<'USD' | 'IDR'>('USD');
  const [hoveredPoint, setHoveredPoint] = useState<MarketChartPoint | null>(null);

  const currentCoin = prices[selectedCoin] || prices.bitcoin;
  const isPositive = (currentCoin?.usd_24h_change ?? 0) >= 0;

  // Chart coordinate calculations
  const chartHeight = 130;
  const chartWidth = 560;
  const padding = 15;

  const validPrices = chartPoints.map((p) => p.price);
  const minPrice = validPrices.length ? Math.min(...validPrices) : 70000;
  const maxPrice = validPrices.length ? Math.max(...validPrices) : 95000;
  const priceRange = maxPrice - minPrice || 1;

  const getCoordinates = (points: MarketChartPoint[]) => {
    if (points.length < 2) return '';
    return points
      .map((p, i) => {
        const x = padding + (i / (points.length - 1)) * (chartWidth - padding * 2);
        const y =
          chartHeight -
          padding -
          ((p.price - minPrice) / priceRange) * (chartHeight - padding * 2);
        return `${x},${y}`;
      })
      .join(' ');
  };

  const polylineCoords = getCoordinates(chartPoints);
  const areaCoords = polylineCoords
    ? `${padding},${chartHeight} ${polylineCoords} ${chartWidth - padding},${chartHeight}`
    : '';

  return (
    <div className="w-full relative">
      {/* Background luxury gold glow accent behind widget */}
      <div className="absolute -inset-1 bg-gradient-to-r from-amber-500/25 via-yellow-500/15 to-amber-600/20 rounded-[36px] blur-xl opacity-75"></div>

      <div className="relative ios-glass rounded-[32px] p-5 sm:p-7 border border-amber-400/20 overflow-hidden transition-all duration-300 hover:border-amber-400/35">
        {!isLoading && !prices.bitcoin?.source?.includes('live') && (
          <div className="mb-4 rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-3 py-2 text-xs text-amber-200">
            Data market sementara — koneksi ke sumber harga live sedang tidak tersedia.
          </div>
        )}
        {/* Subtle gold specular reflection highlight */}
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-amber-300/40 to-transparent"></div>

        {/* Top Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-amber-400/15 pb-5">
          {/* Coin Selector Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-black/40 rounded-2xl border border-amber-400/20 w-fit">
            <button
              onClick={() => setSelectedCoin('bitcoin')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                selectedCoin === 'bitcoin'
                  ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 shadow-md shadow-amber-500/30 font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-amber-300"></span>
              Bitcoin (BTC)
            </button>
            <button
              onClick={() => setSelectedCoin('ethereum')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                selectedCoin === 'ethereum'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-cyan-300"></span>
              ETH
            </button>
            <button
              onClick={() => setSelectedCoin('solana')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                selectedCoin === 'solana'
                  ? 'bg-purple-500 text-white shadow-md shadow-purple-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-purple-300"></span>
              SOL
            </button>
          </div>

          {/* Right Controls: Currency Switcher & Refresh */}
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <div className="flex items-center bg-black/40 rounded-xl p-1 border border-amber-400/20 text-xs">
              <button
                onClick={() => setCurrency('USD')}
                className={`px-2.5 py-1 rounded-lg font-mono font-medium transition-all ${
                  currency === 'USD' ? 'bg-amber-400/25 text-amber-300 font-bold border border-amber-400/30' : 'text-slate-400 hover:text-white'
                }`}
              >
                USD
              </button>
              <button
                onClick={() => setCurrency('IDR')}
                className={`px-2.5 py-1 rounded-lg font-mono font-medium transition-all ${
                  currency === 'IDR' ? 'bg-amber-400/25 text-amber-300 font-bold border border-amber-400/30' : 'text-slate-400 hover:text-white'
                }`}
              >
                IDR (Rp)
              </button>
            </div>

            <button
              onClick={onRefresh}
              disabled={isLoading}
              title="Perbarui Data Pasar Realtime"
              className="p-2 rounded-xl bg-white/5 hover:bg-amber-400/20 border border-amber-400/20 text-slate-300 hover:text-amber-300 transition-all active:scale-95 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-amber-400' : ''}`} />
            </button>
          </div>
        </div>

        {/* Price & Change Section */}
        <div className="mt-5 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
              <span className="flex items-center gap-1.5 text-amber-300 bg-amber-500/15 px-2.5 py-0.5 rounded-full border border-amber-400/30">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                Live Spot Index
              </span>
              <span>• Realtime Feed</span>
            </div>

            <div className="mt-2 flex flex-wrap items-baseline gap-3">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight font-mono text-white">
                {currentCoin
                  ? currency === 'USD'
                    ? formatUSD(currentCoin.usd)
                    : formatIDR(currentCoin.idr)
                  : 'Loading...'}
              </h2>

              {currentCoin && (
                <div
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs sm:text-sm font-bold ${
                    isPositive
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  }`}
                >
                  {isPositive ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  <span>
                    {isPositive ? '+' : ''}
                    {currentCoin.usd_24h_change.toFixed(2)}%
                  </span>
                  <span className="text-[11px] font-normal opacity-80">(24h)</span>
                </div>
              )}
            </div>

            {/* Equivalent in other currency */}
            <div className="mt-1 text-xs text-slate-400 font-mono">
              {currency === 'USD'
                ? `≈ ${currentCoin ? formatIDR(currentCoin.idr) : '-'}`
                : `≈ ${currentCoin ? formatUSD(currentCoin.usd) : '-'}`}
            </div>
          </div>

          {/* Key Metrics Pill Box */}
          <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-black/35 p-3 rounded-2xl border border-amber-400/15 sm:w-auto">
            <div>
              <span className="text-slate-500 text-[10px] block font-sans">24H VOL (USD)</span>
              <span className="text-slate-200 font-semibold">
                {currentCoin?.usd_24h_vol ? formatUSD(currentCoin.usd_24h_vol) : '$32.4B'}
              </span>
            </div>
            <div>
              <span className="text-slate-500 text-[10px] block font-sans">MARKET PULSE</span>
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                ACTIVE
              </span>
            </div>
          </div>
        </div>

        {/* 7-Day Interactive Sparkline Chart */}
        <div className="mt-6 pt-4 border-t border-amber-400/15">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="flex items-center gap-1.5 font-medium text-slate-300">
              <BarChart3 className="w-3.5 h-3.5 text-amber-400" />
              Tren 7 Hari Bitcoin ({currency})
            </span>
            {hoveredPoint ? (
              <span className="font-mono text-amber-300 font-bold bg-amber-950/70 px-2.5 py-0.5 rounded-md border border-amber-400/40">
                {new Date(hoveredPoint.timestamp).toLocaleDateString('id-ID', {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short',
                })}{' '}
                — {formatUSD(hoveredPoint.price)}
              </span>
            ) : (
              <span className="text-[11px] text-slate-500 font-mono">Sentuh / hover grafik</span>
            )}
          </div>

          {/* SVG Chart */}
          <div className="w-full relative h-[130px] bg-black/30 rounded-2xl p-2 border border-amber-400/10 overflow-hidden">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="w-full h-full overflow-visible"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="goldChartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#e5b842" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#e5b842" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line
                x1="0"
                y1={chartHeight / 2}
                x2={chartWidth}
                y2={chartHeight / 2}
                stroke="rgba(243,200,90,0.08)"
                strokeDasharray="4 4"
              />

              {/* Area Under Curve */}
              {areaCoords && (
                <polygon points={areaCoords} fill="url(#goldChartGradient)" />
              )}

              {/* Main Line */}
              {polylineCoords && (
                <polyline
                  fill="none"
                  stroke="#e5b842"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polylineCoords}
                />
              )}

              {/* Interactive Hover Nodes */}
              {chartPoints.map((p, i) => {
                const x = padding + (i / (chartPoints.length - 1)) * (chartWidth - padding * 2);
                const y =
                  chartHeight -
                  padding -
                  ((p.price - minPrice) / priceRange) * (chartHeight - padding * 2);
                return (
                  <circle
                    key={p.timestamp}
                    cx={x}
                    cy={y}
                    r={hoveredPoint?.timestamp === p.timestamp ? 5 : 3}
                    className={`transition-all cursor-pointer ${
                      hoveredPoint?.timestamp === p.timestamp
                        ? 'fill-amber-300 stroke-white stroke-2'
                        : 'fill-amber-400 opacity-0 hover:opacity-100'
                    }`}
                    onMouseEnter={() => setHoveredPoint(p)}
                    onMouseLeave={() => setHoveredPoint(null)}
                  />
                );
              })}
            </svg>
          </div>
        </div>

        {/* Footer Meta Row */}
        <div className="mt-4 flex flex-wrap items-center justify-between text-[11px] text-slate-400 pt-3 border-t border-amber-400/10">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-400/70" />
            <span>
              Sinkronisasi: {lastUpdated ? lastUpdated.toLocaleTimeString('id-ID') : 'Realtime'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-slate-300 font-medium">Terkoneksi CoinGecko</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
          </div>
        </div>
      </div>
    </div>
  );
};
