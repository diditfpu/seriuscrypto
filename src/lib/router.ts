import { useEffect, useState } from 'react';

const NAVIGATE_EVENT = 'seriuscrypto:navigate';

export function getNormalizedPath(pathname = window.location.pathname): string {
  return pathname.replace(/\/+$/, '') || '/';
}

export function navigate(to: string): void {
  const url = new URL(to, window.location.origin);
  if (url.origin !== window.location.origin) {
    window.location.href = to;
    return;
  }

  const nextUrl = `${url.pathname}${url.search}${url.hash}`;
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;

  if (nextUrl !== currentUrl) {
    window.history.pushState({}, '', nextUrl);
    window.dispatchEvent(new Event(NAVIGATE_EVENT));
  }

  if (url.hash) {
    window.requestAnimationFrame(() => {
      const target = document.getElementById(url.hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  } else {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }
}

export function usePathname(): string {
  const [path, setPath] = useState(() => getNormalizedPath());

  useEffect(() => {
    const sync = () => setPath(getNormalizedPath());
    window.addEventListener('popstate', sync);
    window.addEventListener(NAVIGATE_EVENT, sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener(NAVIGATE_EVENT, sync);
    };
  }, []);

  return path;
}
