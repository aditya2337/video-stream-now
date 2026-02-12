const space = {
  1: "gap-1",
  2: "gap-2",
  3: "gap-3",
  4: "gap-4",
  5: "gap-5",
  6: "gap-6",
  8: "gap-8",
  10: "gap-10",
  12: "gap-12",
  16: "gap-16",
};

const alignMap = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
  baseline: "items-baseline",
};

const justifyMap = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
};

export default function Cluster({
  children,
  gap = 3,
  align = "center",
  justify,
  wrap = true,
  className = "",
  ...props
}) {
  const gapClass = space[gap] || "gap-3";
  const alignClass = alignMap[align] || "";
  const justifyClass = justifyMap[justify] || "";
  const wrapClass = wrap ? "flex-wrap" : "";
  const classes = `flex ${wrapClass} ${gapClass} ${alignClass} ${justifyClass} ${className}`.trim();

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
}
