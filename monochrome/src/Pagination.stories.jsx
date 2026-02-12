import { useState } from "react";
import Pagination from "./Pagination";

export default {
  title: "Components/Pagination",
  component: Pagination
};

export function Playground() {
  const [page, setPage] = useState(2);
  return (
    <div className="border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <Pagination current={page} total={5} onPageChange={setPage} />
    </div>
  );
}
