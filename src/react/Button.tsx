import type { ButtonHTMLAttributes } from "react";

import { cx } from "./utils";

export type ButtonVariant = "primary" | "accent" | "ghost" | "outline" | "secondary" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
};

export function Button({ className, variant = "ghost", size = "md", loading, disabled, type = "button", children, ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      data-kit="button"
      data-variant={variant}
      data-size={size}
      className={cx("exo-focus", className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {children}
    </button>
  );
}
