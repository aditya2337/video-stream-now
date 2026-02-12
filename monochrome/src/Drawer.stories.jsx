import { useState } from "react";
import Drawer from "./Drawer";
import Button from "./Button";

export default {
  title: "Components/Drawer",
  component: Drawer
};

export function Playground() {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-[var(--mono-100)] bg-[var(--mono-0)] p-6">
      <Button onClick={() => setOpen(true)}>Open drawer</Button>
      <Drawer title="Project settings" open={open} onClose={() => setOpen(false)}>
        Keep the workspace configurations aligned with the rest of the team.
      </Drawer>
    </div>
  );
}
