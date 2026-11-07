import { Component, type ErrorInfo, type ReactNode } from 'react';

type Props = { children: ReactNode };
type State = { hasError: boolean };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled application render error:', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#08090c] px-4 text-center text-slate-100">
        <div className="max-w-md rounded-3xl border border-amber-400/20 bg-white/[0.04] p-8">
          <h1 className="text-xl font-bold text-white">Halaman mengalami kendala</h1>
          <p className="mt-3 text-sm text-slate-400">Muat ulang halaman untuk mencoba kembali.</p>
          <button type="button" onClick={() => window.location.reload()} className="mt-6 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950">
            Muat ulang
          </button>
        </div>
      </main>
    );
  }
}
