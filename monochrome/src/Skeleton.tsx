type SkeletonProps = {
  className?: string;
};

export default function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse bg-[var(--mono-200)] bg-gradient-to-r from-[var(--mono-200)] via-[var(--mono-100)] to-[var(--mono-200)] ${className}`.trim()}
    />
  );
}
