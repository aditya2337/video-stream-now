export default function Breadcrumbs({ items, className = "" }) {
  return (
    <nav className={`flex flex-wrap items-center gap-2 text-sm ${className}`.trim()}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <span key={item.label} className="inline-flex items-center gap-2">
            {item.href && !isLast ? (
              <a
                href={item.href}
                className="text-[var(--mono-600)] hover:text-[var(--mono-900)]"
              >
                {item.label}
              </a>
            ) : (
              <span className="font-semibold text-[var(--mono-900)]">
                {item.label}
              </span>
            )}
            {!isLast ? (
              <span className="text-[var(--mono-400)]">/</span>
            ) : null}
          </span>
        );
      })}
    </nav>
  );
}
