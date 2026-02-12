import Badge from "./Badge";

export default {
  title: "Components/Badge",
  component: Badge
};

export function Playground() {
  return (
    <div className="border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <div className="flex flex-wrap gap-3">
        <Badge tone="solid">Featured</Badge>
        <Badge tone="subtle">Draft</Badge>
        <Badge tone="outline">Archived</Badge>
      </div>
    </div>
  );
}
