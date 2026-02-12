import type { ReactNode, SelectHTMLAttributes } from "react";
import { useId } from "react";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  id?: string;
  className?: string;
  children: ReactNode;
};

export default function Select({
  label,
  hint,
  error,
  id,
  className = "",
  children,
  ...props
}: SelectProps) {
  const autoId = useId();
  const selectId = id || autoId;
  const describedBy = [
    hint ? `${selectId}-hint` : null,
    error ? `${selectId}-error` : null
  ]
    .filter(Boolean)
    .join(" ") || undefined;
  const classes = `w-full appearance-none border border-[var(--mono-300)] bg-[var(--mono-0)] px-4 py-2.5 pr-10 text-[0.95rem] text-[var(--mono-900)] focus:border-[var(--mono-600)] focus:outline-none focus:ring-4 focus:ring-[var(--mono-100)] disabled:cursor-not-allowed disabled:bg-[var(--mono-50)] disabled:text-[var(--mono-500)] rounded-none ${className}`.trim();

  return (
    <div className="flex w-full flex-col gap-2">
      {label ? (
        <label
          className="text-sm font-semibold text-[var(--mono-800)]"
          htmlFor={selectId}
        >
          {label}
        </label>
      ) : null}
      <div className="relative">
        <select
          id={selectId}
          className={classes}
          aria-describedby={describedBy}
          aria-invalid={error ? "true" : undefined}
          {...props}
        >
          {children}
        </select>
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--mono-600)]">
          ▾
        </span>
      </div>
      {hint ? (
        <p id={`${selectId}-hint`} className="text-xs text-[var(--mono-600)]">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          id={`${selectId}-error`}
          className="text-xs font-semibold text-[var(--mono-800)]"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
