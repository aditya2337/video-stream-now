import type { Meta, StoryObj } from "@storybook/react";
import Progress from "./Progress";

const meta: Meta<typeof Progress> = {
  title: "Components/Progress",
  component: Progress,
};

export default meta;

type Story = StoryObj<typeof Progress>;

export const Playground: Story = {
  render: () => (
    <div className="max-w-md border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <div className="flex flex-col gap-4">
        <Progress value={35} />
        <Progress value={72} />
      </div>
    </div>
  ),
};
