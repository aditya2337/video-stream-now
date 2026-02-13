import type { HTMLAttributes, ReactNode } from "react";

const maxWidthMap = {
  sm: "max-w-3xl",
  md: "max-w-5xl",
  lg: "max-w-7xl",
  full: "max-w-full",
};

const paddingXMap = {
  4: "px-4",
  6: "px-6",
  8: "px-8",
};

const paddingYMap = {
  0: "py-0",
  3: "py-3",
  4: "py-4",
  6: "py-6",
  8: "py-8",
  10: "py-10",
  12: "py-12",
};

type ContainerMaxWidth = keyof typeof maxWidthMap;
type ContainerPaddingX = keyof typeof paddingXMap;
type ContainerPaddingY = keyof typeof paddingYMap;

type ContainerProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  maxWidth?: ContainerMaxWidth;
  paddingX?: ContainerPaddingX;
  paddingY?: ContainerPaddingY;
};

export default function Container({
  children,
  maxWidth = "lg",
  paddingX = 6,
  paddingY = 0,
  className = "",
  ...props
}: ContainerProps) {
  const classes =
    `mx-auto ${maxWidthMap[maxWidth]} ${paddingXMap[paddingX]} ${paddingYMap[paddingY]} ${className}`.trim();

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
}
