import type { ReactNode } from "react";

type TabItem = {
  label: ReactNode;
  value: string;
};

type TabsProps = {
  tabs: TabItem[];
  active: string;
  onChange: (value: string) => void;
  className?: string;
};

export function Tabs({ tabs, active, onChange, className = "" }: TabsProps) {
  return (
    <div className={`inline-flex border border-[var(--mono-200)] ${className}`.trim()}>
      {tabs.map((tab) => {
        const isActive = tab.value === active;
        return (
          <button
            key={tab.value}
            type="button"
            onClick={() => onChange(tab.value)}
            className={`px-4 py-2.5 text-sm font-semibold transition-colors duration-150 ${
              isActive
                ? "bg-[var(--mono-900)] text-[var(--mono-0)]"
                : "bg-[var(--mono-0)] text-[var(--mono-700)] hover:bg-[var(--mono-100)]"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
