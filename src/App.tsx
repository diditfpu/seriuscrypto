import { lazy, Suspense, useState, useEffect, useCallback } from 'react';
import { DynamicIsland } from './components/DynamicIsland';
import { HeroBranding } from './components/HeroBranding';
import { LatestNews } from './components/LatestNews';
const AnimatedBackground = lazy(() => import('./components/AnimatedBackground').then(m => ({ default: m.AnimatedBackground })));
const AnnouncementPopup = lazy(() => import('./components/AnnouncementPopup').then(m => ({ default: m.AnnouncementPopup })));
const SocialHub = lazy(() => import('./components/SocialHub').then(m => ({ default: m.SocialHub })));
const IOSDock = lazy(() => import('./components/IOSDock').then(m => ({ default: m.IOSDock })));
const BtcWidget = lazy(() => import('./components/BtcWidget').then(m => ({ default: m.BtcWidget })));
const Footer = lazy(() => import('./components/Footer').then(m => ({ default: m.Footer })));
const SeoPage = lazy(() => import('./components/SeoPage').then((module) => ({ default: module.SeoPage })));
const AdminPage = lazy(() => import('./components/AdminPage').then((module) => ({ default: module.AdminPage })));
const ArticlePage = lazy(() => import('./components/ArticlePage').then((module) => ({ default: module.ArticlePage })));
import {
  getCryptoPrices,
  getBtcMarketChart,
  type CryptoPriceData,
  type MarketChartPoint,
} from './services/coingecko';

export function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/admin') {
    return <Suspense fallback={<PageLoading />}><AdminPage /></Suspense>;
  }
  if (path.startsWith('/news/')) {
    return <Suspense fallback={<PageLoading />}><ArticlePage slug={decodeURIComponent(path.slice('/news/'.length))} /></Suspense>;
  }
  if (path.startsWith('/n/')) {
    return <Suspense fallback={<PageLoading />}><ArticlePage slug={decodeURIComponent(path.slice('/n/'.length))} isShortLink /></Suspense>;
  }
  if (path === '/news' || path === '/about') {
    return <Suspense fallback={<PageLoading />}><SeoPage type={path.slice(1) as 'news' | 'about'} /></Suspense>;
  }
  return <HomeApp />;
}

function PageLoading() {
  return (
    <div className="page-loading" role="status" aria-live="polite">
      <div className="page-loading__mark">
        <img src="/logo.jpg" alt="" width="64" height="64" />
      </div>
      <p>SeriusCryptoID</p>
      <span>Menyiapkan halaman...</span>
    </div>
  );
}

function HomeApp() {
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
      setIsLive(!Object.values(priceData).some((price) => price.source === 'fallback'));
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
      <Suspense fallback={null}>
        <AnimatedBackground />
      </Suspense>

      {/* Dynamic Island Header */}
      <DynamicIsland
        btcData={prices.bitcoin}
        prices={prices}
        isLive={isLive}
      />

      {/* Main Container */}
      <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-12 pb-16">
        {/* Brand & Hero Section */}
        <div id="top">
          <HeroBranding />
        </div>

        {/* Latest published newsroom stories */}
        <LatestNews />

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

          <Suspense fallback={<div className="h-64 rounded-2xl animate-pulse bg-white/5" />}>
            <BtcWidget
              prices={prices}
              chartPoints={chartPoints}
              isLoading={isLoading}
              onRefresh={fetchData}
              lastUpdated={lastUpdated}
            />
          </Suspense>
        </section>

        {/* Social Media Ecosystem Section */}
        <Suspense fallback={<div className="h-64 rounded-2xl animate-pulse bg-white/5" />}>
          <SocialHub />
        </Suspense>

      </main>

      {/* Footer */}
      <div className="relative z-10">
        <Suspense fallback={null}>
          <Footer />
        </Suspense>
      </div>

      {/* Floating iOS Glass Dock */}
      <Suspense fallback={null}>
        <IOSDock />
      </Suspense>
      <Suspense fallback={null}>
        <AnnouncementPopup />
      </Suspense>
    </div>
  );
}

export default App;
