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

const responsiveColumnsMap = {
  sm: { 1: "sm:grid-cols-1", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-4" },
  md: { 1: "md:grid-cols-1", 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-4" },
  lg: { 1: "lg:grid-cols-1", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4" },
  xl: { 1: "xl:grid-cols-1", 2: "xl:grid-cols-2", 3: "xl:grid-cols-3", 4: "xl:grid-cols-4" },
} as const;

type GridGap = keyof typeof space;
type GridAlign = keyof typeof alignMap;
type GridColumnCount = keyof typeof columnsMap;
type Breakpoint = keyof typeof responsiveColumnsMap;

type ResponsiveColumns = {
  base?: GridColumnCount;
  sm?: GridColumnCount;
  md?: GridColumnCount;
  lg?: GridColumnCount;
  xl?: GridColumnCount;
};

type GridProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  /** Number of columns. Pass a number for a fixed grid, or an object for responsive breakpoints. */
  columns?: GridColumnCount | ResponsiveColumns;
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

  let columnsClass: string;
  if (typeof columns === "number") {
    columnsClass = columnsMap[columns];
  } else {
    const parts: string[] = [];
    if (columns.base !== undefined) {
      parts.push(columnsMap[columns.base]);
    }
    for (const bp of ["sm", "md", "lg", "xl"] as Breakpoint[]) {
      if (columns[bp] !== undefined) {
        parts.push(responsiveColumnsMap[bp][columns[bp]!]);
      }
    }
    columnsClass = parts.join(" ");
  }

  const classes =
    `grid ${columnsClass} ${gapClass} ${alignClass} ${className}`.trim();

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
}
