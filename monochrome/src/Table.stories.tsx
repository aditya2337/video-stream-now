import type { Meta, StoryObj } from "@storybook/react";
import Table from "./Table";

const meta: Meta<typeof Table> = {
  title: "Components/Table",
  component: Table,
};

export default meta;

type Story = StoryObj<typeof Table>;

export const Playground: Story = {
  render: () => (
    <div className="border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <Table
        columns={[
          { key: "name", label: "Project" },
          { key: "owner", label: "Owner" },
          { key: "status", label: "Status" },
        ]}
        data={[
          { id: 1, name: "Monochrome", owner: "Ari", status: "In review" },
          { id: 2, name: "Signal", owner: "Noah", status: "Planning" },
          { id: 3, name: "Studio", owner: "Kim", status: "Approved" },
        ]}
      />
    </div>
  ),
};
