import Checkbox from "./Checkbox";

export default {
  title: "Components/Checkbox",
  component: Checkbox
};

export function Playground() {
  return (
    <div className="border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <div className="flex flex-col gap-3">
        <Checkbox label="Email summaries" defaultChecked />
        <Checkbox label="Weekly snapshots" />
        <Checkbox label="Quarterly review" disabled />
      </div>
    </div>
  );
}
