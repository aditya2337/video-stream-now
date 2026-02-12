import type { Meta, StoryObj } from "@storybook/react";
import Textarea from "./Textarea";

const meta: Meta<typeof Textarea> = {
  title: "Components/Textarea",
  component: Textarea,
};

export default meta;

type Story = StoryObj<typeof Textarea>;

export const Playground: Story = {
  render: () => (
    <div className="max-w-md border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <Textarea
        label="Project notes"
        placeholder="Capture the brief and key observations..."
        rows={4}
      />
    </div>
  ),
};
