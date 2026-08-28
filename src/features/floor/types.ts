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
    chip: "bg-success text-on-success",
    accent: "text-success",
    bar: "success",
    card: "bg-surface-container-lowest border-2 border-outline-variant",
  },
  behind: {
    label: "Behind",
    icon: "warning",
    chip: "bg-warning text-on-warning",
    accent: "text-on-warning",
    bar: "warning",
    card: "bg-surface-container-lowest border-2 border-outline-variant",
  },
  stopped: {
    label: "Stopped",
    icon: "error",
    chip: "bg-danger text-on-danger",
    accent: "text-danger",
    bar: "danger",
    card: "bg-danger/10 border-4 border-danger",
  },
  idle: {
    label: "Idle",
    icon: "pause_circle",
    chip: "bg-surface-container-highest text-on-surface-variant",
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
