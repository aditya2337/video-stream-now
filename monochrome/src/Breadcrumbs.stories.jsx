import Breadcrumbs from "./Breadcrumbs";

export default {
  title: "Components/Breadcrumbs",
  component: Breadcrumbs
};

export function Playground() {
  return (
    <div className="border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <Breadcrumbs
        items={[
          { label: "Home", href: "#" },
          { label: "Library", href: "#" },
          { label: "Monochrome" }
        ]}
      />
    </div>
  );
}
