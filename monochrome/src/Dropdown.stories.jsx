import Dropdown from "./Dropdown";

export default {
  title: "Components/Dropdown",
  component: Dropdown
};

export function Playground() {
  return (
    <div className="border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <Dropdown
        label="Actions"
        items={[
          { label: "Duplicate", onClick: () => {} },
          { label: "Archive", onClick: () => {} },
          { label: "Export", onClick: () => {}, meta: "PDF" }
        ]}
      />
    </div>
  );
}
