import type { Meta, StoryObj } from "@storybook/react";
import Switch from "./Switch";

const meta: Meta<typeof Switch> = {
  title: "Components/Switch",
  component: Switch,
};

export default meta;

type Story = StoryObj<typeof Switch>;

export const Playground: Story = {
  render: () => (
    <div className="border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <div className="flex flex-col gap-3">
        <Switch label="Live updates" defaultChecked />
        <Switch label="Nightly digest" />
      </div>
    </div>
  ),
};
