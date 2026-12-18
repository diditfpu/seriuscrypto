import { ExternalLink, Eye, FileImage, Pencil, Search, Trash2 } from 'lucide-react';
import type { Article, ArticleStatus } from '../../services/articles';
import { getOptimizedImageUrl } from '../../lib/media';

const STATUSES: ('all' | ArticleStatus)[] = ['all', 'published', 'draft', 'scheduled', 'archived'];

interface ArticleListPanelProps {
  articles: Article[];
  editingId: string | null;
  query: string;
  statusFilter: 'all' | ArticleStatus;
  loading: boolean;
  onQueryChange: (value: string) => void;
  onStatusFilterChange: (value: 'all' | ArticleStatus) => void;
  onEdit: (article: Article) => void;
  onDelete: (article: Article) => void;
}

function StatusBadge({ status }: { status: ArticleStatus }) {
  const styles: Record<ArticleStatus, string> = {
    published: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25',
    draft: 'bg-amber-400/15 text-amber-300 border-amber-400/25',
    scheduled: 'bg-sky-500/15 text-sky-300 border-sky-500/25',
    archived: 'bg-white/10 text-slate-400 border-white/15',
  };
  return (
    <span className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold uppercase ${styles[status]}`}>
      {status}
    </span>
  );
}

export function ArticleListPanel({
  articles,
  editingId,
  query,
  statusFilter,
  loading,
  onQueryChange,
  onStatusFilterChange,
  onEdit,
  onDelete,
}: ArticleListPanelProps) {
  return (
    <section className="editorial-card flex flex-col rounded-2xl p-4 sm:p-5">
      <div className="mb-4 space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Cari judul atau kategori..."
            className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-amber-400/50"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => onStatusFilterChange(status)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold capitalize transition-colors ${
                statusFilter === status
                  ? 'bg-amber-400 text-slate-950 font-bold'
                  : 'border border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-white'
              }`}
            >
              {status === 'all' ? 'Semua' : status}
            </button>
          ))}
        </div>
      </div>

      <div className="max-h-[38rem] space-y-2 overflow-y-auto pr-1">
        {loading
          ? [1, 2, 3, 4].map((item) => (
              <div key={item} className="h-20 animate-pulse rounded-xl bg-white/[0.04]" />
            ))
          : articles.map((article) => {
              const isSelected = editingId === article.id;
              return (
                <div
                  key={article.id}
                  className={`grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border p-2.5 transition-colors ${
                    isSelected
                      ? 'border-amber-400/50 bg-amber-400/[0.08]'
                      : 'border-white/[0.06] bg-white/[0.02] hover:border-amber-400/25 hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="h-14 w-14 overflow-hidden rounded-lg bg-black/40">
                    {article.cover_image_url ? (
                      <img
                        src={getOptimizedImageUrl(article.cover_image_url, 160, 60)}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = article.cover_image_url || '';
                        }}
                        alt={article.title}
                        width={64}
                        height={64}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-600">
                        <FileImage className="h-5 w-5" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <p
                      className="truncate text-sm font-bold leading-snug text-white"
                      title={article.title}
                    >
                      {article.title}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                      <StatusBadge status={article.status} />
                      <span className="truncate max-w-[90px]">{article.category}</span>
                      <span className="inline-flex items-center gap-1 font-mono text-slate-500">
                        <Eye className="h-3 w-3" />
                        {article.views_count.toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5">
                    {article.status === 'published' && (
                      <a
                        href={`/news/${encodeURIComponent(article.slug)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Lihat artikel live"
                        aria-label="Lihat artikel live"
                        className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => onEdit(article)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-amber-400/15 hover:text-amber-300"
                      title="Edit"
                      aria-label="Edit artikel"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(article)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                      title="Hapus"
                      aria-label="Hapus artikel"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
      </div>

      {!loading && articles.length === 0 && (
        <p className="py-10 text-center text-sm text-slate-500">Tidak ada artikel ditemukan.</p>
      )}
    </section>
  );
}
