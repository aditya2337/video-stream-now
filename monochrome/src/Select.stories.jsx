import Select from "./Select";

export default {
  title: "Components/Select",
  component: Select
};

export function Playground() {
  return (
    <div className="max-w-md border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <Select label="Workspace" defaultValue="studio">
        <option value="studio">Monochrome Studio</option>
        <option value="press">Presshouse</option>
        <option value="agency">West Agency</option>
      </Select>
    </div>
  );
}
