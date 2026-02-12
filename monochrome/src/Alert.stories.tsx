import type { Meta, StoryObj } from "@storybook/react";
import Alert from "./Alert";

const meta: Meta<typeof Alert> = {
  title: "Components/Alert",
  component: Alert,
};

export default meta;

type Story = StoryObj<typeof Alert>;

export const Playground: Story = {
  render: () => (
    <div className="max-w-lg border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <div className="flex flex-col gap-4">
        <Alert title="Editorial note" tone="info">
          Keep the layout sparse and the contrast intentional.
        </Alert>
        <Alert title="Review complete" tone="success">
          New assets are ready for client download.
        </Alert>
        <Alert title="Attention" tone="warning">
          Approvals are due by end of week.
        </Alert>
      </div>
    </div>
  ),
};
