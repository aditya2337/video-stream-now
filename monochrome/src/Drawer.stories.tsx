import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import Drawer from "./Drawer";
import Button from "./Button";

const meta: Meta<typeof Drawer> = {
  title: "Components/Drawer",
  component: Drawer,
};

export default meta;

type Story = StoryObj<typeof Drawer>;

export const Playground: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <div className="border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
        <Button onClick={() => setOpen(true)}>Open drawer</Button>
        <Drawer title="Project settings" open={open} onClose={() => setOpen(false)}>
          Keep the workspace configurations aligned with the rest of the team.
        </Drawer>
      </div>
    );
  },
};
