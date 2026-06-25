import type { ButtonHTMLAttributes, LabelHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/classnames";

type ButtonVariant = "primary" | "secondary" | "ghost";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  busy?: boolean;
};

type ButtonLabelProps = LabelHTMLAttributes<HTMLLabelElement> & {
  variant?: ButtonVariant;
  children: ReactNode;
};

function variantClass(variant: ButtonVariant) {
  return `btn-${variant}`;
}

export function Button({
  variant = "secondary",
  busy = false,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button className={cn("btn", variantClass(variant), busy && "is-busy", className)} {...props}>
      {children}
    </button>
  );
}

export function ButtonLabel({
  variant = "secondary",
  className,
  children,
  ...props
}: ButtonLabelProps) {
  return (
    <label className={cn("btn", variantClass(variant), className)} {...props}>
      {children}
    </label>
  );
}
