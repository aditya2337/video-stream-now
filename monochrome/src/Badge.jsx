const tones = {
  solid: "bg-[var(--mono-900)] text-[var(--mono-0)]",
  subtle: "bg-[var(--mono-100)] text-[var(--mono-900)]",
  outline: "border border-[var(--mono-300)] text-[var(--mono-800)]"
};

export default function Badge({
  children,
  tone = "subtle",
  className = ""
}) {
  const classes = `inline-flex items-center gap-2 px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.08em] ${
    tones[tone] || tones.subtle
  } ${className}`.trim();

  return <span className={classes}>{children}</span>;
}
