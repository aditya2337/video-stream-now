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

const alignMap = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

const whiteSpaceMap = {
  normal: "whitespace-normal",
  nowrap: "whitespace-nowrap",
  pre: "whitespace-pre",
  "pre-wrap": "whitespace-pre-wrap",
  "pre-line": "whitespace-pre-line",
};

type TextSize = keyof typeof sizeMap;
type TextWeight = keyof typeof weightMap;
type TextTone = keyof typeof toneMap;
type TextAlign = keyof typeof alignMap;
type TextWhiteSpace = keyof typeof whiteSpaceMap;

type TextOwnProps<T extends ElementType = "p"> = {
  children: ReactNode;
  size?: TextSize;
  weight?: TextWeight;
  tone?: TextTone;
  align?: TextAlign;
  whiteSpace?: TextWhiteSpace;
  as?: T;
};

type TextProps<T extends ElementType = "p"> = TextOwnProps<T> &
  Omit<ComponentPropsWithoutRef<T>, keyof TextOwnProps<T>>;

export default function Text<T extends ElementType = "p">({
  children,
  size = "base",
  weight = "normal",
  tone = "default",
  align,
  whiteSpace,
  as,
  className,
  ...props
}: TextProps<T>) {
  const Component = as || "p";
  const alignClass = align ? alignMap[align] : "";
  const whiteSpaceClass = whiteSpace ? whiteSpaceMap[whiteSpace] : "";
  const classes =
    `${sizeMap[size]} ${weightMap[weight]} ${toneMap[tone]} ${alignClass} ${whiteSpaceClass} ${className || ""}`.trim();

  return (
    <Component className={classes} {...props}>
      {children}
    </Component>
  );
}
