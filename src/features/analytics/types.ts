import type { ProgressTone } from "../../ui";

export interface DowntimeReasonRow {
  reason_code: string;
  description: string;
  category: "planned" | "unplanned";
  hours: number;
  events: number;
}

export interface MachineUtilisation {
  machine_code: string;
  machine_name: string;
  units_produced: number;
  target_units: number;
 
  utilization_pct: number | null;
  downtime_hours: number;
  availability_pct: number | null;
}


export interface AnalyticsSummary {
  from: string;
  to: string;

  total_output: number;

  total_downtime_hours: number;
  planned_downtime_hours: number;
  unplanned_downtime_hours: number;
  downtime_by_reason: DowntimeReasonRow[];

  orders_completed: number;
  orders_on_time: number;
  orders_late: number;
  orders_overdue_open: number;

  on_time_pct: number | null;

  per_machine: MachineUtilisation[];
}

export interface DateRange {
  from: string;
  to: string;
}

/**
 * The utilisation traffic light. Lives here, not in the table, so the number
 * and the bar beside it can never disagree about what counts as "behind".
 */
export const LOW_UTILISATION = 60;
export const TARGET_UTILISATION = 85;

export const utilisationTone = (pct: number | null): ProgressTone =>
  pct == null || pct >= TARGET_UTILISATION
    ? "success"
    : pct < LOW_UTILISATION
      ? "danger"
      : "warning";

export const formatNumber = (value: number | null | undefined) =>
  value == null ? "—" : value.toLocaleString();

export const formatPercent = (value: number | null | undefined) =>
  value == null ? "—" : `${value}%`;

export const formatHours = (value: number | null | undefined) =>
  value == null ? "—" : `${value.toLocaleString()}h`;
