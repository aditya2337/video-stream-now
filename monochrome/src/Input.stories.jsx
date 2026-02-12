import Input from "./Input";

export default {
  title: "Components/Input",
  component: Input,
  args: {
    label: "Email",
    placeholder: "name@monochrome.studio"
  }
};

export function Playground(args) {
  return (
    <div className="max-w-md border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <Input {...args} />
    </div>
  );
}

export function WithHintAndError() {
  return (
    <div className="max-w-md border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <div className="flex flex-col gap-4">
        <Input label="Full name" hint="Appears on invoices." placeholder="Ari Lane" />
        <Input
          label="Work email"
          placeholder="hello@monochrome.studio"
          error="Please use a company email."
        />
      </div>
    </div>
  );
}
