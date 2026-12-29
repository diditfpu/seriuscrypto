import type { CryptoPriceData } from '../services/coingecko';
import { formatUSD } from '../services/coingecko';
import { useLanguage } from '../i18n/useLanguage';

interface MarketTickerProps {
  btcData?: CryptoPriceData;
  prices: Record<string, CryptoPriceData>;
  isLive: boolean;
}

const TICKER_IDS = [
  'bitcoin',
  'ethereum',
  'solana',
  'binancecoin',
  'ripple',
  'dogecoin',
  'cardano',
  'avalanche-2',
  'chainlink',
] as const;

export function MarketTicker({ btcData, prices, isLive }: MarketTickerProps) {
  const { t } = useLanguage();
  const tickerCoins = TICKER_IDS.map((id) => prices[id]).filter(
    (coin): coin is CryptoPriceData => Boolean(coin),
  );
  const usdIdrRate = btcData && btcData.usd > 0 ? btcData.idr / btcData.usd : 0;

  const items = [
    ...(usdIdrRate > 0
      ? [{ label: 'USD/IDR', value: `Rp${Math.round(usdIdrRate).toLocaleString('id-ID')}`, change: undefined }]
      : []),
    ...tickerCoins.map((coin) => ({
      label: coin.symbol,
      value: formatUSD(coin.usd),
      change: coin.usd_24h_change,
    })),
  ];

  if (items.length === 0) {
    return (
      <div className="border-b border-white/[0.06] bg-[#0a0c10] py-1.5 px-4 text-[11px] font-mono text-slate-500">
        <div className="mx-auto flex max-w-6xl items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          <span>{t('loading.market')}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="market-ticker border-b border-white/[0.06] bg-[#0a0c10]" aria-label={t('market.tickerAria')}>
      <div className="flex items-center">
        <div className="hidden sm:flex shrink-0 items-center gap-1.5 border-r border-white/[0.08] bg-[#0a0c10] px-3 py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 z-10">
          <span className={`h-1.5 w-1.5 rounded-full ${isLive ? 'bg-emerald-400' : 'bg-amber-400'}`} />
          <span>{isLive ? 'LIVE' : 'SYNC'}</span>
        </div>
        <div className="overflow-hidden flex-1">
          <div className="market-ticker__track flex w-max items-center gap-6 py-1.5 px-4">
            {[...items, ...items].map((item, idx) => (
              <span
                key={`${item.label}-${idx}`}
                className="inline-flex items-center gap-1.5 whitespace-nowrap text-[11px] font-mono"
              >
                <span className="font-bold text-amber-300">{item.label}</span>
                <span className="text-slate-200">{item.value}</span>
                {item.change !== undefined && (
                  <span className={item.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                    {item.change >= 0 ? '+' : ''}
                    {item.change.toFixed(2)}%
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
