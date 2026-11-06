import React from 'react';
import {
  Home,
  Activity,
  Share2,
  Newspaper,
  ChevronUp
} from 'lucide-react';

export const IOSDock: React.FC = () => {
  const isHomePage = window.location.pathname === '/';

  const scrollTo = (id: string) => {
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const homeDockItem = {
    id: 'top',
    label: 'Beranda',
    icon: Home,
    action: () => {
      if (isHomePage) scrollTo('top');
      else window.location.href = '/';
    },
  };

  const dockItems = [
    homeDockItem,
    ...(isHomePage
      ? [
    {
      id: 'latest-news',
      label: 'Berita Terbaru',
      icon: Newspaper,
      action: () => scrollTo('latest-news'),
    },
    {
      id: 'market',
      label: 'Harga Bitcoin',
      icon: Activity,
      action: () => scrollTo('market'),
    },
    {
      id: 'socials',
      label: 'Media Sosial',
      icon: Share2,
      action: () => scrollTo('socials'),
    },
        ]
      : []),
  ];

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 flex justify-center px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pointer-events-none">
      <nav
        aria-label="iOS Floating Navigation Dock"
        className="pointer-events-auto max-w-full overflow-x-auto ios-glass-dock rounded-[22px] p-1.5 sm:p-2 flex items-center gap-1 sm:gap-2.5 shadow-2xl transition-all duration-300"
      >
        {dockItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={item.action}
              title={item.label}
              className="group relative w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-xl sm:rounded-2xl bg-white/5 hover:bg-white/15 border border-amber-400/10 hover:border-amber-400/40 flex items-center justify-center text-slate-300 hover:text-white transition-all duration-200 hover:-translate-y-1 hover:scale-105 active:scale-95"
            >
              <Icon className="w-5 h-5 group-hover:text-amber-300 transition-colors" />

              {/* iOS Tooltip Pill */}
              <span className="absolute -top-10 scale-0 group-hover:scale-100 transition-all duration-150 origin-bottom px-2.5 py-1 rounded-lg bg-slate-950 text-amber-200 text-[10px] font-semibold tracking-wide whitespace-nowrap border border-amber-400/30 shadow-lg pointer-events-none">
                {item.label}
              </span>

              {/* Active tiny bottom dot */}
              <span className="absolute bottom-1 w-1 h-1 rounded-full bg-amber-400/0 group-hover:bg-amber-400 transition-colors"></span>
            </button>
          );
        })}

        <div className="w-[1px] h-6 bg-amber-400/20 mx-0.5 sm:mx-1"></div>

        {/* Scroll to Top Mini Button */}
        <button
          onClick={() => scrollTo('top')}
          title="Kembali ke atas"
          className="w-8 h-11 sm:h-12 rounded-xl text-slate-400 hover:text-amber-300 hover:bg-white/10 flex items-center justify-center transition-all"
        >
          <ChevronUp className="w-4 h-4" />
        </button>
      </nav>
    </div>
  );
};
