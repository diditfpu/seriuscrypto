import { lazy, Suspense } from 'react';
import { HomePage } from './pages/HomePage';

const NewsPage = lazy(() => import('./pages/NewsPage').then((m) => ({ default: m.NewsPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const ArticlePage = lazy(() => import('./pages/ArticlePage').then((m) => ({ default: m.ArticlePage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));

function PageFallback() {
  return (
    <div className="min-h-screen bg-[#08090c] flex items-center justify-center p-6 text-slate-400 text-xs font-mono">
      Memuat halaman...
    </div>
  );
}

export function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';

  if (path === '/admin') {
    return (
      <Suspense fallback={<PageFallback />}>
        <AdminPage />
      </Suspense>
    );
  }

  if (path.startsWith('/news/')) {
    return (
      <Suspense fallback={<PageFallback />}>
        <ArticlePage slug={decodeURIComponent(path.slice('/news/'.length))} />
      </Suspense>
    );
  }

  if (path.startsWith('/n/')) {
    return (
      <Suspense fallback={<PageFallback />}>
        <ArticlePage slug={decodeURIComponent(path.slice('/n/'.length))} isShortLink />
      </Suspense>
    );
  }

  if (path === '/news') {
    return (
      <Suspense fallback={<PageFallback />}>
        <NewsPage />
      </Suspense>
    );
  }

  if (path === '/about') {
    return (
      <Suspense fallback={<PageFallback />}>
        <AboutPage />
      </Suspense>
    );
  }

  if (path === '/contact') {
    return (
      <Suspense fallback={<PageFallback />}>
        <ContactPage />
      </Suspense>
    );
  }

  return <HomePage />;
}

export default App;
