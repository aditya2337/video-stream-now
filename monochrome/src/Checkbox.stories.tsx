import type { Meta, StoryObj } from "@storybook/react";
import Checkbox from "./Checkbox";

const meta: Meta<typeof Checkbox> = {
  title: "Components/Checkbox",
  component: Checkbox,
};

export default meta;

type Story = StoryObj<typeof Checkbox>;

export const Playground: Story = {
  render: () => (
    <div className="border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <div className="flex flex-col gap-3">
        <Checkbox label="Email summaries" defaultChecked />
        <Checkbox label="Weekly snapshots" />
        <Checkbox label="Quarterly review" disabled />
      </div>
    </div>
  ),
};
