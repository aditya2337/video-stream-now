import type { Meta, StoryObj } from "@storybook/react";
import Button from "./Button";

const meta: Meta<typeof Button> = {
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

export default meta;

type Story = StoryObj<typeof Button>;

export const Playground: Story = {
  render: (args) => (
    <div className="border border-[var(--mono-100)] bg-gradient-to-br from-[var(--mono-50)] to-[var(--mono-0)] p-6">
      <Button {...args} />
    </div>
  )
};

export const Variants: Story = {
  render: () => (
    <div className="border border-[var(--mono-100)] bg-gradient-to-br from-[var(--mono-50)] to-[var(--mono-0)] p-6">
      <div className="flex flex-wrap gap-3">
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
      </div>
    </div>
  )
};

export const Sizes: Story = {
  render: () => (
    <div className="border border-[var(--mono-100)] bg-gradient-to-br from-[var(--mono-50)] to-[var(--mono-0)] p-6">
      <div className="flex flex-wrap items-end gap-3">
        <Button size="sm">Small</Button>
        <Button size="md">Medium</Button>
        <Button size="lg">Large</Button>
      </div>
    </div>
  )
};

export const WithIcons: Story = {
  render: () => (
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
  )
};
