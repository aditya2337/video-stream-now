import Progress from "./Progress";

export default {
  title: "Components/Progress",
  component: Progress
};

export function Playground() {
  return (
    <div className="max-w-md border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <div className="flex flex-col gap-4">
        <Progress value={35} />
        <Progress value={72} />
      </div>
    </div>
  );
}
