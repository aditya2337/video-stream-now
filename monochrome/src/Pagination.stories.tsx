import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import Pagination from "./Pagination";

const meta: Meta<typeof Pagination> = {
  title: "Components/Pagination",
  component: Pagination,
};

export default meta;

type Story = StoryObj<typeof Pagination>;

export const Playground: Story = {
  render: () => {
    const [page, setPage] = useState(2);
    return (
      <div className="border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
        <Pagination current={page} total={5} onPageChange={setPage} />
      </div>
    );
  },
};
