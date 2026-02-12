import type { Meta, StoryObj } from "@storybook/react";
import Select from "./Select";

const meta: Meta<typeof Select> = {
  title: "Components/Select",
  component: Select,
};

export default meta;

type Story = StoryObj<typeof Select>;

export const Playground: Story = {
  render: () => (
    <div className="max-w-md border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <Select label="Workspace" defaultValue="studio">
        <option value="studio">Monochrome Studio</option>
        <option value="press">Presshouse</option>
        <option value="agency">West Agency</option>
      </Select>
    </div>
  ),
};
