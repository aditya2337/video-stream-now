import type { HTMLAttributes, ReactNode } from "react";

const levelMap = {
  1: { tag: "h1" as const, classes: "text-3xl font-bold" },
  2: { tag: "h2" as const, classes: "text-2xl font-bold" },
  3: { tag: "h3" as const, classes: "text-xl font-semibold" },
  4: { tag: "h4" as const, classes: "text-lg font-semibold" },
};

type HeadingLevel = keyof typeof levelMap;

type HeadingProps = HTMLAttributes<HTMLHeadingElement> & {
  children: ReactNode;
  level?: HeadingLevel;
};

export default function Heading({
  children,
  level = 2,
  className = "",
  ...props
}: HeadingProps) {
  const { tag: Tag, classes: levelClasses } = levelMap[level];
  const classes =
    `${levelClasses} text-[var(--mono-900)] ${className}`.trim();

  return (
    <Tag className={classes} {...props}>
      {children}
    </Tag>
  );
}
