import type { InputHTMLAttributes, ReactNode } from "react";
import { useId } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  id?: string;
  className?: string;
};

export default function Input({
  label,
  hint,
  error,
  id,
  className = "",
  ...props
}: InputProps) {
  const autoId = useId();
  const inputId = id || autoId;
  const describedBy = [
    hint ? `${inputId}-hint` : null,
    error ? `${inputId}-error` : null
  ]
    .filter(Boolean)
    .join(" ") || undefined;
  const classes = `w-full border border-[var(--mono-300)] bg-[var(--mono-0)] px-4 py-2.5 text-[0.95rem] text-[var(--mono-900)] placeholder:text-[var(--mono-500)] focus:border-[var(--mono-600)] focus:outline-none focus:ring-4 focus:ring-[var(--mono-100)] disabled:cursor-not-allowed disabled:bg-[var(--mono-50)] disabled:text-[var(--mono-500)] rounded-none ${className}`.trim();

  return (
    <div className="flex w-full flex-col gap-2">
      {label ? (
        <label
          className="text-sm font-semibold text-[var(--mono-800)]"
          htmlFor={inputId}
        >
          {label}
        </label>
      ) : null}
      <input
        id={inputId}
        className={classes}
        aria-describedby={describedBy}
        aria-invalid={error ? "true" : undefined}
        {...props}
      />
      {hint ? (
        <p id={`${inputId}-hint`} className="text-xs text-[var(--mono-600)]">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          id={`${inputId}-error`}
          className="text-xs font-semibold text-[var(--mono-800)]"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
