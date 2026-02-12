import type { Meta, StoryObj } from "@storybook/react";
import Toast from "./Toast";
import Button from "./Button";

const meta: Meta<typeof Toast> = {
  title: "Components/Toast",
  component: Toast,
};

export default meta;

type Story = StoryObj<typeof Toast>;

export const Playground: Story = {
  render: () => (
    <div className="max-w-md border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <Toast
        title="Saved"
        description="Your changes are available to the team."
        action={<Button size="sm">Undo</Button>}
      />
    </div>
  ),
};
