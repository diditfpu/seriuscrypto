import { Component, type ErrorInfo, type ReactNode } from 'react';
import { detectInitialLanguage } from '../i18n/language';
import { translate } from '../i18n/messages';

type Props = { children: ReactNode };
type State = { hasError: boolean; isChunkError: boolean; errorDetail: string };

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
  state: State = { hasError: false, isChunkError: false, errorDetail: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      isChunkError: isDynamicImportError(error),
      errorDetail: error?.message || '',
    };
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
    const language = detectInitialLanguage();
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#08090c] px-4 text-center text-slate-100">
        <div className="max-w-md rounded-3xl border border-amber-400/20 bg-white/[0.04] p-8">
          <h1 className="text-xl font-bold text-white">
            {this.state.isChunkError ? translate(language, 'error.chunkTitle') : translate(language, 'error.genericTitle')}
          </h1>
          <p className="mt-3 text-sm text-slate-400">
            {this.state.isChunkError
              ? translate(language, 'error.chunkBody')
              : translate(language, 'error.genericBody')}
          </p>
          {!this.state.isChunkError && this.state.errorDetail && (
            <p className="mt-2 break-words rounded-lg bg-black/40 p-2 font-mono text-[11px] text-rose-300/80">
              {this.state.errorDetail}
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              sessionStorage.removeItem(CHUNK_RELOAD_KEY);
              window.location.reload();
            }}
            className="mt-6 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-300"
          >
            {translate(language, 'error.reload')}
          </button>
        </div>
      </main>
    );
  }
}
