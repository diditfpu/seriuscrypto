import type { ReactNode } from 'react';
import { MarketTicker } from '../components/MarketTicker';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { FestiveSnow } from '../components/FestiveSnow';
import type { CryptoPriceData } from '../services/coingecko';

interface EditorialLayoutProps {
  children: ReactNode;
  prices: Record<string, CryptoPriceData>;
  btcData?: CryptoPriceData;
  isLive: boolean;
}

export function EditorialLayout({ children, prices, btcData, isLive }: EditorialLayoutProps) {
  return (
    <div className="min-h-screen text-slate-100 flex flex-col">
      <FestiveSnow />
      <MarketTicker btcData={btcData} prices={prices} isLive={isLive} />
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
      <Footer />
    </div>
  );
}
