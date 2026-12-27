import { useState, type FormEvent } from 'react';
import { Eye, FilePlus2, Globe, Save, X } from 'lucide-react';
import type { Article, ArticleInput, ArticleStatus } from '../../services/articles';
import { getOptimizedImageUrl } from '../../lib/media';
import { sanitizeRichText } from '../../lib/richText';
import { RichTextEditor } from './RichTextEditor';
import { parseTagsInput } from '../../../shared/tags';

const CATEGORIES = ['Market', 'Regulasi', 'Blockchain', 'Geopolitik'];
const STATUSES: ArticleStatus[] = ['draft', 'published', 'scheduled', 'archived'];

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function shortSlugify(value: string) {
  return slugify(value).slice(0, 40);
}

interface ArticleEditorFormProps {
  editing: Article | null;
  form: ArticleInput;
  loading: boolean;
  showPreview: boolean;
  onUpdateForm: <K extends keyof ArticleInput>(key: K, value: ArticleInput[K]) => void;
  onReset: () => void;
  onUploadCover: (file: File) => void;
  onTogglePreview: (open: boolean) => void;
  onSubmit: (event: FormEvent) => void;
}

export function ArticleEditorForm({
  editing,
  form,
  loading,
  showPreview,
  onUpdateForm,
  onReset,
  onUploadCover,
  onTogglePreview,
  onSubmit,
}: ArticleEditorFormProps) {
  const seoTitleLen = (form.seo_title || form.title).length;
  const seoDescLen = (form.seo_description || form.excerpt).length;
  const [tagsText, setTagsText] = useState(() => form.tags.join(', '));

  return (
    <>
      <section className="editorial-card rounded-2xl p-4 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
          <div>
            <p className="text-xs font-mono font-bold uppercase tracking-widest text-amber-400">
              {editing ? 'Mode Edit' : 'Artikel Baru'}
            </p>
            <h2 className="mt-1 text-xl font-bold text-white">
              {editing ? 'Perbarui Publikasi' : 'Tulis Berita Baru'}
            </h2>
          </div>
          {editing && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:border-amber-400/40 hover:text-white"
            >
              <X className="h-3.5 w-3.5" /> Batal Edit
            </button>
          )}
        </div>

        <form onSubmit={onSubmit} className="space-y-6">
          {/* Section 1: Main Content */}
          <div className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-300">Headline</span>
              <input
                type="text"
                value={form.title}
                onChange={(e) => {
                  onUpdateForm('title', e.target.value);
                  if (!editing) onUpdateForm('slug', slugify(e.target.value));
                }}
                placeholder="Tulis judul berita yang jelas dan kuat..."
                className="admin-control"
                required
              />
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-300">Slug URL</span>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => onUpdateForm('slug', e.target.value)}
                  className="admin-control font-mono text-xs"
                  required
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-300">
                  Shortlink (opsional)
                </span>
                <input
                  type="text"
                  value={form.short_slug ?? ''}
                  onChange={(e) =>
                    onUpdateForm('short_slug', e.target.value ? shortSlugify(e.target.value) : null)
                  }
                  placeholder="btc-naik"
                  className="admin-control font-mono text-xs"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-slate-300">Kategori</span>
                <input
                  list="article-categories"
                  value={form.category}
                  onChange={(e) => onUpdateForm('category', e.target.value)}
                  placeholder="Pilih atau tulis kategori"
                  className="admin-control"
                  required
                />
                <datalist id="article-categories">
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category} />
                  ))}
                </datalist>
              </label>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-300">Ringkasan (Excerpt)</span>
              <textarea
                value={form.excerpt}
                onChange={(e) => onUpdateForm('excerpt', e.target.value)}
                rows={3}
                placeholder="Ringkasan singkat berita untuk kartu beranda dan preview..."
                className="admin-control"
                required
              />
            </label>

            <RichTextEditor value={form.content} onChange={(value) => onUpdateForm('content', value)} />

            {/* Cover Image */}
            <div className="rounded-xl border border-white/[0.08] bg-black/30 p-4">
              <span className="mb-2 block text-xs font-semibold text-slate-300">Cover Image</span>
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3.5 py-2 text-xs font-bold text-amber-300 transition-colors hover:bg-amber-400/20">
                  <FilePlus2 className="h-4 w-4" />
                  <span>{form.cover_image_url ? 'Ganti foto cover' : 'Upload foto cover'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) onUploadCover(file);
                    }}
                  />
                </label>

                {form.cover_image_url && (
                  <img
                    src={getOptimizedImageUrl(form.cover_image_url, 200, 65)}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = form.cover_image_url || '';
                    }}
                    alt="Preview cover"
                    width={160}
                    height={90}
                    loading="lazy"
                    decoding="async"
                    className="h-14 w-24 rounded-lg border border-white/10 object-cover"
                  />
                )}
              </div>
              <p className="mt-2 text-[11px] text-slate-500">
                JPG, PNG, WebP, atau AVIF (maks. 5 MB). Otomatis dikompresi ke WebP.
              </p>
            </div>
          </div>

          {/* Section 2: Publishing */}
          <div className="grid grid-cols-1 gap-4 border-t border-white/[0.08] pt-5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-300">Status Publikasi</span>
              <select
                value={form.status}
                onChange={(e) => onUpdateForm('status', e.target.value as ArticleStatus)}
                className="admin-control capitalize"
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-300">
                Tags (pisahkan dengan koma)
              </span>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => {
                  const nextValue = e.target.value;
                  setTagsText(nextValue);
                  onUpdateForm('tags', parseTagsInput(nextValue));
                }}
                placeholder="bitcoin, makro, the-fed"
                className="admin-control"
              />
            </label>

            {form.status === 'scheduled' && (
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-xs font-semibold text-slate-300">Jadwal Tayang</span>
                <input
                  type="datetime-local"
                  value={form.scheduled_at ? form.scheduled_at.slice(0, 16) : ''}
                  onChange={(e) =>
                    onUpdateForm('scheduled_at', e.target.value ? new Date(e.target.value).toISOString() : null)
                  }
                  className="admin-control"
                  required
                />
              </label>
            )}
          </div>

          {/* Section 3: SEO Controls */}
          <div className="space-y-4 rounded-xl border border-amber-400/15 bg-amber-400/[0.03] p-4">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-amber-300">
              <Globe className="h-3.5 w-3.5" />
              <span>Optimasi SEO &amp; Share Medsos</span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-300">
                  <span>SEO Title (opsional)</span>
                  <span className={`font-mono text-[10px] ${seoTitleLen > 60 ? 'text-amber-400' : 'text-slate-500'}`}>
                    {seoTitleLen}/60
                  </span>
                </span>
                <input
                  type="text"
                  value={form.seo_title ?? ''}
                  onChange={(e) => onUpdateForm('seo_title', e.target.value || null)}
                  placeholder="Default memakai Headline"
                  className="admin-control"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-300">
                  <span>SEO Description (opsional)</span>
                  <span className={`font-mono text-[10px] ${seoDescLen > 160 ? 'text-amber-400' : 'text-slate-500'}`}>
                    {seoDescLen}/160
                  </span>
                </span>
                <input
                  type="text"
                  value={form.seo_description ?? ''}
                  onChange={(e) => onUpdateForm('seo_description', e.target.value || null)}
                  placeholder="Default memakai Ringkasan"
                  className="admin-control"
                />
              </label>
            </div>
          </div>

          {/* Submit Actions */}
          <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
            <button
              type="button"
              onClick={() => onTogglePreview(true)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-amber-400/30 bg-white/[0.03] px-4 py-3 text-sm font-bold text-amber-300 transition-colors hover:bg-amber-400/10"
            >
              <Eye className="h-4 w-4" />
              <span>Preview Artikel</span>
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 px-4 py-3 text-sm font-bold text-slate-950 shadow-[0_6px_20px_-6px_rgba(245,158,11,0.5)] transition-transform hover:scale-[1.01] disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              <span>{loading ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Publikasikan / Simpan'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6">
          <div className="editorial-card-gold max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-5 sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
              <div>
                <p className="text-xs font-mono font-bold uppercase tracking-widest text-amber-400">
                  Preview Artikel
                </p>
                <h2 className="mt-1.5 text-xl font-extrabold text-white sm:text-2xl">
                  {form.title || 'Tanpa headline'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onTogglePreview(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                aria-label="Tutup preview"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {form.cover_image_url && (
              <img
                src={getOptimizedImageUrl(form.cover_image_url, 800, 70)}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = form.cover_image_url || '';
                }}
                alt={form.title || 'Preview cover'}
                width={800}
                height={450}
                loading="lazy"
                decoding="async"
                className="mt-5 aspect-video w-full rounded-xl object-cover"
              />
            )}

            <p className="mt-5 text-sm font-medium leading-relaxed text-slate-300 sm:text-base">
              {form.excerpt || 'Belum ada ringkasan.'}
            </p>
            <div
              className="rich-article-content mt-5 text-sm leading-7 text-slate-300"
              dangerouslySetInnerHTML={{
                __html: sanitizeRichText(form.content || '<p>Belum ada isi artikel.</p>'),
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
