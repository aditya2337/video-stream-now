import type { HTMLAttributes, ReactNode } from "react";

type AppShellProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

export default function AppShell({
  children,
  className = "",
  ...props
}: AppShellProps) {
  const classes = `min-h-screen flex flex-col ${className}`.trim();

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
}
