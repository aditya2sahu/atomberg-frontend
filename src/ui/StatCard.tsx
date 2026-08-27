import { Icon } from "./Icon";
import { Skeleton } from "./Skeleton";

export type StatTone = "neutral" | "success" | "warning" | "error";

const VALUE_COLOR: Record<StatTone, string> = {
  neutral: "text-primary",
  success: "text-secondary",
  warning: "text-on-tertiary-fixed-variant",
  error: "text-error",
};

const BORDER: Record<StatTone, string> = {
  neutral: "border-outline-variant",
  success: "border-outline-variant",
  warning: "border-outline-variant",
  error: "border-error",
};

interface StatCardProps {
  label: string;
  /** Pre-formatted. Pass "—" when the API returns null rather than inventing a 0. */
  value: string;
  /** Secondary line — a real breakdown, not a made-up trend. */
  hint?: string;
  icon?: string;
  tone?: StatTone;
  loading?: boolean;
}

/** One headline number. The manager reads these before any chart. */
export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "neutral",
  loading = false,
}: StatCardProps) {
  return (
    <div
      className={`bg-surface-container-lowest border rounded-xl p-4 flex flex-col
                  justify-between gap-2 min-h-32 ${BORDER[tone]}`}
    >
      <div className="flex justify-between items-start gap-2">
        <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wide">
          {label}
        </span>
        {icon && <Icon name={icon} className={`text-[20px] ${VALUE_COLOR[tone]}`} />}
      </div>

      <div>
        <div className={`font-data-mono text-display-lg-mobile ${VALUE_COLOR[tone]}`}>
          {loading ? <Skeleton width="60%" /> : value}
        </div>
        <p className="font-label-sm text-label-sm text-on-surface-variant mt-1">
          {loading ? <Skeleton width="80%" /> : hint}
        </p>
      </div>
    </div>
  );
}
