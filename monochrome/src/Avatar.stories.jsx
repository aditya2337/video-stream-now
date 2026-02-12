import Avatar from "./Avatar";

export default {
  title: "Components/Avatar",
  component: Avatar
};

export function Playground() {
  return (
    <div className="border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <div className="flex items-center gap-4">
        <Avatar name="Ari Lane" size="sm" />
        <Avatar name="Ari Lane" />
        <Avatar name="Ari Lane" size="lg" />
      </div>
    </div>
  );
}
