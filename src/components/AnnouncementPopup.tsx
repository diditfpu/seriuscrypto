import { useEffect, useState } from 'react';
import { ArrowUpRight, Sparkles, X } from 'lucide-react';
import { getActivePopup, type PopupSettings } from '../services/popup';
import { getOptimizedImageUrl } from '../lib/media';
import { isSafeHttpUrl } from '../lib/richText';
import { useLanguage } from '../i18n/useLanguage';
import { useTranslatedText } from '../hooks/useTranslatedContent';

const SESSION_KEY = 'seriuscrypto-popup-seen';

function getPopupImageUrl(url: string) {
  if (!url.includes('/storage/v1/object/public/')) return url;
  return getOptimizedImageUrl(url, 640, 65);
}

function preloadImage(src: string): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    const timer = window.setTimeout(() => resolve(false), 3500);
    img.onload = () => {
      window.clearTimeout(timer);
      resolve(true);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(false);
    };
    img.src = src;
  });
}

async function resolveReadyImage(url: string | null): Promise<string | null> {
  if (!url) return null;
  const optimized = getPopupImageUrl(url);
  if (await preloadImage(optimized)) return optimized;
  if (optimized !== url && (await preloadImage(url))) return url;
  return null;
}

export function AnnouncementPopup() {
  const [popup, setPopup] = useState<PopupSettings | null>(null);
  const [readyImageSrc, setReadyImageSrc] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useLanguage();
  const translatedHeadline = useTranslatedText(popup?.headline || '');

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY) === 'true') return;

    let isMounted = true;
    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          const activePopup = await getActivePopup();
          if (!isMounted || !activePopup?.headline) return;
          // Preload banner image BEFORE revealing the popup so text never glitches or jumps
          const resolvedSrc = await resolveReadyImage(activePopup.image_url);
          if (!isMounted) return;
          setPopup(activePopup);
          setReadyImageSrc(resolvedSrc);
          setIsOpen(true);
          sessionStorage.setItem(SESSION_KEY, 'true');
        } catch (error: unknown) {
          console.error('Popup fetch error:', error);
        }
      })();
    }, 4500);

    return () => {
      isMounted = false;
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  if (!isOpen || !popup) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="popup-headline"
      onClick={() => setIsOpen(false)}
      className="popup-backdrop-in fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-3 sm:items-center sm:p-4"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="popup-card-in editorial-card-gold relative w-full max-w-md overflow-hidden rounded-3xl"
      >
        {/* Top gold specular hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-amber-300/70 to-transparent"
        />

        {/* Close Button */}
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-label={t('popup.close')}
          title={t('popup.close')}
          className="absolute right-3 top-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#0a0c12]/90 text-slate-200 transition-colors hover:border-amber-400 hover:text-amber-300"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Preloaded Banner Image — zero flicker / zero layout jump */}
        {readyImageSrc && (
          <div className="relative aspect-video w-full overflow-hidden bg-black/50">
            <img
              src={readyImageSrc}
              alt={translatedHeadline.text}
              width={640}
              height={360}
              decoding="sync"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#101218] via-[#101218]/60 to-transparent" />
            <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-[#0a0c12]/90 px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-amber-300">
              <Sparkles className="h-3 w-3 text-amber-400" />
              {t('article.info')}
            </span>
          </div>
        )}

        {/* Body */}
        <div className="p-5 sm:p-6">
          {!readyImageSrc && (
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-400/10 px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-amber-300">
              <Sparkles className="h-3 w-3 text-amber-400" />
              {t('article.info')}
            </span>
          )}

          <h2
            id="popup-headline"
            className="text-lg font-extrabold leading-snug tracking-tight text-white sm:text-xl"
          >
            {translatedHeadline.text}
          </h2>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center">
            {isSafeHttpUrl(popup.target_url) && (
              <a
                href={popup.target_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsOpen(false)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-[0_8px_20px_-6px_rgba(245,158,11,0.55)] transition-transform hover:scale-[1.01] active:scale-[0.99]"
              >
                <span>{t('popup.more')}</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className={`rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-300 transition-colors hover:border-white/20 hover:text-white ${
                isSafeHttpUrl(popup.target_url) ? 'sm:w-auto' : 'w-full'
              }`}
            >
              {t('popup.later')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
