import type { ReactNode } from "react";
import Button from "./Button";

type ModalAction = {
  label: ReactNode;
  onClick: () => void;
};

type ModalProps = {
  title: ReactNode;
  description?: ReactNode;
  open: boolean;
  onClose: () => void;
  primaryAction?: ModalAction;
  secondaryAction?: ModalAction;
  children: ReactNode;
};

export default function Modal({
  title,
  description,
  open,
  onClose,
  primaryAction,
  secondaryAction,
  children
}: ModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(15,15,15,0.5)] p-6">
      <div className="w-full max-w-lg border border-[var(--mono-200)] bg-[var(--mono-0)] shadow-[0_24px_60px_rgba(15,15,15,0.25)]">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--mono-100)] px-6 py-5">
          <div>
            <h3 className="text-lg font-semibold text-[var(--mono-900)]">
              {title}
            </h3>
            {description ? (
              <p className="text-sm text-[var(--mono-600)]">{description}</p>
            ) : null}
          </div>
          <button
            type="button"
            className="text-sm font-semibold text-[var(--mono-600)] hover:text-[var(--mono-900)]"
            onClick={onClose}
          >
            Close
          </button>
        </div>
        <div className="px-6 py-5 text-sm text-[var(--mono-700)]">{children}</div>
        <div className="flex flex-wrap justify-end gap-3 border-t border-[var(--mono-100)] px-6 py-5">
          {secondaryAction ? (
            <Button variant="secondary" onClick={secondaryAction.onClick}>
              {secondaryAction.label}
            </Button>
          ) : null}
          {primaryAction ? (
            <Button onClick={primaryAction.onClick}>{primaryAction.label}</Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
