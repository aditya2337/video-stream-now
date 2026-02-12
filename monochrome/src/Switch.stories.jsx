import Switch from "./Switch";

export default {
  title: "Components/Switch",
  component: Switch
};

export function Playground() {
  return (
    <div className="border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <div className="flex flex-col gap-3">
        <Switch label="Live updates" defaultChecked />
        <Switch label="Nightly digest" />
      </div>
    </div>
  );
}
