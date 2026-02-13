import type {
  ComponentPropsWithoutRef,
  ElementType,
  ReactNode,
} from "react";

const sizeMap = {
  xs: "text-xs",
  sm: "text-sm",
  base: "text-base",
  lg: "text-lg",
};

const weightMap = {
  normal: "font-normal",
  medium: "font-medium",
  semibold: "font-semibold",
  bold: "font-bold",
};

const toneMap = {
  default: "text-[var(--mono-900)]",
  muted: "text-[var(--mono-600)]",
  subtle: "text-[var(--mono-400)]",
  danger: "text-[var(--mono-error)]",
};

type TextSize = keyof typeof sizeMap;
type TextWeight = keyof typeof weightMap;
type TextTone = keyof typeof toneMap;

type TextOwnProps<T extends ElementType = "p"> = {
  children: ReactNode;
  size?: TextSize;
  weight?: TextWeight;
  tone?: TextTone;
  as?: T;
};

type TextProps<T extends ElementType = "p"> = TextOwnProps<T> &
  Omit<ComponentPropsWithoutRef<T>, keyof TextOwnProps<T>>;

export default function Text<T extends ElementType = "p">({
  children,
  size = "base",
  weight = "normal",
  tone = "default",
  as,
  className,
  ...props
}: TextProps<T>) {
  const Component = as || "p";
  const classes =
    `${sizeMap[size]} ${weightMap[weight]} ${toneMap[tone]} ${className || ""}`.trim();

  return (
    <Component className={classes} {...props}>
      {children}
    </Component>
  );
}
