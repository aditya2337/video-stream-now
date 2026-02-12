import { useState } from "react";
import { Tabs } from "./Tabs";

export default {
  title: "Components/Tabs",
  component: Tabs
};

export function Playground() {
  const [active, setActive] = useState("overview");
  return (
    <div className="border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <Tabs
        tabs={[
          { value: "overview", label: "Overview" },
          { value: "coverage", label: "Coverage" },
          { value: "people", label: "People" }
        ]}
        active={active}
        onChange={setActive}
      />
    </div>
  );
}
