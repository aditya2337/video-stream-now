import type { ReactNode } from "react";

const sizes = {
  sm: "w-full max-w-sm",
  md: "w-full max-w-md",
  lg: "w-full max-w-lg",
};

type CardSize = keyof typeof sizes;

type CardProps = {
  children: ReactNode;
  size?: CardSize;
  className?: string;
};

type CardHeaderProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  className?: string;
};

type CardSectionProps = {
  children: ReactNode;
  className?: string;
};

export function Card({ children, size, className = "" }: CardProps) {
  const sizeClass = size ? sizes[size] : "";
  return (
    <div
      className={`border border-[var(--mono-200)] bg-[var(--mono-0)] shadow-[0_18px_40px_rgba(15,15,15,0.08)] ${sizeClass} ${className}`.trim()}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  action,
  className = "",
}: CardHeaderProps) {
  return (
    <div className={`flex items-start justify-between gap-4 border-b border-[var(--mono-100)] px-6 py-5 ${className}`.trim()}>
      <div className="flex flex-col gap-1">
        <h3 className="text-lg font-semibold text-[var(--mono-900)]">
          {title}
        </h3>
        {subtitle ? (
          <p className="text-sm text-[var(--mono-600)]">{subtitle}</p>
        ) : null}
      </div>
      {action ? <div>{action}</div> : null}
    </div>
  );
}

export function CardBody({ children, className = "" }: CardSectionProps) {
  return <div className={`px-6 py-5 ${className}`.trim()}>{children}</div>;
}

export function CardFooter({ children, className = "" }: CardSectionProps) {
  return (
    <div className={`border-t border-[var(--mono-100)] px-6 py-5 ${className}`.trim()}>
      {children}
    </div>
  );
}
