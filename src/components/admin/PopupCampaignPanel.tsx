import type { FormEvent } from 'react';
import { ArrowUpRight, FileImage, Megaphone, Save } from 'lucide-react';
import type { PopupSettings } from '../../services/popup';
import { getOptimizedImageUrl } from '../../lib/media';

interface PopupCampaignPanelProps {
  popup: PopupSettings | null;
  headline: string;
  imageUrl: string | null;
  targetUrl: string;
  isActive: boolean;
  loading: boolean;
  onHeadlineChange: (value: string) => void;
  onTargetUrlChange: (value: string) => void;
  onActiveChange: (value: boolean) => void;
  onImageUpload: (file: File) => void;
  onSubmit: (event: FormEvent) => void;
}

export function PopupCampaignPanel({
  popup,
  headline,
  imageUrl,
  targetUrl,
  isActive,
  loading,
  onHeadlineChange,
  onTargetUrlChange,
  onActiveChange,
  onImageUpload,
  onSubmit,
}: PopupCampaignPanelProps) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Form */}
      <section className="editorial-card rounded-2xl p-5 sm:p-6 lg:col-span-7">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-widest text-amber-400">
              <Megaphone className="h-3.5 w-3.5" /> Homepage Campaign
            </p>
            <h2 className="mt-1 text-xl font-bold text-white">Pengaturan Popup Pengunjung</h2>
            <p className="mt-1 text-xs text-slate-400">
              Tampil sekali per sesi browser di beranda dan di sidebar artikel.
            </p>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 text-xs font-bold text-slate-200">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => onActiveChange(e.target.checked)}
              className="h-4 w-4 accent-amber-400"
            />
            <span>{isActive ? 'Popup Aktif' : 'Popup Nonaktif'}</span>
          </label>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-300">Headline popup</span>
            <input
              type="text"
              value={headline}
              onChange={(e) => onHeadlineChange(e.target.value)}
              placeholder="Contoh: Gabung Grup Komunitas SeriusCryptoID"
              className="admin-control"
              required
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-300">
              Link tujuan (opsional, https://...)
            </span>
            <input
              type="url"
              value={targetUrl}
              onChange={(e) => onTargetUrlChange(e.target.value)}
              placeholder="https://chat.whatsapp.com/..."
              className="admin-control"
            />
          </label>

          <div>
            <span className="mb-1.5 block text-xs font-semibold text-slate-300">Gambar banner popup</span>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-amber-400/25 bg-amber-400/10 px-3.5 py-2 text-xs font-bold text-amber-300 transition-colors hover:bg-amber-400/20">
              <FileImage className="h-4 w-4" />
              <span>{imageUrl ? 'Ganti gambar popup' : 'Upload gambar popup'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onImageUpload(file);
                }}
              />
            </label>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading || !popup}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 px-5 py-3 text-sm font-bold text-slate-950 transition-transform hover:scale-[1.01] disabled:opacity-50 sm:w-auto"
            >
              <Save className="h-4 w-4" />
              <span>{loading ? 'Menyimpan...' : 'Simpan Pengaturan Popup'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Live Preview Card */}
      <aside className="editorial-card-gold rounded-2xl p-5 sm:p-6 lg:col-span-5">
        <p className="mb-4 text-xs font-mono font-bold uppercase tracking-widest text-amber-400">
          Live Preview
        </p>
        <div className="editorial-card-gold relative overflow-hidden rounded-3xl">
          <div className="relative aspect-video w-full overflow-hidden bg-black/50">
            {imageUrl ? (
              <>
                <img
                  src={getOptimizedImageUrl(imageUrl, 640, 65)}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = imageUrl;
                  }}
                  alt={headline || 'Preview popup'}
                  width={640}
                  height={360}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#101218] to-transparent" />
              </>
            ) : (
              <div className="flex h-full items-center justify-center bg-white/[0.03] text-xs text-slate-500">
                Belum ada gambar banner
              </div>
            )}
            <span className="absolute left-3 top-3 rounded-full border border-amber-400/40 bg-[#0a0c12]/90 px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-amber-300">
              Info SeriusCryptoID
            </span>
          </div>
          <div className="p-5">
            <h3 className="text-lg font-extrabold leading-snug text-white">
              {headline || 'Headline popup akan muncul di sini'}
            </h3>
            <div className="mt-4 flex items-center gap-2">
              {targetUrl && (
                <span className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950">
                  Selengkapnya <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              )}
              <span className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-slate-300">
                Nanti saja
              </span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
