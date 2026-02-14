import type { DragEvent, ReactNode } from "react";

const baseClass =
  "relative flex min-h-[200px] w-full cursor-pointer flex-col items-center justify-center gap-3 border-2 border-dashed border-[var(--mono-300)] bg-[var(--mono-50)] px-6 py-10 transition-[background-color,border-color] duration-150 ease-out hover:border-[var(--mono-500)] hover:bg-[var(--mono-100)]";

const activeClass =
  "border-[var(--mono-900)] bg-[var(--mono-100)]";

const disabledClass =
  "cursor-not-allowed opacity-55 hover:border-[var(--mono-300)] hover:bg-[var(--mono-50)]";

type DropZoneProps = {
  children?: ReactNode;
  accept?: string;
  disabled?: boolean;
  active?: boolean;
  className?: string;
  onFileSelect?: (files: FileList) => void;
  onDragOver?: (e: DragEvent<HTMLDivElement>) => void;
  onDragLeave?: (e: DragEvent<HTMLDivElement>) => void;
  onDrop?: (e: DragEvent<HTMLDivElement>) => void;
};

export default function DropZone({
  children,
  accept,
  disabled = false,
  active = false,
  className = "",
  onFileSelect,
  onDragOver,
  onDragLeave,
  onDrop,
}: DropZoneProps) {
  const stateClass = disabled
    ? disabledClass
    : active
      ? activeClass
      : "";

  const classes =
    `${baseClass} ${stateClass} ${className}`.trim();

  const handleClick = () => {
    if (disabled) return;
    const input = document.createElement("input");
    input.type = "file";
    if (accept) input.accept = accept;
    input.onchange = () => {
      if (input.files && input.files.length > 0 && onFileSelect) {
        onFileSelect(input.files);
      }
    };
    input.click();
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    onDragOver?.(e);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    onDragLeave?.(e);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    onDrop?.(e);
    if (e.dataTransfer.files.length > 0 && onFileSelect) {
      onFileSelect(e.dataTransfer.files);
    }
  };

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      className={classes}
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleClick();
        }
      }}
    >
      {children || (
        <>
          <span className="text-sm font-semibold text-[var(--mono-700)]">
            Drop a file here or click to browse
          </span>
          <span className="text-xs text-[var(--mono-500)]">
            {accept
              ? `Accepted formats: ${accept}`
              : "All file types accepted"}
          </span>
        </>
      )}
    </div>
  );
}
