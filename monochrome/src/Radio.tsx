import type { InputHTMLAttributes, ReactNode } from "react";
import { useId } from "react";

type RadioProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label?: ReactNode;
  id?: string;
  className?: string;
};

export default function Radio({ label, id, className = "", ...props }: RadioProps) {
  const autoId = useId();
  const radioId = id || autoId;

  return (
    <label className="inline-flex items-center gap-2 text-sm text-[var(--mono-800)]">
      <input
        id={radioId}
        type="radio"
        className={`h-4 w-4 border border-[var(--mono-400)] bg-[var(--mono-0)] text-[var(--mono-900)] focus:outline-none focus:ring-4 focus:ring-[var(--mono-100)] rounded-full ${className}`.trim()}
        {...props}
      />
      {label ? <span className="font-medium">{label}</span> : null}
    </label>
  );
}
