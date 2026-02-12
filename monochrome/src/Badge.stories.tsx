import type { Meta, StoryObj } from "@storybook/react";
import Badge from "./Badge";

const meta: Meta<typeof Badge> = {
  title: "Components/Badge",
  component: Badge,
};

export default meta;

type Story = StoryObj<typeof Badge>;

export const Playground: Story = {
  render: () => (
    <div className="border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <div className="flex flex-wrap gap-3">
        <Badge tone="solid">Featured</Badge>
        <Badge tone="subtle">Draft</Badge>
        <Badge tone="outline">Archived</Badge>
      </div>
    </div>
  ),
};
