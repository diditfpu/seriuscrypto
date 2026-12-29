import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../i18n/useLanguage';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  label?: string;
}

function getVisiblePages(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: (number | 'ellipsis')[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push('ellipsis');
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < total - 1) pages.push('ellipsis');
  pages.push(total);

  return pages;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  label,
}: PaginationProps) {
  const { t } = useLanguage();
  const resolvedLabel = label || t('pagination.slide');
  if (totalPages <= 1) return null;

  const pages = getVisiblePages(currentPage, totalPages);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
      <span className="font-mono text-xs text-slate-400">
        {resolvedLabel} <strong className="text-amber-300">{currentPage}</strong> / {totalPages}
      </span>

      <nav aria-label={`${t('pagination.nav')} ${resolvedLabel}`} className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          aria-label={`${resolvedLabel} ${t('pagination.prev')}`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#101218] text-slate-300 transition-colors hover:border-amber-400/40 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {pages.map((item, idx) =>
          item === 'ellipsis' ? (
            <span key={`ellipsis-${idx}`} className="px-1.5 font-mono text-xs text-slate-500">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-current={item === currentPage ? 'page' : undefined}
              className={`h-9 min-w-[2.25rem] rounded-xl px-2.5 font-mono text-xs font-bold transition-colors ${
                item === currentPage
                  ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 shadow-[0_4px_14px_-4px_rgba(245,158,11,0.55)]'
                  : 'border border-white/10 bg-[#101218] text-slate-300 hover:border-amber-400/40 hover:text-amber-300'
              }`}
            >
              {item}
            </button>
          ),
        )}

        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          aria-label={`${resolvedLabel} ${t('pagination.next')}`}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#101218] text-slate-300 transition-colors hover:border-amber-400/40 hover:text-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </nav>
    </div>
  );
}
