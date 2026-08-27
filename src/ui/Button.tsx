import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Icon } from "./Icon";

type Variant = "primary" | "secondary";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  /** Material Symbols glyph name, e.g. "add". */
  icon?: string;
  variant?: Variant;
  loading?: boolean;
}

const VARIANTS: Record<Variant, string> = {
  primary: "bg-primary text-on-primary hover:bg-primary/90 shadow-sm",
  secondary:
    "bg-surface text-primary border border-outline-variant hover:bg-surface-container-low",
};

export function Button({
  children,
  icon,
  variant = "primary",
  loading = false,
  disabled,
  className = "",
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`h-10 px-4 rounded font-label-sm text-label-sm flex items-center gap-2
                  justify-center transition-colors disabled:opacity-50
                  disabled:cursor-not-allowed ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {loading ? (
        <Icon name="progress_activity" className="text-[18px] animate-spin" />
      ) : (
        icon && <Icon name={icon} className="text-[18px]" />
      )}
      {children}
    </button>
  );
}
