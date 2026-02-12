import type { Meta, StoryObj } from "@storybook/react";
import Avatar from "./Avatar";

const meta: Meta<typeof Avatar> = {
  title: "Components/Avatar",
  component: Avatar,
};

export default meta;

type Story = StoryObj<typeof Avatar>;

export const Playground: Story = {
  render: () => (
    <div className="border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <div className="flex items-center gap-4">
        <Avatar name="Ari Lane" size="sm" />
        <Avatar name="Ari Lane" />
        <Avatar name="Ari Lane" size="lg" />
      </div>
    </div>
  ),
};
