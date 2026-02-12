import Skeleton from "./Skeleton";

export default {
  title: "Components/Skeleton",
  component: Skeleton
};

export function Playground() {
  return (
    <div className="max-w-md border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <div className="flex flex-col gap-4">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    </div>
  );
}
