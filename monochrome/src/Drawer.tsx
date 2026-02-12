import type { ReactNode } from "react";
import Button from "./Button";

type DrawerProps = {
  title: ReactNode;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
};

export default function Drawer({ title, open, onClose, children }: DrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40">
      <div
        className="absolute inset-0 bg-[rgba(15,15,15,0.4)]"
        onClick={onClose}
        aria-hidden
      />
      <div className="absolute right-0 top-0 h-full w-full max-w-md border-l border-[var(--mono-200)] bg-[var(--mono-0)] shadow-[0_24px_60px_rgba(15,15,15,0.25)]">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--mono-100)] px-6 py-5">
          <div>
            <h3 className="text-lg font-semibold text-[var(--mono-900)]">
              {title}
            </h3>
            <p className="text-sm text-[var(--mono-600)]">
              Manage settings in one place.
            </p>
          </div>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>
        <div className="px-6 py-5 text-sm text-[var(--mono-700)]">
          {children}
        </div>
      </div>
    </div>
  );
}
