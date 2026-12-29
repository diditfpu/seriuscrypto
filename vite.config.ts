import type { IncomingMessage, ServerResponse } from 'node:http';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, type Plugin } from 'vite';

function readBody(request: IncomingMessage) {
  return new Promise<string>((resolve, reject) => {
    const chunks: Buffer[] = [];
    request.on('data', (chunk) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    });
    request.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    request.on('error', reject);
  });
}

function translateApiPlugin(): Plugin {
  const attach = (server: { middlewares: { use: (handler: (req: IncomingMessage, res: ServerResponse, next: () => void) => void) => void } }) => {
    server.middlewares.use((req, res, next) => {
      const url = req.url || '';
      if (!url.startsWith('/api/translate')) {
        next();
        return;
      }

      void (async () => {
        const { translateTexts } = await import('./api/_lib/translate.ts');
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('X-Content-Type-Options', 'nosniff');

        if (req.method === 'OPTIONS') {
          res.statusCode = 204;
          res.end();
          return;
        }

        if (req.method !== 'GET' && req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method not allowed.' }));
          return;
        }

        const parsedUrl = new URL(url, 'http://localhost');
        let texts: string[] | null = null;
        let source = parsedUrl.searchParams.get('source') || 'id';
        let target = parsedUrl.searchParams.get('target') || 'en';

        if (req.method === 'GET') {
          const query = parsedUrl.searchParams.get('q') || parsedUrl.searchParams.get('text');
          texts = query ? [query] : null;
        } else {
          const raw = await readBody(req);
          const body = raw ? (JSON.parse(raw) as { texts?: unknown; text?: unknown; q?: unknown; source?: unknown; target?: unknown }) : {};
          if (typeof body.source === 'string') source = body.source;
          if (typeof body.target === 'string') target = body.target;
          if (Array.isArray(body.texts) && body.texts.every((item) => typeof item === 'string')) {
            texts = body.texts;
          } else if (typeof body.text === 'string') {
            texts = [body.text];
          } else if (typeof body.q === 'string') {
            texts = [body.q];
          }
        }

        if ((source !== 'id' && source !== 'en') || (target !== 'id' && target !== 'en')) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: 'Only Indonesian and English are supported.' }));
          return;
        }
        if (!texts || texts.length === 0) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: 'Provide text or texts to translate.' }));
          return;
        }

        const result = await translateTexts(texts, source, target);
        res.statusCode = 200;
        res.setHeader(
          'Cache-Control',
          result.fallback ? 'no-store' : 'public, s-maxage=86400, stale-while-revalidate=604800',
        );
        res.end(
          JSON.stringify({
            translations: result.translations,
            source,
            target,
            cached: result.cached,
            fallback: result.fallback,
          }),
        );
      })().catch((error: unknown) => {
        console.error('Local translate API error', error);
        if (!res.headersSent) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: 'A temporary server error occurred.' }));
        }
      });
    });
  };

  return {
    name: 'seriuscrypto-translate-api',
    configureServer: attach,
    configurePreviewServer: attach,
  };
}

// https://vite.dev/config/
export default defineConfig({
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        entryFileNames: 'assets/app.js',
        assetFileNames: (assetInfo) =>
          assetInfo.name?.endsWith('.css')
            ? 'assets/app.css'
            : 'assets/[name]-[hash][extname]',
        chunkFileNames: 'assets/[name]-[hash].js',
        manualChunks(id) {
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/@supabase/')) {
            return 'vendor-supabase';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'vendor-ui';
          }
        },
      },
    },
  },
  plugins: [translateApiPlugin(), react(), tailwindcss()],
});
