import type { HTMLAttributes, ReactNode } from "react";

const ratioMap = {
  "16/9": "aspect-video",
  "4/3": "aspect-[4/3]",
  "1/1": "aspect-square",
  "21/9": "aspect-[21/9]",
};

const backgroundMap = {
  none: "",
  dark: "bg-[var(--mono-950)]",
  base: "bg-[var(--mono-0)]",
  subtle: "bg-[var(--mono-100)]",
};

type AspectRatioValue = keyof typeof ratioMap;
type AspectRatioBackground = keyof typeof backgroundMap;

type AspectRatioProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  children: ReactNode;
  ratio?: AspectRatioValue;
  background?: AspectRatioBackground;
  center?: boolean;
};

export default function AspectRatio({
  children,
  ratio = "16/9",
  background = "none",
  center = false,
  className = "",
  ...props
}: AspectRatioProps) {
  const ratioClass = ratioMap[ratio];
  const bgClass = backgroundMap[background];
  const centerClass = center ? "flex items-center justify-center" : "";
  const classes =
    `relative w-full overflow-hidden ${ratioClass} ${bgClass} ${centerClass} ${className}`.trim();

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
}
