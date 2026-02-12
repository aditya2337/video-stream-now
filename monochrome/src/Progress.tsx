type ProgressProps = {
  value?: number;
  className?: string;
};

export default function Progress({ value = 0, className = "" }: ProgressProps) {
  return (
    <div
      className={`h-2 w-full border border-[var(--mono-200)] bg-[var(--mono-50)] ${className}`.trim()}
    >
      <div
        className="h-full bg-[var(--mono-900)]"
        style={{ width: `${Math.min(Math.max(value, 0), 100)}%` }}
      />
    </div>
  );
}
