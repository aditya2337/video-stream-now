import type { ReactNode } from "react";
import { useState } from "react";

type TooltipProps = {
  content: ReactNode;
  children: ReactNode;
  className?: string;
};

export default function Tooltip({
  content,
  children,
  className = "",
}: TooltipProps) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className={`relative inline-flex ${className}`.trim()}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      {open ? (
        <span className="absolute left-1/2 top-full z-20 mt-2 w-max -translate-x-1/2 border border-[var(--mono-300)] bg-[var(--mono-900)] px-3 py-1.5 text-xs text-[var(--mono-0)] shadow-[0_10px_24px_rgba(15,15,15,0.22)]">
          {content}
        </span>
      ) : null}
    </span>
  );
}
