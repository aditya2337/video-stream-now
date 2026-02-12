import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Tabs } from "./Tabs";

const meta: Meta<typeof Tabs> = {
  title: "Components/Tabs",
  component: Tabs,
};

export default meta;

type Story = StoryObj<typeof Tabs>;

export const Playground: Story = {
  render: () => {
    const [active, setActive] = useState("overview");
    return (
      <div className="border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
        <Tabs
          tabs={[
            { value: "overview", label: "Overview" },
            { value: "coverage", label: "Coverage" },
            { value: "people", label: "People" },
          ]}
          active={active}
          onChange={setActive}
        />
      </div>
    );
  },
};
