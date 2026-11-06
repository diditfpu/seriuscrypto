import { useEffect, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { getActivePopup, type PopupSettings } from '../services/popup';

const SESSION_KEY = 'seriuscrypto-popup-seen';

function getPopupImageUrl(url: string) {
  if (!url.includes('/storage/v1/object/public/')) return url;
  const optimizedPath = url.replace('/storage/v1/object/public/', '/storage/v1/render/image/public/');
  return `${optimizedPath}${optimizedPath.includes('?') ? '&' : '?'}width=640&quality=60`;
}

export function AnnouncementPopup() {
  const [popup, setPopup] = useState<PopupSettings | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY) === 'true') return;

    let isMounted = true;
    const timer = window.setTimeout(() => {
      getActivePopup()
        .then((activePopup) => {
          if (isMounted && activePopup?.headline) {
            setPopup(activePopup);
            setIsOpen(true);
            sessionStorage.setItem(SESSION_KEY, 'true');
          }
        })
        .catch((error: unknown) => console.error('Popup fetch error:', error));
    }, 5000);

    return () => {
      isMounted = false;
      window.clearTimeout(timer);
    };
  }, []);

  if (!isOpen || !popup) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="ios-glass relative w-full max-w-md overflow-hidden rounded-3xl border border-amber-400/30 shadow-2xl shadow-black/70">
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-label="Tutup popup"
          title="Tutup popup"
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/80 bg-slate-950/95 text-white shadow-[0_4px_18px_rgba(0,0,0,0.8)] ring-2 ring-black/60 transition hover:border-amber-300 hover:bg-slate-900 hover:text-amber-300 focus:outline-none focus:ring-4 focus:ring-amber-300/60"
        >
          <X className="h-5 w-5 stroke-[2.5]" />
        </button>
        {popup.image_url && <PopupImage url={popup.image_url} />}
        <div className="p-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-300">Info SeriusCryptoID</p>
          <h2 className="mt-3 text-2xl font-bold leading-tight text-white">{popup.headline}</h2>
          {popup.target_url && (
            <a
              href={popup.target_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-sm font-bold text-slate-950 hover:bg-amber-300"
            >
              Selengkapnya <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function PopupImage({ url }: { url: string }) {
  const [src, setSrc] = useState(getPopupImageUrl(url));

  return (
    <img
      src={src}
      alt=""
      width="640"
      height="360"
      loading="lazy"
      fetchPriority="low"
      decoding="async"
      onError={() => {
        if (src !== url) setSrc(url);
      }}
      className="aspect-video max-h-64 w-full object-cover"
    />
  );
}
