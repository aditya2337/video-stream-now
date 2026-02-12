import Toast from "./Toast";
import Button from "./Button";

export default {
  title: "Components/Toast",
  component: Toast
};

export function Playground() {
  return (
    <div className="max-w-md border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <Toast
        title="Saved"
        description="Your changes are available to the team."
        action={<Button size="sm">Undo</Button>}
      />
    </div>
  );
}
