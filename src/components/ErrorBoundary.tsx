import { Component, type ErrorInfo, type ReactNode } from 'react';

type Props = { children: ReactNode };
type State = { hasError: boolean; isChunkError: boolean };

const CHUNK_RELOAD_KEY = 'seriuscrypto-chunk-reload';

function isDynamicImportError(error: Error): boolean {
  const msg = error?.message || '';
  return (
    msg.includes('Failed to fetch dynamically imported module') ||
    msg.includes('Importing a module script failed') ||
    msg.includes('Loading chunk') ||
    error?.name === 'ChunkLoadError'
  );
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, isChunkError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, isChunkError: isDynamicImportError(error) };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled application render error:', error, info);
    if (isDynamicImportError(error)) {
      const alreadyReloaded = sessionStorage.getItem(CHUNK_RELOAD_KEY) === 'true';
      if (!alreadyReloaded) {
        sessionStorage.setItem(CHUNK_RELOAD_KEY, 'true');
        window.location.reload();
        return;
      }
      sessionStorage.removeItem(CHUNK_RELOAD_KEY);
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#08090c] px-4 text-center text-slate-100">
        <div className="max-w-md rounded-3xl border border-amber-400/20 bg-white/[0.04] p-8">
          <h1 className="text-xl font-bold text-white">
            {this.state.isChunkError ? 'Pembaruan sistem tersedia' : 'Halaman mengalami kendala'}
          </h1>
          <p className="mt-3 text-sm text-slate-400">
            {this.state.isChunkError
              ? 'Versi terbaru situs baru saja dirilis. Muat ulang halaman untuk membuka versi terbaru.'
              : 'Muat ulang halaman untuk mencoba kembali.'}
          </p>
          <button
            type="button"
            onClick={() => {
              sessionStorage.removeItem(CHUNK_RELOAD_KEY);
              window.location.reload();
            }}
            className="mt-6 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300"
          >
            Muat ulang
          </button>
        </div>
      </main>
    );
  }
}
