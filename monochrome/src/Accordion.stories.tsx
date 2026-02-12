import type { Meta, StoryObj } from "@storybook/react";
import Accordion from "./Accordion";

const meta: Meta<typeof Accordion> = {
  title: "Components/Accordion",
  component: Accordion,
};

export default meta;

type Story = StoryObj<typeof Accordion>;

export const Playground: Story = {
  render: () => (
    <div className="max-w-lg border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <Accordion
        items={[
          {
            title: "How do we keep things monochrome?",
            content: "We rely on carefully tuned gray scales and type hierarchy.",
          },
          {
            title: "Do we use rounded corners?",
            content: "No, edges stay crisp for the core system components.",
          },
          {
            title: "Can this grow later?",
            content: "Yes, the structure is ready for scale.",
          },
        ]}
      />
    </div>
  ),
};
