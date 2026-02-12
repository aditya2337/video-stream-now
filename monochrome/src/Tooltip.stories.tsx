import type { Meta, StoryObj } from "@storybook/react";
import Tooltip from "./Tooltip";
import Button from "./Button";

const meta: Meta<typeof Tooltip> = {
  title: "Components/Tooltip",
  component: Tooltip,
};

export default meta;

type Story = StoryObj<typeof Tooltip>;

export const Playground: Story = {
  render: () => (
    <div className="border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <Tooltip content="Quick actions live here.">
        <Button size="sm">Hover me</Button>
      </Tooltip>
    </div>
  ),
};
