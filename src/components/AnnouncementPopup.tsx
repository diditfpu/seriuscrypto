import { useEffect, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { getActivePopup, type PopupSettings } from '../services/popup';

const SESSION_KEY = 'seriuscrypto-popup-seen';

export function AnnouncementPopup() {
  const [popup, setPopup] = useState<PopupSettings | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY) === 'true') return;

    let isMounted = true;
    getActivePopup()
      .then((activePopup) => {
        if (isMounted && activePopup?.headline) {
          setPopup(activePopup);
          setIsOpen(true);
          sessionStorage.setItem(SESSION_KEY, 'true');
        }
      })
      .catch((error: unknown) => console.error('Popup fetch error:', error));

    return () => {
      isMounted = false;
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
          className="absolute right-3 top-3 z-10 rounded-full bg-slate-950/80 p-2 text-slate-300 hover:text-amber-300"
        >
          <X className="h-4 w-4" />
        </button>
        {popup.image_url && <img src={popup.image_url} alt="" className="max-h-64 w-full object-cover" />}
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
