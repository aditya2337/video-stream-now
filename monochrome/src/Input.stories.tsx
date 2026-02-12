import type { Meta, StoryObj } from "@storybook/react";
import Input from "./Input";

const meta: Meta<typeof Input> = {
  title: "Components/Input",
  component: Input,
  args: {
    label: "Email",
    placeholder: "name@monochrome.studio"
  }
};

export default meta;

type Story = StoryObj<typeof Input>;

export const Playground: Story = {
  render: (args) => (
    <div className="max-w-md border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <Input {...args} />
    </div>
  ),
};

export const WithHintAndError: Story = {
  render: () => (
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
  ),
};
