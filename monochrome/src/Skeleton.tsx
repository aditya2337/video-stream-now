type SkeletonProps = {
  className?: string;
};

export default function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse bg-gradient-to-r from-[var(--mono-100)] via-[var(--mono-50)] to-[var(--mono-100)] ${className}`.trim()}
    />
  );
}
