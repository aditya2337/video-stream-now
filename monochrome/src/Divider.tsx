type DividerProps = {
  className?: string;
};

export default function Divider({ className }: DividerProps) {
  const classes =
    `h-px w-full border-0 bg-[var(--mono-200)] ${className || ""}`.trim();

  return <hr className={classes} />;
}
