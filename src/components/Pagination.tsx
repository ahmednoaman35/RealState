import clsx from 'clsx';

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

/** الأولى والأخيرة والصفحات المجاورة للحالية، وnull مكان الصفحات المخفية. */
function visiblePages(page: number, total: number): (number | null)[] {
  const shown = Array.from({ length: total }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === total || Math.abs(p - page) <= 1
  );
  return shown.flatMap((p, i) => (i > 0 && p - shown[i - 1] > 1 ? [null, p] : [p]));
}

export default function Pagination({ page, totalPages, onChange }: PaginationProps) {
  if (totalPages <= 1) return null;
  const base = 'h-11 min-w-[2.75rem] rounded-lg border px-3 font-medium transition-colors';
  const idle = 'border-stone-300 bg-white hover:bg-stone-100 disabled:opacity-40 disabled:hover:bg-white';

  return (
    <nav aria-label="الصفحات" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)} className={clsx(base, idle)}>
        السابق
      </button>
      {visiblePages(page, totalPages).map((p, i) =>
        p === null ? (
          <span key={`gap-${i}`} className="px-1 text-stone-500">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className={clsx(base, p === page ? 'border-gold-700 bg-gold-700 text-white' : idle)}
          >
            {p}
          </button>
        )
      )}
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className={clsx(base, idle)}
      >
        التالي
      </button>
    </nav>
  );
}
