import type { ImgHTMLAttributes } from "react";

const sizes = {
  sm: "h-8 w-8 text-xs",
  md: "h-12 w-12 text-sm",
  lg: "h-16 w-16 text-base"
};

type AvatarSize = keyof typeof sizes;

type AvatarProps = {
  name?: string;
  src?: string;
  size?: AvatarSize;
  className?: string;
  imgProps?: Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt">;
};

export default function Avatar({
  name = "",
  src,
  size = "md",
  className = "",
  imgProps,
}: AvatarProps) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  const classes = `flex items-center justify-center border border-[var(--mono-300)] bg-[var(--mono-100)] font-semibold text-[var(--mono-800)] ${
    sizes[size] || sizes.md
  } ${className}`.trim();

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`object-cover ${classes}`}
        {...imgProps}
      />
    );
  }

  return <div className={classes}>{initials || "?"}</div>;
}
