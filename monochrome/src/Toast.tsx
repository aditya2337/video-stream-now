import type { ReactNode } from "react";

type ToastProps = {
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
};

export default function Toast({
  title,
  description,
  action,
  className = "",
}: ToastProps) {
  return (
    <div
      className={`flex items-start justify-between gap-4 border border-[var(--mono-300)] bg-[var(--mono-0)] px-4 py-3.5 shadow-[0_18px_40px_rgba(15,15,15,0.12)] ${className}`.trim()}
    >
      <div>
        {title ? (
          <p className="text-sm font-semibold text-[var(--mono-900)]">
            {title}
          </p>
        ) : null}
        {description ? (
          <p className="text-xs text-[var(--mono-600)]">{description}</p>
        ) : null}
      </div>
      {action ? <div>{action}</div> : null}
    </div>
  );
}
