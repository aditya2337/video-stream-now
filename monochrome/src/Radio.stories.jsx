import Radio from "./Radio";

export default {
  title: "Components/Radio",
  component: Radio
};

export function Playground() {
  return (
    <div className="border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <div className="flex flex-col gap-3">
        <Radio name="mode" label="Single review" defaultChecked />
        <Radio name="mode" label="Team review" />
        <Radio name="mode" label="Board review" />
      </div>
    </div>
  );
}
