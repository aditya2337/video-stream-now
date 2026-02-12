import type { HTMLAttributes, ReactNode } from "react";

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
};

const columnsMap = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
};

type GridGap = keyof typeof space;
type GridAlign = keyof typeof alignMap;
type GridColumns = keyof typeof columnsMap;

type GridProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  columns?: GridColumns;
  gap?: GridGap;
  align?: GridAlign;
};

export default function Grid({
  children,
  columns = 2,
  gap = 4,
  align,
  className = "",
  ...props
}: GridProps) {
  const gapClass = space[gap];
  const alignClass = align ? alignMap[align] : "";
  const columnsClass = columnsMap[columns];
  const classes = `grid ${columnsClass} ${gapClass} ${alignClass} ${className}`.trim();

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
}
