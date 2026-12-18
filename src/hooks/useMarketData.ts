import { useCallback, useEffect, useState } from 'react';
import {
  getBtcMarketChart,
  getCryptoPrices,
  type CryptoPriceData,
  type MarketChartPoint,
} from '../services/coingecko';

interface UseMarketDataOptions {
  includeChart?: boolean;
  refreshIntervalMs?: number;
}

export function useMarketData(options: UseMarketDataOptions = {}) {
  const { includeChart = false, refreshIntervalMs = 60000 } = options;
  const [prices, setPrices] = useState<Record<string, CryptoPriceData>>({});
  const [chartPoints, setChartPoints] = useState<MarketChartPoint[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLive, setIsLive] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      const [priceData, chartData] = await Promise.all([
        getCryptoPrices(),
        includeChart ? getBtcMarketChart(7) : Promise.resolve<MarketChartPoint[]>([]),
      ]);
      setPrices(priceData);
      if (includeChart) setChartPoints(chartData);
      setLastUpdated(new Date());
      setIsLive(!Object.values(priceData).some((p) => p.source === 'fallback'));
    } catch (err) {
      console.error('Market data fetch error:', err);
      setIsLive(false);
    } finally {
      setIsLoading(false);
    }
  }, [includeChart]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [priceData, chartData] = await Promise.all([
          getCryptoPrices(),
          includeChart ? getBtcMarketChart(7) : Promise.resolve<MarketChartPoint[]>([]),
        ]);
        if (!active) return;
        setPrices(priceData);
        if (includeChart) setChartPoints(chartData);
        setLastUpdated(new Date());
        setIsLive(!Object.values(priceData).some((p) => p.source === 'fallback'));
      } catch (err) {
        console.error('Market data fetch error:', err);
        if (active) setIsLive(false);
      }
    };

    void load();
    const interval = window.setInterval(() => {
      void load();
    }, refreshIntervalMs);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [includeChart, refreshIntervalMs]);

  return {
    prices,
    btcData: prices.bitcoin,
    chartPoints,
    isLoading,
    isLive,
    lastUpdated,
    refresh,
  };
}
