import type { AnchorHTMLAttributes, ReactNode } from "react";

type LinkOverlayProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  children: ReactNode;
};

/**
 * A block-level anchor with reset styles (no underline, inherit color).
 * Use to wrap Card or other components to make them fully clickable links.
 */
export default function LinkOverlay({
  children,
  ...props
}: LinkOverlayProps) {
  return (
    <a
      className="block text-inherit no-underline"
      {...props}
    >
      {children}
    </a>
  );
}
