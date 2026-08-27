import type { ProgressTone } from "../../ui";

/** The four states floor_status can report for a machine. */
export const PACES = ["on_pace", "behind", "stopped", "idle"] as const;

export type Pace = (typeof PACES)[number];

interface PaceStyle {
  label: string;
  icon: string;
  chip: string;
  accent: string;
  bar: ProgressTone;
  card: string;
}

export const PACE_STYLE: Record<Pace, PaceStyle> = {
  on_pace: {
    label: "On Pace",
    icon: "check_circle",
    chip: "bg-secondary-container text-on-secondary-container",
    accent: "text-secondary",
    bar: "success",
    card: "bg-surface-container-lowest border-2 border-outline-variant",
  },
  behind: {
    label: "Behind",
    icon: "warning",
    chip: "bg-tertiary-fixed text-on-tertiary-fixed-variant",
    accent: "text-on-tertiary-fixed-variant",
    bar: "warning",
    card: "bg-surface-container-lowest border-2 border-outline-variant",
  },
  stopped: {
    label: "Stopped",
    icon: "error",
    chip: "bg-error text-on-error",
    accent: "text-error",
    bar: "error",
    card: "bg-error-container border-4 border-error",
  },
  idle: {
    label: "Idle",
    icon: "pause_circle",
    chip: "bg-surface-variant text-on-surface-variant",
    accent: "text-on-surface-variant",
    bar: "primary",
    card: "bg-surface-container-lowest border-2 border-outline-variant",
  },
};


export interface MachineStatus {
  machine_code: string;
  machine_name: string;
  pace: Pace;

  current_order: string | null;
  sku_code: string | null;
  qty_planned: number | null;
  units_completed: number | null;
  progress_pct: number | null;

  units_last_hour: number;
  target_units_per_hour: number;

  is_down: boolean;
  downtime_reason: string | null;
  downtime_category: string | null;
  down_since: string | null;
  down_minutes: number | null;
}

export interface FloorStatus {
  as_of: string;
  machines: MachineStatus[];
}


export function pacePercent(machine: MachineStatus): number {
  if (!machine.target_units_per_hour) return 0;
  return (100 * machine.units_last_hour) / machine.target_units_per_hour;
}
