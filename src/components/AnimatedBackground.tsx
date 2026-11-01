import React from 'react';
import {
  Globe2,
  TrendingUp,
  Shield,
  Landmark,
  Hexagon,
  Sparkles
} from 'lucide-react';

export const AnimatedBackground: React.FC = () => {
  return (
    <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none">
      {/* Carbon Grid Pattern matching the logo background */}
      <div className="absolute inset-0 bg-grid-pattern opacity-60"></div>

      {/* Ambient Luxury Gold & Amber Glows */}
      <div className="absolute top-[-12%] left-[-8%] w-[45vw] h-[45vw] rounded-full bg-amber-500/12 blur-[140px] animate-pulse-glow"></div>
      <div className="absolute top-[25%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-yellow-600/10 blur-[150px] animate-pulse-glow" style={{ animationDelay: '3s' }}></div>
      <div className="absolute bottom-[-10%] left-[15%] w-[45vw] h-[45vw] rounded-full bg-amber-600/10 blur-[130px] animate-pulse-glow" style={{ animationDelay: '5s' }}></div>
      <div className="absolute top-[60%] left-[5%] w-[30vw] h-[30vw] rounded-full bg-orange-500/8 blur-[120px]"></div>

      {/* Floating Animated Icons & Symbols */}

      {/* 1. Top Left: Bitcoin Symbol */}
      <div className="absolute top-[12%] left-[8%] animate-float-slow opacity-25 hover:opacity-50 transition-opacity">
        <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-400/25 backdrop-blur-md flex items-center justify-center text-amber-300 shadow-lg shadow-amber-500/10">
          <span className="font-mono text-2xl font-black">₿</span>
        </div>
      </div>

      {/* 2. Top Right: Hexagonal Logo Shield */}
      <div
        className="absolute top-[15%] right-[10%] animate-float-reverse opacity-20 hover:opacity-45 transition-opacity"
        style={{ animationDelay: '2s' }}
      >
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400/15 to-yellow-600/10 border border-amber-300/30 backdrop-blur-md flex items-center justify-center text-amber-300 shadow-xl shadow-amber-500/10">
          <Hexagon className="w-8 h-8 text-amber-400 stroke-[1.5]" />
        </div>
      </div>

      {/* 3. Middle Left: Geopolitics Globe */}
      <div
        className="absolute top-[38%] left-[4%] animate-float-diagonal opacity-20"
        style={{ animationDelay: '1.5s' }}
      >
        <div className="w-13 h-13 p-3.5 rounded-2xl bg-white/[0.04] border border-amber-400/20 backdrop-blur-md flex items-center justify-center text-amber-200/80 shadow-lg">
          <Globe2 className="w-7 h-7" />
        </div>
      </div>

      {/* 4. Middle Right: Ethereum Diamond */}
      <div
        className="absolute top-[42%] right-[6%] animate-float-slow opacity-25"
        style={{ animationDelay: '4s' }}
      >
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-400/20 backdrop-blur-md flex items-center justify-center text-amber-300 shadow-lg">
          <span className="font-mono text-xl font-bold">Ξ</span>
        </div>
      </div>

      {/* 5. Center-Left Floating: Central Bank / Macro Pillar */}
      <div
        className="absolute top-[58%] left-[9%] animate-float-reverse opacity-20"
        style={{ animationDelay: '3.5s' }}
      >
        <div className="w-11 h-11 p-2.5 rounded-2xl bg-white/[0.03] border border-amber-400/15 backdrop-blur-sm flex items-center justify-center text-amber-300/70">
          <Landmark className="w-6 h-6" />
        </div>
      </div>

      {/* 6. Center-Right Floating: Market Candlestick / Trends */}
      <div
        className="absolute top-[62%] right-[11%] animate-float-diagonal opacity-25"
        style={{ animationDelay: '2.5s' }}
      >
        <div className="w-12 h-12 p-3 rounded-2xl bg-amber-500/10 border border-amber-400/20 backdrop-blur-md flex items-center justify-center text-amber-400 shadow-lg">
          <TrendingUp className="w-6 h-6" />
        </div>
      </div>

      {/* 7. Lower Left: Sovereign Security Shield */}
      <div
        className="absolute top-[78%] left-[7%] animate-float-slow opacity-20"
        style={{ animationDelay: '5s' }}
      >
        <div className="w-13 h-13 p-3.5 rounded-2xl bg-white/[0.04] border border-amber-400/20 backdrop-blur-sm flex items-center justify-center text-amber-300/80">
          <Shield className="w-6 h-6" />
        </div>
      </div>

      {/* 8. Lower Right: Solana Symbol */}
      <div
        className="absolute top-[82%] right-[8%] animate-float-reverse opacity-25"
        style={{ animationDelay: '1s' }}
      >
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-400/20 backdrop-blur-md flex items-center justify-center text-amber-300">
          <span className="font-mono text-base font-extrabold tracking-tighter">◎</span>
        </div>
      </div>

      {/* 9. Floating Golden Bokeh Micro Orbs */}
      <div className="absolute top-[22%] left-[28%] w-2 h-2 rounded-full bg-amber-400/40 animate-ping" style={{ animationDuration: '4s' }}></div>
      <div className="absolute top-[35%] right-[25%] w-2.5 h-2.5 rounded-full bg-yellow-300/50 blur-[1px] animate-pulse" style={{ animationDuration: '3s' }}></div>
      <div className="absolute top-[70%] left-[32%] w-2 h-2 rounded-full bg-amber-400/40 animate-ping" style={{ animationDuration: '6s' }}></div>
      <div className="absolute top-[85%] right-[30%] w-3 h-3 rounded-full bg-amber-300/30 blur-[1px] animate-pulse" style={{ animationDuration: '5s' }}></div>
      <div className="absolute top-[50%] left-[50%] -translate-x-1/2 w-2 h-2 rounded-full bg-amber-200/30 animate-ping" style={{ animationDuration: '7s' }}></div>

      {/* Subtle Floating Sparkles */}
      <div className="absolute top-[18%] left-[45%] text-amber-400/20 animate-float-slow" style={{ animationDelay: '3s' }}>
        <Sparkles className="w-5 h-5" />
      </div>
      <div className="absolute top-[68%] right-[40%] text-amber-400/20 animate-float-reverse" style={{ animationDelay: '4.5s' }}>
        <Sparkles className="w-4 h-4" />
      </div>
    </div>
  );
};

