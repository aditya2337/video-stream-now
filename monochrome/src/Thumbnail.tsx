import type { ReactNode } from "react";

type ThumbnailProps = {
  src?: string | null;
  alt: string;
  fallback?: ReactNode;
  badge?: ReactNode;
  height?: "sm" | "md" | "lg";
};

const heightMap = {
  sm: "h-24",
  md: "h-36",
  lg: "h-48",
};

export default function Thumbnail({
  src,
  alt,
  fallback,
  badge,
  height = "md",
}: ThumbnailProps) {
  const heightClass = heightMap[height];

  return (
    <div
      className={`relative flex ${heightClass} w-full items-center justify-center overflow-hidden bg-[var(--mono-100)]`}
    >
      {src ? (
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-cover"
        />
      ) : (
        fallback
      )}
      {badge !== undefined && badge !== null && (
        <span className="absolute bottom-2 right-2 bg-[var(--mono-900)] px-1.5 py-0.5 text-xs text-[var(--mono-0)]">
          {badge}
        </span>
      )}
    </div>
  );
}
