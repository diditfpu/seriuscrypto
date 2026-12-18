import type { FormEvent } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import logoImg from '../../assets/logo.jpg';

interface AdminLoginProps {
  email: string;
  password: string;
  loading: boolean;
  error: string;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
}

export function AdminLogin({
  email,
  password,
  loading,
  error,
  onEmailChange,
  onPasswordChange,
  onSubmit,
}: AdminLoginProps) {
  return (
    <div className="flex min-h-[75vh] items-center justify-center px-2 py-8">
      <form
        onSubmit={onSubmit}
        className="editorial-card-gold relative w-full max-w-md overflow-hidden rounded-3xl p-6 sm:p-9"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/60 to-transparent"
        />

        <div className="mb-7 flex flex-col items-center text-center">
          <div className="mb-4 rounded-2xl border border-amber-400/35 bg-amber-400/10 p-1">
            <img
              src={logoImg}
              alt="Logo SeriusCryptoID"
              width={48}
              height={48}
              className="h-12 w-12 rounded-xl object-cover"
            />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-widest text-amber-300">
            <Lock className="h-3 w-3" /> Restricted Access
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Admin Newsroom
          </h1>
          <p className="mt-1.5 text-xs text-slate-400 sm:text-sm">
            Masuk untuk mengelola artikel &amp; kampanye SeriusCryptoID.
          </p>
        </div>

        <div className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-300">Email admin</span>
            <input
              type="email"
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              placeholder="admin@seriuscrypto.id"
              autoComplete="email"
              className="admin-control"
              required
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-300">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              className="admin-control"
              required
            />
          </label>

          {error && (
            <p className="rounded-xl border border-rose-400/25 bg-rose-500/10 p-3 text-xs text-rose-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 px-4 py-3 text-sm font-bold text-slate-950 shadow-[0_8px_24px_-6px_rgba(245,158,11,0.5)] transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{loading ? 'Memproses...' : 'Masuk ke Dashboard'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
