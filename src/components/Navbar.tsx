import { useState } from 'react';
import { Menu, X, Zap } from 'lucide-react';
import logoImg from '../assets/logo.jpg';
import { useLanguage } from '../i18n/useLanguage';
import { usePathname } from '../lib/router';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const currentPath = usePathname();
  const { t } = useLanguage();

  const navLinks = [
    { href: '/', label: t('nav.home') },
    { href: '/news', label: t('nav.news') },
    { href: '/about', label: t('nav.about') },
    { href: '/contact', label: t('nav.contact') },
  ] as const;

  const isActive = (href: string) => {
    if (href === '/') return currentPath === '/';
    if (href.startsWith('/#')) return false;
    return currentPath === href || currentPath.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-amber-400/15 bg-[#0a0c12]/95 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.85)]">
      <div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6">
        {/* Brand */}
        <a href="/" className="flex items-center gap-2.5 group">
          <div className="rounded-xl border border-amber-400/35 bg-amber-400/10 p-0.5 shadow-[0_0_16px_-4px_rgba(245,158,11,0.35)]">
            <img
              src={logoImg}
              alt="Logo SeriusCryptoID"
              width={32}
              height={32}
              fetchPriority="high"
              className="h-8 w-8 rounded-[9px] object-cover"
            />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-extrabold tracking-tight text-white sm:text-base leading-none">
              Serius
              <span className="bg-gradient-to-r from-amber-300 to-yellow-500 bg-clip-text text-transparent">
                Crypto
              </span>
              ID
            </span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-amber-300/70 hidden sm:block mt-0.5">
              {t('nav.tagline')}
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav
          aria-label={t('nav.main')}
          className="hidden md:flex items-center gap-1 rounded-full border border-white/[0.07] bg-white/[0.03] p-1"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                isActive(link.href)
                  ? 'bg-gradient-to-r from-amber-400/20 to-yellow-500/15 text-amber-300 border border-amber-400/30'
                  : 'text-slate-300 hover:bg-white/[0.05] hover:text-white'
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <LanguageSwitcher />

          <a
            href="https://chat.whatsapp.com/Fp0mzzLWbY33ktQcqKmiRh"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-[0_6px_20px_-6px_rgba(245,158,11,0.55)] transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <Zap className="h-3.5 w-3.5" />
            <span>{t('nav.community')}</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/20 bg-white/[0.04] text-slate-200 hover:border-amber-400/50 hover:text-amber-300 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <nav
          aria-label={t('nav.mobile')}
          className="border-t border-amber-400/15 bg-[#0d1018] px-4 py-3.5 md:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  isActive(link.href)
                    ? 'border border-amber-400/30 bg-amber-400/10 text-amber-300'
                    : 'text-slate-200 hover:bg-white/[0.05]'
                }`}
              >
                {link.label}
              </a>
            ))}
            <a
              href="https://chat.whatsapp.com/Fp0mzzLWbY33ktQcqKmiRh"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 px-4 py-2.5 text-sm font-bold text-slate-950"
            >
              <Zap className="h-4 w-4" />
              <span>{t('nav.joinCommunity')}</span>
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
