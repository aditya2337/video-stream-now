import type { ReactNode } from "react";
import { useState } from "react";
import Button from "./Button";

type DropdownItem = {
  id?: string | number;
  label: ReactNode;
  meta?: ReactNode;
  onClick: () => void;
};

type DropdownProps = {
  label: ReactNode;
  items: DropdownItem[];
  className?: string;
};

export default function Dropdown({
  label,
  items,
  className = ""
}: DropdownProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`relative inline-flex ${className}`.trim()}>
      <Button variant="secondary" onClick={() => setOpen((prev: boolean) => !prev)}>
        {label}
        <span aria-hidden>▾</span>
      </Button>
      {open ? (
        <div className="absolute right-0 top-full z-20 mt-2 w-52 border border-[var(--mono-200)] bg-[var(--mono-0)] shadow-[0_16px_32px_rgba(15,15,15,0.12)]">
          {items.map((item, index) => (
            <button
              key={item.id ?? index}
              type="button"
              onClick={() => {
                item.onClick();
                setOpen(false);
              }}
              className="flex w-full items-center justify-between px-4 py-2 text-sm text-[var(--mono-700)] hover:bg-[var(--mono-50)]"
            >
              {item.label}
              {item.meta ? (
                <span className="text-xs text-[var(--mono-500)]">
                  {item.meta}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
