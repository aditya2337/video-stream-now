import Button from "./Button";

export default {
  title: "Components/Button",
  component: Button,
  args: {
    children: "Button",
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "secondary", "outline", "ghost"],
    },
    size: {
      control: "select",
      options: ["sm", "md", "lg"],
    },
  },
};

export function Playground(args) {
  return (
    <div className="border border-[var(--mono-100)] bg-gradient-to-br from-[var(--mono-50)] to-[var(--mono-0)] p-6">
      <Button {...args} />
    </div>
  );
}

export function Variants() {
  return (
    <div className="border border-[var(--mono-100)] bg-gradient-to-br from-[var(--mono-50)] to-[var(--mono-0)] p-6">
      <div className="flex flex-wrap gap-3">
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
      </div>
    </div>
  );
}

export function Sizes() {
  return (
    <div className="border border-[var(--mono-100)] bg-gradient-to-br from-[var(--mono-50)] to-[var(--mono-0)] p-6">
      <div className="flex flex-wrap items-end gap-3">
        <Button size="sm">Small</Button>
        <Button size="md">Medium</Button>
        <Button size="lg">Large</Button>
      </div>
    </div>
  );
}

export function WithIcons() {
  return (
    <div className="border border-[var(--mono-100)] bg-gradient-to-br from-[var(--mono-50)] to-[var(--mono-0)] p-6">
      <div className="flex flex-wrap gap-3">
        <Button>
          <span aria-hidden>+</span>
          Add item
        </Button>
        <Button variant="secondary">
          Continue
          <span aria-hidden>&rarr;</span>
        </Button>
      </div>
    </div>
  );
}
