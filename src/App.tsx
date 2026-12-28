import { lazy, Suspense, useEffect } from 'react';
import { HomePage } from './pages/HomePage';
import { useLanguage } from './i18n/useLanguage';
import { navigate, usePathname } from './lib/router';

const NewsPage = lazy(() => import('./pages/NewsPage').then((m) => ({ default: m.NewsPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage })));
const PedomanPage = lazy(() => import('./pages/PedomanPage').then((m) => ({ default: m.PedomanPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));
const ArticlePage = lazy(() => import('./pages/ArticlePage').then((m) => ({ default: m.ArticlePage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));

function PageFallback() {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="flex flex-col items-center gap-3">
        <span className="h-7 w-7 rounded-full border-2 border-amber-400/25 border-t-amber-400 animate-spin" />
        <span className="font-mono text-xs text-slate-400">{t('loading.page')}</span>
      </div>
    </div>
  );
}

export function App() {
  const path = usePathname();

  // Global SPA click interception for internal <a> links (instant transitions, zero homepage flash)
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (
        !href ||
        anchor.target === '_blank' ||
        anchor.hasAttribute('download') ||
        href.startsWith('#') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:')
      ) {
        return;
      }

      let url: URL;
      try {
        url = new URL(href, window.location.origin);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;
      if (
        url.pathname.startsWith('/api/') ||
        url.pathname === '/sitemap.xml' ||
        url.pathname === '/news-sitemap.xml' ||
        url.pathname === '/rss.xml' ||
        url.pathname === '/robots.txt'
      ) {
        return;
      }

      event.preventDefault();
      navigate(`${url.pathname}${url.search}${url.hash}`);
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  let page;
  if (path === '/admin') {
    page = (
      <Suspense fallback={<PageFallback />}>
        <AdminPage />
      </Suspense>
    );
  } else if (path.startsWith('/news/')) {
    page = (
      <Suspense fallback={<PageFallback />}>
        <ArticlePage slug={decodeURIComponent(path.slice('/news/'.length))} />
      </Suspense>
    );
  } else if (path.startsWith('/n/')) {
    page = (
      <Suspense fallback={<PageFallback />}>
        <ArticlePage slug={decodeURIComponent(path.slice('/n/'.length))} isShortLink />
      </Suspense>
    );
  } else if (path === '/news') {
    page = (
      <Suspense fallback={<PageFallback />}>
        <NewsPage />
      </Suspense>
    );
  } else if (path === '/about') {
    page = (
      <Suspense fallback={<PageFallback />}>
        <AboutPage />
      </Suspense>
    );
  } else if (path === '/contact') {
    page = (
      <Suspense fallback={<PageFallback />}>
        <ContactPage />
      </Suspense>
    );
  } else if (path === '/privacy') {
    page = (
      <Suspense fallback={<PageFallback />}>
        <PrivacyPage />
      </Suspense>
    );
  } else if (path === '/pedoman-media-siber') {
    page = (
      <Suspense fallback={<PageFallback />}>
        <PedomanPage />
      </Suspense>
    );
  } else if (path === '/') {
    page = <HomePage />;
  } else {
    page = (
      <Suspense fallback={<PageFallback />}>
        <NotFoundPage />
      </Suspense>
    );
  }

  return (
    <div key={path} className="page-enter">
      {page}
    </div>
  );
}

export default App;
