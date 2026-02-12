import type { ReactNode } from "react";

const tones = {
  info: "border-[var(--mono-300)] bg-[var(--mono-50)] text-[var(--mono-900)]",
  success: "border-[var(--mono-300)] bg-[var(--mono-100)] text-[var(--mono-900)]",
  warning: "border-[var(--mono-warning)] bg-[var(--mono-100)] text-[var(--mono-900)]",
  danger: "border-[var(--mono-error)] bg-[var(--mono-100)] text-[var(--mono-900)]"
};

type AlertTone = keyof typeof tones;

type AlertProps = {
  title?: ReactNode;
  children?: ReactNode;
  tone?: AlertTone;
  className?: string;
};

export default function Alert({
  title,
  children,
  tone = "info",
  className = ""
}: AlertProps) {
  const classes = `border px-4 py-3.5 ${tones[tone] || tones.info} ${className}`.trim();

  return (
    <div role="alert" className={classes}>
      {title ? <p className="font-semibold">{title}</p> : null}
      {children ? <p className="text-sm text-[var(--mono-700)]">{children}</p> : null}
    </div>
  );
}
