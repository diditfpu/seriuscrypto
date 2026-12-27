import { rewrite } from '@vercel/functions';

const SSR_PAGES = new Set([
  '/',
  '/news',
  '/about',
  '/contact',
  '/privacy',
  '/pedoman-media-siber',
]);

export default function middleware(request: Request) {
  const url = new URL(request.url);
  const pathname = url.pathname.replace(/\/+$/, '') || '/';

  if (url.pathname === '/index.html') {
    return Response.redirect(new URL('/', url), 301);
  }

  // Static index.html would otherwise win over vercel.json rewrites for "/".
  if (SSR_PAGES.has(pathname)) {
    const destination = new URL('/api/page', url);
    destination.searchParams.set('path', pathname);
    return rewrite(destination);
  }
}

export const config = {
  matcher: [
    '/',
    '/index.html',
    '/news',
    '/news/',
    '/about',
    '/about/',
    '/contact',
    '/contact/',
    '/privacy',
    '/privacy/',
    '/pedoman-media-siber',
    '/pedoman-media-siber/',
  ],
};
