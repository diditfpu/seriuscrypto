import React, { useEffect } from 'react';
import { Camera, ExternalLink, Flame, Sparkles } from 'lucide-react';

declare global {
  interface Window {
    instgrm?: {
      Embeds: {
        process: () => void;
      };
    };
  }
}

type InstagramPost = {
  url: string;
};

const instagramPosts: InstagramPost[] = [
  {
    url: 'https://www.instagram.com/p/DfIlLuZk3Tz/',
  },
  {
    url: 'https://www.instagram.com/p/DfGAIVdk3Al/?srtk=MzRlODBiNWFlZA==',
  },
  {
    url: 'https://www.instagram.com/p/DfEz7cKmuFT/',
  },
];

export const GeopoliticsInsight: React.FC = () => {
  useEffect(() => {
    const processEmbeds = () => {
      window.instgrm?.Embeds.process();
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.instagram.com/embed.js"]',
    );

    if (existingScript) {
      processEmbeds();
      return;
    }

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.instagram.com/embed.js';
    script.onload = processEmbeds;
    document.body.appendChild(script);
  }, []);

  return (
    <section id="insights" className="w-full pt-10 pb-16 scroll-mt-24">
      <div className="flex flex-col items-center text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full ios-glass-subtle border border-amber-400/30 text-amber-300 text-xs font-semibold mb-3">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          Peringkat engagement tertinggi
        </div>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
          Trending Insights{' '}
          <span className="bg-gradient-to-r from-amber-400 via-orange-300 to-amber-500 bg-clip-text text-transparent">
            Pilihan Komunitas
          </span>
        </h2>
        <p className="mt-2 text-sm sm:text-base text-slate-400 max-w-xl">
          Rangkuman postingan terpopuler seputar finansial, pasar global, dan geopolitik pilihan netizen.
        </p>
      </div>

      <div className="relative ios-glass rounded-[32px] p-5 sm:p-8 border border-white/15 overflow-hidden">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-5 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-400" />
              <h3 className="text-lg sm:text-xl font-extrabold text-white">
                Top 3 Postingan Terpopuler
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Diurutkan berdasarkan engagement tertinggi
            </p>
          </div>
          <a
            href="https://www.instagram.com/seriuscryptoid/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200 transition-colors"
          >
            <Camera className="w-4 h-4" />
            Lihat profil
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-4">
          {instagramPosts.map((post, index) => (
            <article
              key={post.url}
              className="min-w-0 flex flex-col rounded-2xl bg-black/25 border border-white/10 overflow-hidden hover:border-amber-400/30 transition-colors"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Peringkat #{String(index + 1).padStart(2, '0')}
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  0{index + 1}
                </span>
              </div>

              {post.url ? (
                <div className="instagram-embed-shell flex-1 bg-white flex justify-center">
                  <blockquote
                    className="instagram-media !m-0 !w-full !max-w-full !min-w-0"
                    data-instgrm-permalink={post.url}
                    data-instgrm-version="14"
                  />
                </div>
              ) : (
                <div className="flex-1 min-h-[360px] flex flex-col items-center justify-center text-center px-6 py-10">
                  <div className="w-12 h-12 rounded-2xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center mb-4">
                    <Camera className="w-6 h-6 text-amber-300" />
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed mt-2">
                    Postingan pilihan akan ditampilkan di sini.
                  </p>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
