type SkeletonWidth = "full" | "3/4" | "1/2" | "1/3" | "1/4";
type SkeletonVariant = "rectangular" | "circular";

const widthMap: Record<SkeletonWidth, string> = {
  full: "w-full",
  "3/4": "w-3/4",
  "1/2": "w-1/2",
  "1/3": "w-1/3",
  "1/4": "w-1/4",
};

const heightMap: Record<number, string> = {
  3: "h-3",
  4: "h-4",
  8: "h-8",
  10: "h-10",
  12: "h-12",
  20: "h-20",
  36: "h-36",
};

const sizeMap: Record<number, string> = {
  8: "h-8 w-8",
  10: "h-10 w-10",
  12: "h-12 w-12",
  16: "h-16 w-16",
};

type SkeletonProps = {
  width?: SkeletonWidth;
  height?: keyof typeof heightMap;
  /** Fixed square size — overrides width and height. Useful with variant="circular". */
  size?: keyof typeof sizeMap;
  variant?: SkeletonVariant;
  className?: string;
};

export default function Skeleton({
  width = "full",
  height = 4,
  size,
  variant = "rectangular",
  className = "",
}: SkeletonProps) {
  const roundedClass = variant === "circular" ? "rounded-full" : "";

  let dimensionClasses: string;
  if (size !== undefined) {
    dimensionClasses = sizeMap[size] || "h-4 w-4";
  } else {
    dimensionClasses = `${widthMap[width]} ${heightMap[height] || "h-4"}`;
  }

  return (
    <div
      className={`animate-pulse bg-[var(--mono-200)] bg-gradient-to-r from-[var(--mono-200)] via-[var(--mono-100)] to-[var(--mono-200)] ${dimensionClasses} ${roundedClass} ${className}`.trim()}
    />
  );
}
