import type { ReactNode } from "react";
import { Icon } from "./Icon";

export type BadgeTone = "neutral" | "info" | "success" | "warning" | "danger";

const TONES: Record<BadgeTone, string> = {
  neutral: "bg-surface-container-highest text-on-surface-variant border border-outline-variant",
  info: "bg-surface-container-highest text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/25 text-on-warning",
  danger: "bg-danger/10 text-danger",
};

interface BadgeProps {
  tone?: BadgeTone;
  icon?: string;
  /** Small filled circle instead of an icon — reads as "live" at a glance. */
  dot?: boolean;
  children: ReactNode;
}

export function Badge({ tone = "neutral", icon, dot, children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 px-2 py-1 rounded
                  font-label-sm text-label-sm ${TONES[tone]}`}
    >
      {dot && <span className="w-2 h-2 rounded-full bg-current" />}
      {icon && !dot && <Icon name={icon} className="text-[14px]" />}
      {children}
    </span>
  );
}
