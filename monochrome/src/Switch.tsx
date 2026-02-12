import type { InputHTMLAttributes, ReactNode } from "react";
import { useId } from "react";

type SwitchProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label?: ReactNode;
  id?: string;
  className?: string;
};

export default function Switch({ label, id, className = "", ...props }: SwitchProps) {
  const autoId = useId();
  const switchId = id || autoId;

  return (
    <label className="inline-flex items-center gap-2 text-sm text-[var(--mono-800)]">
      <input id={switchId} type="checkbox" className="peer sr-only" {...props} />
      <span
        className={`relative h-6 w-11 border border-[var(--mono-400)] bg-[var(--mono-200)] transition-colors duration-150 ease-out peer-checked:border-[var(--mono-900)] peer-checked:bg-[var(--mono-900)] ${className}`.trim()}
      >
        <span className="absolute left-1 top-1 h-4 w-4 bg-[var(--mono-0)] transition-transform duration-150 ease-out peer-checked:translate-x-5" />
      </span>
      {label ? <span className="font-medium">{label}</span> : null}
    </label>
  );
}
