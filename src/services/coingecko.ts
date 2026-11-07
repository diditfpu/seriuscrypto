// Service for CoinGecko API integration

const BASE_URL = '/api/market';

export interface CryptoPriceData {
  id: string;
  name: string;
  symbol: string;
  usd: number;
  idr: number;
  usd_24h_change: number;
  idr_24h_change: number;
  usd_24h_vol?: number;
  last_updated_at?: number;
  source?: 'live' | 'fallback';
}

export interface MarketChartPoint {
  timestamp: number;
  price: number;
}

// In-memory cache to prevent hitting CoinGecko demo rate limits
interface CacheEntry<T> {
  data: T;
  expiry: number;
}

const cache: { [key: string]: CacheEntry<any> } = {};
const CACHE_TTL_MS = 45000; // 45 seconds cache
const REQUEST_TIMEOUT_MS = 10000;

async function fetchWithTimeout(url: string) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    window.clearTimeout(timeout);
  }
}

function getCached<T>(key: string): T | null {
  const entry = cache[key];
  if (entry && Date.now() < entry.expiry) {
    return entry.data;
  }
  return null;
}

function setCache<T>(key: string, data: T, ttlMs = CACHE_TTL_MS): void {
  cache[key] = {
    data,
    expiry: Date.now() + ttlMs,
  };
}

export async function getCryptoPrices(): Promise<Record<string, CryptoPriceData>> {
  const cacheKey = 'crypto_prices_v2';
  const cached = getCached<Record<string, CryptoPriceData>>(cacheKey);
  if (cached) return cached;

  try {
    const url = `${BASE_URL}?type=prices`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) {
      throw new Error(`CoinGecko HTTP ${res.status}: ${res.statusText}`);
    }
    const data = await res.json();

    const coinMeta: Record<string, { name: string; symbol: string }> = {
      bitcoin: { name: 'Bitcoin', symbol: 'BTC' },
      ethereum: { name: 'Ethereum', symbol: 'ETH' },
      solana: { name: 'Solana', symbol: 'SOL' },
      binancecoin: { name: 'BNB', symbol: 'BNB' },
      ripple: { name: 'XRP', symbol: 'XRP' },
      dogecoin: { name: 'Dogecoin', symbol: 'DOGE' },
      cardano: { name: 'Cardano', symbol: 'ADA' },
      'avalanche-2': { name: 'Avalanche', symbol: 'AVAX' },
      chainlink: { name: 'Chainlink', symbol: 'LINK' },
    };

    const formatted = Object.entries(coinMeta).reduce<Record<string, CryptoPriceData>>(
      (prices, [id, meta]) => {
        prices[id] = {
          id,
          name: meta.name,
          symbol: meta.symbol,
          usd: data[id]?.usd ?? 0,
          idr: data[id]?.idr ?? 0,
          usd_24h_change: data[id]?.usd_24h_change ?? 0,
          idr_24h_change: data[id]?.idr_24h_change ?? 0,
          usd_24h_vol: data[id]?.usd_24h_vol,
          last_updated_at: data[id]?.last_updated_at,
          source: 'live',
        };
        return prices;
      },
      {},
    );

    setCache(cacheKey, formatted);
    return formatted;
  } catch (error) {
    console.warn('Using cached or fallback crypto prices:', error);
    if (cache[cacheKey]?.data) {
      return cache[cacheKey].data;
    }
    // Realistic fallback data if offline or rate limited
    return {
      bitcoin: {
        id: 'bitcoin',
        name: 'Bitcoin',
        symbol: 'BTC',
        usd: 86520,
        idr: 1419000000,
        usd_24h_change: 3.42,
        idr_24h_change: 3.51,
        usd_24h_vol: 38500000000,
        last_updated_at: Math.floor(Date.now() / 1000),
        source: 'fallback',
      },
      ethereum: {
        id: 'ethereum',
        name: 'Ethereum',
        symbol: 'ETH',
        usd: 2780,
        idr: 45600000,
        usd_24h_change: 2.15,
        idr_24h_change: 2.22,
        usd_24h_vol: 19500000000,
        last_updated_at: Math.floor(Date.now() / 1000),
        source: 'fallback',
      },
      solana: {
        id: 'solana',
        name: 'Solana',
        symbol: 'SOL',
        usd: 182.5,
        idr: 2990000,
        usd_24h_change: 5.78,
        idr_24h_change: 5.86,
        usd_24h_vol: 6100000000,
        last_updated_at: Math.floor(Date.now() / 1000),
      },
      binancecoin: { id: 'binancecoin', name: 'BNB', symbol: 'BNB', usd: 620, idr: 10000000, usd_24h_change: 0, idr_24h_change: 0, source: 'fallback' },
      ripple: { id: 'ripple', name: 'XRP', symbol: 'XRP', usd: 2.2, idr: 35000, usd_24h_change: 0, idr_24h_change: 0, source: 'fallback' },
      dogecoin: { id: 'dogecoin', name: 'Dogecoin', symbol: 'DOGE', usd: 0.18, idr: 2900, usd_24h_change: 0, idr_24h_change: 0, source: 'fallback' },
      cardano: { id: 'cardano', name: 'Cardano', symbol: 'ADA', usd: 0.65, idr: 10500, usd_24h_change: 0, idr_24h_change: 0, source: 'fallback' },
      'avalanche-2': { id: 'avalanche-2', name: 'Avalanche', symbol: 'AVAX', usd: 35, idr: 570000, usd_24h_change: 0, idr_24h_change: 0, source: 'fallback' },
      chainlink: { id: 'chainlink', name: 'Chainlink', symbol: 'LINK', usd: 18, idr: 290000, usd_24h_change: 0, idr_24h_change: 0, source: 'fallback' },
    };
  }
}

export async function getBtcMarketChart(days: number = 7): Promise<MarketChartPoint[]> {
  const cacheKey = `btc_chart_${days}`;
  const cached = getCached<MarketChartPoint[]>(cacheKey);
  if (cached) return cached;

  try {
    const url = `${BASE_URL}?type=chart&days=${days}`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) {
      throw new Error(`Chart fetch status: ${res.status}`);
    }
    const data = await res.json();
    if (Array.isArray(data.prices)) {
      const points: MarketChartPoint[] = data.prices.map(([timestamp, price]: [number, number]) => ({
        timestamp,
        price,
      }));
      setCache(cacheKey, points, 300000); // 5 min cache
      return points;
    }
    throw new Error('Invalid chart response format');
  } catch (error) {
    console.warn('Fallback chart points generated:', error);
    // Generate synthetic 7-day realistic chart points around current base price
    const basePrice = 85000;
    const now = Date.now();
    const step = (days * 24 * 3600 * 1000) / 28;
    const points: MarketChartPoint[] = [];
    let current = basePrice;
    for (let i = 28; i >= 0; i--) {
      const noise = (Math.sin(i * 0.8) + (Math.random() - 0.45)) * 1200;
      current += noise;
      points.push({
        timestamp: now - i * step,
        price: Math.max(70000, current),
      });
    }
    return points;
  }
}

export function formatUSD(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: value < 10 ? 2 : 0,
    maximumFractionDigits: value < 10 ? 2 : 0,
  }).format(value);
}

export function formatIDR(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}
