import type { Meta, StoryObj } from "@storybook/react";
import Dropdown from "./Dropdown";

const meta: Meta<typeof Dropdown> = {
  title: "Components/Dropdown",
  component: Dropdown,
};

export default meta;

type Story = StoryObj<typeof Dropdown>;

export const Playground: Story = {
  render: () => (
    <div className="border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <Dropdown
        label="Actions"
        items={[
          { label: "Duplicate", onClick: () => {} },
          { label: "Archive", onClick: () => {} },
          { label: "Export", onClick: () => {}, meta: "PDF" },
        ]}
      />
    </div>
  ),
};
