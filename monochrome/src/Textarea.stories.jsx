import Textarea from "./Textarea";

export default {
  title: "Components/Textarea",
  component: Textarea
};

export function Playground() {
  return (
    <div className="max-w-md border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <Textarea
        label="Project notes"
        placeholder="Capture the brief and key observations..."
        rows={4}
      />
    </div>
  );
}
