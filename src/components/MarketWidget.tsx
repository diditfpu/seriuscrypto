import { useState } from 'react';
import { Activity, BarChart3, Clock, Flame, RefreshCw, TrendingDown, TrendingUp } from 'lucide-react';
import {
  formatIDR,
  formatUSD,
  type CryptoPriceData,
  type MarketChartPoint,
} from '../services/coingecko';
import { useLanguage } from '../i18n/useLanguage';
import { localeFor } from '../i18n/language';

interface MarketWidgetProps {
  prices: Record<string, CryptoPriceData>;
  chartPoints: MarketChartPoint[];
  isLoading: boolean;
  onRefresh: () => void;
  lastUpdated: Date | null;
}

const COINS = [
  {
    id: 'bitcoin',
    label: 'BTC',
    name: 'Bitcoin',
    dot: 'bg-amber-400',
    activeClass: 'bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-bold shadow-sm',
  },
  {
    id: 'ethereum',
    label: 'ETH',
    name: 'Ethereum',
    dot: 'bg-cyan-400',
    activeClass: 'bg-cyan-400 text-slate-950 font-bold shadow-sm',
  },
  {
    id: 'solana',
    label: 'SOL',
    name: 'Solana',
    dot: 'bg-purple-400',
    activeClass: 'bg-purple-500 text-white font-bold shadow-sm',
  },
] as const;

