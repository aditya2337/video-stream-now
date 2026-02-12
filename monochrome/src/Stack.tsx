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

const justifyMap = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
};

type StackGap = keyof typeof space;
type StackAlign = keyof typeof alignMap;
type StackJustify = keyof typeof justifyMap;

type StackProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  gap?: StackGap;
  align?: StackAlign;
  justify?: StackJustify;
};

export default function Stack({
  children,
  gap = 4,
  align,
  justify,
  className = "",
  ...props
}: StackProps) {
  const gapClass = space[gap];
  const alignClass = align ? alignMap[align] : "";
  const justifyClass = justify ? justifyMap[justify] : "";
  const classes = `flex flex-col ${gapClass} ${alignClass} ${justifyClass} ${className}`.trim();

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
}
