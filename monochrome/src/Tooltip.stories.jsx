import Tooltip from "./Tooltip";
import Button from "./Button";

export default {
  title: "Components/Tooltip",
  component: Tooltip
};

export function Playground() {
  return (
    <div className="border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <Tooltip content="Quick actions live here.">
        <Button size="sm">Hover me</Button>
      </Tooltip>
    </div>
  );
}