export function MarketWidget({
  prices,
  chartPoints,
  isLoading,
  onRefresh,
  lastUpdated,
}: MarketWidgetProps) {
  const { language, t } = useLanguage();
  const [selectedCoin, setSelectedCoin] = useState<'bitcoin' | 'ethereum' | 'solana'>('bitcoin');
  const [currency, setCurrency] = useState<'USD' | 'IDR'>('USD');
  const [activePoint, setActivePoint] = useState<MarketChartPoint | null>(null);

  const currentCoin = prices[selectedCoin] || prices.bitcoin;
  const isPositive = (currentCoin?.usd_24h_change ?? 0) >= 0;

  const chartHeight = 130;
  const chartWidth = 560;
  const padding = 12;

  const validPrices = chartPoints.map((p) => p.price);
  const minPrice = validPrices.length ? Math.min(...validPrices) : 70000;
  const maxPrice = validPrices.length ? Math.max(...validPrices) : 95000;
  const priceRange = maxPrice - minPrice || 1;

  const polylineCoords =
    chartPoints.length >= 2
      ? chartPoints
          .map((p, i) => {
            const x = padding + (i / (chartPoints.length - 1)) * (chartWidth - padding * 2);
            const y =
              chartHeight -
              padding -
              ((p.price - minPrice) / priceRange) * (chartHeight - padding * 2);
            return `${x},${y}`;
          })
          .join(' ')
      : '';

  const areaCoords = polylineCoords
    ? `${padding},${chartHeight} ${polylineCoords} ${chartWidth - padding},${chartHeight}`
    : '';

  return (
    <div className="editorial-card-gold relative overflow-hidden rounded-3xl p-5 sm:p-7">
      {/* Subtle gold specular hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/50 to-transparent"
      />

      {!isLoading && prices.bitcoin && prices.bitcoin.source === 'fallback' && (
        <div className="mb-4 rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-3 py-2 text-xs text-amber-200">
          {t('market.fallback')}
        </div>
      )}

      {/* Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div className="flex items-center gap-1 rounded-xl border border-white/[0.08] bg-black/45 p-1">
          {COINS.map((coin) => (
            <button
              key={coin.id}
              type="button"
              onClick={() => setSelectedCoin(coin.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-colors ${
                selectedCoin === coin.id
                  ? coin.activeClass
                  : 'font-semibold text-slate-300 hover:bg-white/[0.05] hover:text-white'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  selectedCoin === coin.id ? 'bg-current opacity-80' : coin.dot
                }`}
              />
              {coin.name} ({coin.label})
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-xl border border-white/[0.08] bg-black/45 p-1 text-xs font-mono">
            {(['USD', 'IDR'] as const).map((unit) => (
              <button
                key={unit}
                type="button"
                onClick={() => setCurrency(unit)}
                className={`rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                  currency === unit
                    ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {unit}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            aria-label={t('market.refresh')}
            title={t('market.refreshTitle')}
            className="rounded-xl border border-amber-400/20 bg-white/[0.04] p-2 text-slate-300 transition-colors hover:border-amber-400/50 hover:text-amber-300 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin text-amber-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Price Row */}
      <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
            <Flame className="h-3 w-3 text-amber-400" />
            Live Spot Index • {currentCoin?.name || 'Bitcoin'}
          </span>

          <div className="mt-2.5 flex flex-wrap items-baseline gap-3">
            <span className="font-mono text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[2.75rem]">
              {currentCoin
                ? currency === 'USD'
                  ? formatUSD(currentCoin.usd)
                  : formatIDR(currentCoin.idr)
                : t('market.loadingPrice')}
            </span>

            {currentCoin && (
              <span
                className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-xs font-bold font-mono ${
                  isPositive
                    ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                    : 'border-rose-500/30 bg-rose-500/15 text-rose-300'
                }`}
              >
                {isPositive ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" />
                )}
                {isPositive ? '+' : ''}
                {currentCoin.usd_24h_change.toFixed(2)}% ({t('market.changeWindow')})
              </span>
            )}
          </div>
          <p className="mt-1 font-mono text-xs text-slate-400">
            {currency === 'USD'
              ? `≈ ${currentCoin ? formatIDR(currentCoin.idr) : '-'}`
              : `≈ ${currentCoin ? formatUSD(currentCoin.usd) : '-'}`}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 rounded-2xl border border-white/[0.08] bg-black/40 px-4 py-3 text-xs font-mono">
          <div>
            <span className="block font-sans text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              {t('market.volume')}
            </span>
            <span className="mt-0.5 block font-bold text-slate-100">
              {currentCoin?.usd_24h_vol ? formatUSD(currentCoin.usd_24h_vol) : '$32.4B'}
            </span>
          </div>
          <div>
            <span className="block font-sans text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              {t('market.feed')}
            </span>
            <span className="mt-0.5 inline-flex items-center gap-1.5 font-bold text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              ACTIVE
            </span>
          </div>
        </div>
      </div>

      {/* 7-Day Sparkline */}
      <div className="mt-6 border-t border-white/[0.08] pt-4">
        <div className="mb-2.5 flex items-center justify-between text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
            <BarChart3 className="h-3.5 w-3.5 text-amber-400" />
            {t('market.trend')}
          </span>
          {activePoint ? (
            <span className="rounded-lg border border-amber-400/35 bg-amber-400/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-300">
              {new Date(activePoint.timestamp).toLocaleDateString(localeFor(language), {
                day: 'numeric',
                month: 'short',
              })}{' '}
              — {formatUSD(activePoint.price)}
            </span>
          ) : (
            <span className="font-mono text-[11px] text-slate-500">{t('market.chartHint')}</span>
          )}
        </div>

        <div className="relative h-[130px] w-full overflow-hidden rounded-2xl border border-amber-400/15 bg-black/40 p-2">
          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            className="h-full w-full overflow-visible"
            preserveAspectRatio="none"
            role="img"
            aria-label={t('market.chartAria')}
          >
            <defs>
              <linearGradient id="btcSparkGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
              </linearGradient>
            </defs>
            <line
              x1="0"
              y1={chartHeight / 2}
              x2={chartWidth}
              y2={chartHeight / 2}
              stroke="rgba(251,191,36,0.1)"
              strokeDasharray="4 4"
            />
            {areaCoords && <polygon points={areaCoords} fill="url(#btcSparkGradient)" />}
            {polylineCoords && (
              <polyline
                fill="none"
                stroke="#fbbf24"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polylineCoords}
              />
            )}
            {chartPoints.map((p, i) => {
              const x = padding + (i / (chartPoints.length - 1)) * (chartWidth - padding * 2);
              const y =
                chartHeight -
                padding -
                ((p.price - minPrice) / priceRange) * (chartHeight - padding * 2);
              const isSelected = activePoint?.timestamp === p.timestamp;
              return (
                <circle
                  key={p.timestamp}
                  cx={x}
                  cy={y}
                  r={isSelected ? 5 : 4}
                  className={`cursor-pointer ${
                    isSelected ? 'fill-amber-300 stroke-white stroke-2' : 'fill-transparent'
                  }`}
                  onMouseEnter={() => setActivePoint(p)}
                  onMouseLeave={() => setActivePoint(null)}
                  onClick={() => setActivePoint(p)}
                />
              );
            })}
          </svg>
        </div>
      </div>

      {/* Footer Meta */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-amber-400/70" />
          {t('market.sync')} {lastUpdated ? lastUpdated.toLocaleTimeString(localeFor(language)) : t('market.realtime')}
        </span>
        <span className="inline-flex items-center gap-1.5 text-slate-300 font-medium">
          <Activity className="h-3.5 w-3.5 text-emerald-400" />
          Data via CoinGecko
        </span>
      </div>
    </div>
  );
}
