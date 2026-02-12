import type { HTMLAttributes, ReactNode } from "react";

const paddingMap = {
  4: "px-4 py-4",
  6: "px-6 py-6",
  8: "px-8 py-8",
  12: "px-12 py-12",
  16: "px-16 py-16",
};

const minHeightMap = {
  screen: "min-h-screen",
  full: "min-h-full",
};

const backgroundMap = {
  subtle: "bg-[var(--mono-50)]",
  base: "bg-[var(--mono-0)]",
};

type CenterPadding = keyof typeof paddingMap;
type CenterMinHeight = keyof typeof minHeightMap;
type CenterBackground = keyof typeof backgroundMap;

type CenterProps = HTMLAttributes<HTMLElement> & {
  children: ReactNode;
  minHeight?: CenterMinHeight;
  padding?: CenterPadding;
  background?: CenterBackground;
};

export default function Center({
  children,
  minHeight = "screen",
  padding = 6,
  background = "subtle",
  className = "",
  ...props
}: CenterProps) {
  const minHeightClass = minHeightMap[minHeight];
  const paddingClass = paddingMap[padding];
  const backgroundClass = backgroundMap[background];
  const classes = `flex items-center justify-center ${minHeightClass} ${paddingClass} ${backgroundClass} ${className}`.trim();

  return (
    <main className={classes} {...props}>
      {children}
    </main>
  );
}
