import { useState, useEffect, useCallback } from 'react';
import { DynamicIsland } from './components/DynamicIsland';
import { HeroBranding } from './components/HeroBranding';
import { BtcWidget } from './components/BtcWidget';
import { SocialHub } from './components/SocialHub';
import { GeopoliticsInsight } from './components/GeopoliticsInsight';
import { Footer } from './components/Footer';
import { IOSDock } from './components/IOSDock';
import { AnimatedBackground } from './components/AnimatedBackground';
import {
  getCryptoPrices,
  getBtcMarketChart,
  type CryptoPriceData,
  type MarketChartPoint,
} from './services/coingecko';

export function App() {
  const [prices, setPrices] = useState<Record<string, CryptoPriceData>>({});
  const [chartPoints, setChartPoints] = useState<MarketChartPoint[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLive, setIsLive] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [priceData, chartData] = await Promise.all([
        getCryptoPrices(),
        getBtcMarketChart(7),
      ]);
      setPrices(priceData);
      setChartPoints(chartData);
      setLastUpdated(new Date());
      setIsLive(true);
    } catch (err) {
      console.error('Data fetch error:', err);
      setIsLive(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial fetch and 60-second periodic refresh
  useEffect(() => {
    fetchData();
    const interval = setInterval(() => {
      fetchData();
    }, 60000);

    return () => clearInterval(interval);
  }, [fetchData]);

  return (
    <div className="relative isolate min-h-screen bg-[#08090c] text-slate-100 selection:bg-amber-500/30 selection:text-amber-200">
      {/* Dynamic Animated Background with Floating Crypto & Macro Icons */}
      <AnimatedBackground />

      {/* Dynamic Island Header */}
      <DynamicIsland
        btcData={prices.bitcoin}
        prices={prices}
        isLive={isLive}
      />

      <nav
        aria-label="Navigasi utama"
        className="relative z-20 mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-5 gap-y-2 px-4 pb-4 pt-2 text-xs font-semibold text-slate-400 sm:gap-x-8 sm:text-sm"
      >
        <a href="#top" className="transition-colors hover:text-amber-300">Beranda</a>
        <a href="#market" className="transition-colors hover:text-amber-300">Market Crypto</a>
        <a href="#socials" className="transition-colors hover:text-amber-300">Media Sosial</a>
        <a href="#insights" className="transition-colors hover:text-amber-300">Insight Geopolitik</a>
      </nav>

      {/* Main Container */}
      <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-12 pb-16">
        {/* Brand & Hero Section */}
        <div id="top">
          <HeroBranding />
        </div>

        {/* Realtime Bitcoin & Crypto Tracker Section */}
        <section id="market" className="scroll-mt-24">
          <div className="text-center sm:text-left mb-4">
            <h3 className="text-xs font-mono uppercase tracking-widest text-amber-400 font-semibold flex items-center gap-1.5 justify-center sm:justify-start">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
              Live Market Intelligence
            </h3>
            <p className="text-xl sm:text-2xl font-bold text-white mt-0.5">
              Data Pasar Bitcoin & Aset Utama Realtime
            </p>
          </div>

          <BtcWidget
            prices={prices}
            chartPoints={chartPoints}
            isLoading={isLoading}
            onRefresh={fetchData}
            lastUpdated={lastUpdated}
          />
        </section>

        {/* Social Media Ecosystem Section */}
        <SocialHub />

        {/* Geopolitics & Crypto Insights (Coming Soon) */}
        <GeopoliticsInsight />
      </main>

      {/* Footer */}
      <div className="relative z-10">
        <Footer />
      </div>

      {/* Floating iOS Glass Dock */}
      <IOSDock />
    </div>
  );
}

export default App;
