import type { ReactNode } from "react";
import { useState } from "react";

type AccordionItem = {
  id?: string | number;
  title: ReactNode;
  content: ReactNode;
};

type AccordionProps = {
  items: AccordionItem[];
  className?: string;
};

export default function Accordion({ items, className = "" }: AccordionProps) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className={`border border-[var(--mono-200)] ${className}`.trim()}>
      {items.map((item, index) => {
        const open = index === openIndex;
        return (
          <div
            key={item.id ?? index}
            className="border-b border-[var(--mono-100)] last:border-b-0"
          >
            <button
              type="button"
              className="flex w-full items-center justify-between px-4 py-3.5 text-left text-sm font-semibold text-[var(--mono-800)] hover:bg-[var(--mono-50)]"
              onClick={() => setOpenIndex(open ? -1 : index)}
            >
              {item.title}
              <span className="text-xs text-[var(--mono-500)]">
                {open ? "–" : "+"}
              </span>
            </button>
            {open ? (
              <div className="px-4 pb-4 text-sm text-[var(--mono-600)]">
                {item.content}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
