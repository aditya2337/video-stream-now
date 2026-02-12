import type { ButtonHTMLAttributes } from "react";

const baseClass =
  "inline-flex items-center justify-center gap-2 border border-transparent font-semibold tracking-[0.01em] transition-[background-color,border-color,color,transform,box-shadow] duration-150 ease-out focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--mono-200)] disabled:cursor-not-allowed disabled:opacity-55";

const variants = {
  primary:
    "bg-[var(--mono-900)] text-[var(--mono-0)] border-[var(--mono-900)] shadow-[0_6px_18px_rgba(15,15,15,0.2)] hover:enabled:bg-[var(--mono-800)] hover:enabled:border-[var(--mono-800)] hover:enabled:-translate-y-px",
  secondary:
    "bg-[var(--mono-100)] text-[var(--mono-900)] border-[var(--mono-200)] hover:enabled:bg-[var(--mono-200)] hover:enabled:border-[var(--mono-300)]",
  outline:
    "bg-transparent text-[var(--mono-900)] border-[var(--mono-400)] hover:enabled:bg-[var(--mono-50)] hover:enabled:border-[var(--mono-600)]",
  ghost:
    "bg-transparent text-[var(--mono-700)] border-transparent hover:enabled:bg-[var(--mono-100)] hover:enabled:text-[var(--mono-900)]"
};

const sizes = {
  sm: "px-3 py-1.5 text-sm leading-tight",
  md: "px-4 py-2 text-[0.95rem] leading-tight",
  lg: "px-5 py-2.5 text-[1.05rem] leading-tight"
};

type ButtonVariant = keyof typeof variants;
type ButtonSize = keyof typeof sizes;

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
  ...props
}: ButtonProps) {
  const variantClass = variants[variant];
  const sizeClass = sizes[size];
  const widthClass = fullWidth ? "w-full" : "";
  const classes = `${baseClass} ${variantClass} ${sizeClass} ${widthClass} ${className}`.trim();

  return (
    <button className={classes} type="button" {...props}>
      {children}
    </button>
  );
}
