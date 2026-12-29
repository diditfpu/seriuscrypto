import { ShieldCheck } from 'lucide-react';
import logoImg from '../assets/logo.jpg';
import { useLanguage } from '../i18n/useLanguage';

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="mt-16 border-t border-white/[0.08] bg-[#0a0c10] text-slate-400">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <a href="/" className="inline-flex items-center gap-2.5 text-white font-bold text-base">
              <img
                src={logoImg}
                alt="Logo SeriusCryptoID"
                width={32}
                height={32}
                loading="lazy"
                decoding="async"
                className="h-8 w-8 rounded-lg border border-amber-400/30 object-cover"
              />
              <span>
                Serius<span className="text-amber-400">Crypto</span>ID
              </span>
              <ShieldCheck className="h-4 w-4 text-amber-400" />
            </a>
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-slate-400">
              {t('footer.blurb')}
            </p>
          </div>

          {/* Editorial Links */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">{t('footer.newsroom')}</h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li><a href="/" className="hover:text-amber-300 transition-colors">{t('nav.home')}</a></li>
              <li><a href="/news" className="hover:text-amber-300 transition-colors">{t('footer.latest')}</a></li>
              <li><a href="/about" className="hover:text-amber-300 transition-colors">{t('footer.about')}</a></li>
              <li><a href="/pedoman-media-siber" className="hover:text-amber-300 transition-colors">{t('footer.guidelines')}</a></li>
              <li><a href="/privacy" className="hover:text-amber-300 transition-colors">{t('footer.privacy')}</a></li>
              <li><a href="/contact" className="hover:text-amber-300 transition-colors">{t('footer.contact')}</a></li>
              <li><a href="/rss.xml" className="hover:text-amber-300 transition-colors">RSS</a></li>
            </ul>
          </div>

          {/* Social Channels */}
          <div className="md:col-span-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">{t('footer.social')}</h3>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs">
              <li><a href="https://www.instagram.com/seriuscryptoid/" target="_blank" rel="noopener noreferrer" className="hover:text-amber-300 transition-colors">Instagram</a></li>
              <li><a href="https://www.tiktok.com/@seriuscryptoid" target="_blank" rel="noopener noreferrer" className="hover:text-amber-300 transition-colors">TikTok</a></li>
              <li><a href="https://www.threads.com/@seriuscryptoid" target="_blank" rel="noopener noreferrer" className="hover:text-amber-300 transition-colors">Threads</a></li>
              <li><a href="https://www.facebook.com/seriuscryptoid/" target="_blank" rel="noopener noreferrer" className="hover:text-amber-300 transition-colors">Facebook</a></li>
            </ul>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-[11px] leading-relaxed text-slate-400">
          <strong className="text-slate-300">{t('footer.disclaimerLabel')}</strong> {t('footer.disclaimer')}
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-white/[0.06] pt-6 text-[11px] text-slate-500 sm:flex-row">
          <span>© {new Date().getFullYear()} SeriusCryptoID. {t('footer.rights')}</span>
          <span className="font-mono">{t('footer.tagline')}</span>
        </div>
      </div>
    </footer>
  );
}
