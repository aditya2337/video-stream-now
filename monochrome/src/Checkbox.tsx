import type { InputHTMLAttributes, ReactNode } from "react";
import { useId } from "react";

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label?: ReactNode;
  id?: string;
  className?: string;
};

export default function Checkbox({ label, id, className = "", ...props }: CheckboxProps) {
  const autoId = useId();
  const checkboxId = id || autoId;

  return (
    <label className="inline-flex items-center gap-2 text-sm text-[var(--mono-800)]">
      <input
        id={checkboxId}
        type="checkbox"
        className={`h-4 w-4 border border-[var(--mono-400)] bg-[var(--mono-0)] text-[var(--mono-900)] focus:outline-none focus:ring-4 focus:ring-[var(--mono-100)] rounded-none ${className}`.trim()}
        {...props}
      />
      {label ? <span className="font-medium">{label}</span> : null}
    </label>
  );
}
