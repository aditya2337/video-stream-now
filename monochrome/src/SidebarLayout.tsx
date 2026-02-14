import type { HTMLAttributes, ReactNode } from "react";

const sidebarWidthMap = {
  320: "lg:w-80",
  360: "lg:w-[360px]",
  400: "lg:w-[400px]",
};

const gapMap = {
  4: "gap-4",
  5: "gap-5",
  6: "gap-6",
  8: "gap-8",
};

type SidebarWidth = keyof typeof sidebarWidthMap;
type SidebarGap = keyof typeof gapMap;

type SidebarLayoutProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  /** Content for the sidebar area */
  sidebar: ReactNode;
  /** Sidebar width in px (applied at lg breakpoint). Default: 360 */
  sidebarWidth?: SidebarWidth;
  /** Gap between main content and sidebar. Default: 6 */
  gap?: SidebarGap;
};

/**
 * Responsive two-column layout with a sidebar.
 *
 * - On mobile/tablet: stacks vertically (main content first, then sidebar).
 * - On large screens (lg+): side-by-side with the sidebar on the right.
 */
export default function SidebarLayout({
  children,
  sidebar,
  sidebarWidth = 360,
  gap = 6,
  className = "",
  ...props
}: SidebarLayoutProps) {
  const gapClass = gapMap[gap];
  const widthClass = sidebarWidthMap[sidebarWidth];

  return (
    <div
      className={`flex flex-col lg:flex-row ${gapClass} lg:items-start ${className}`.trim()}
      {...props}
    >
      <div className="flex-1 min-w-0">{children}</div>
      <aside className={`w-full flex-shrink-0 ${widthClass}`}>{sidebar}</aside>
    </div>
  );
}
