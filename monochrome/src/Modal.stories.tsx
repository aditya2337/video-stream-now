import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import Modal from "./Modal";
import Button from "./Button";

const meta: Meta<typeof Modal> = {
  title: "Components/Modal",
  component: Modal,
};

export default meta;

type Story = StoryObj<typeof Modal>;

export const Playground: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <div className="border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
        <Button onClick={() => setOpen(true)}>Open modal</Button>
        <Modal
          title="Confirm request"
          description="This action will notify the entire team."
          open={open}
          onClose={() => setOpen(false)}
          primaryAction={{ label: "Confirm", onClick: () => setOpen(false) }}
          secondaryAction={{ label: "Cancel", onClick: () => setOpen(false) }}
        >
          Provide a clear summary for the team before sending.
        </Modal>
      </div>
    );
  },
};
