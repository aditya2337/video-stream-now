import type { HTMLAttributes, ReactNode } from "react";

type HeaderProps = HTMLAttributes<HTMLElement> & {
  children: ReactNode;
};

export default function Header({
  children,
  className = "",
  ...props
}: HeaderProps) {
  const classes =
    `border-b border-[var(--mono-200)] bg-[var(--mono-50)] ${className}`.trim();

  return (
    <header className={classes} {...props}>
      {children}
    </header>
  );
}
