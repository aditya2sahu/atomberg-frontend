export type ProgressTone = "primary" | "success" | "warning" | "error";

const FILL: Record<ProgressTone, string> = {
  primary: "bg-primary",
  success: "bg-secondary",
  warning: "bg-on-tertiary-fixed-variant",
  error: "bg-error",
};

interface ProgressBarProps {
  /** 0–100. Clamped, so a machine running above target can't overflow the track. */
  percent: number;
  tone?: ProgressTone;
  /** Tailwind height class, e.g. "h-2" inline, "h-12" on the wall board. */
  height?: string;
  className?: string;
  label?: string;
}

export function ProgressBar({
  percent,
  tone = "primary",
  height = "h-2",
  className = "",
  label,
}: ProgressBarProps) {
  // Number.isFinite guards NaN from a 0/0 rate and Infinity from a bad divisor;
  // either would produce width:NaN% and silently render nothing.
  const clamped = Number.isFinite(percent)
    ? Math.max(0, Math.min(100, Math.round(percent)))
    : 0;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`w-full bg-surface-container rounded-full overflow-hidden ${height} ${className}`}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-500 ${FILL[tone]}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
