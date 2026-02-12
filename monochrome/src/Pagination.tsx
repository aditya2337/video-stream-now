type PaginationProps = {
  current: number;
  total: number;
  onPageChange: (page: number) => void;
  className?: string;
};

export default function Pagination({
  current,
  total,
  onPageChange,
  className = ""
}: PaginationProps) {
  const pages = Array.from({ length: total }, (_, index) => index + 1);

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`.trim()}>
      {pages.map((page) => (
        <button
          key={page}
          type="button"
          onClick={() => onPageChange(page)}
          className={`h-10 min-w-10 border border-[var(--mono-300)] px-3 text-sm font-semibold transition-colors duration-150 ${
            page === current
              ? "bg-[var(--mono-900)] text-[var(--mono-0)]"
              : "bg-[var(--mono-0)] text-[var(--mono-700)] hover:bg-[var(--mono-100)]"
          }`}
        >
          {page}
        </button>
      ))}
    </div>
  );
}
