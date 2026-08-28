import type { BadgeTone } from "../../ui";

export const ORDER_STATUSES = [
  "planned",
  "pending",
  "released",
  "in_progress",
  "on_hold",
  "completed",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

interface StatusStyle {
  label: string;
  tone: BadgeTone;
  icon?: string;
  dot?: boolean;
}


export const STATUS_STYLE: Record<OrderStatus, StatusStyle> = {
  planned:     { label: "Planned",     tone: "neutral", icon: "edit_calendar" },
  pending:     { label: "Pending",     tone: "neutral", icon: "schedule" },
  released:    { label: "Released",    tone: "info",    icon: "outbound" },
  in_progress: { label: "In Progress", tone: "success", dot: true },
  on_hold:     { label: "On Hold",     tone: "warning", icon: "pause_circle" },
  completed:   { label: "Completed",   tone: "neutral", icon: "check_circle" },
  cancelled:   { label: "Cancelled",   tone: "danger",   icon: "cancel" },
};

const TERMINAL_STATUSES: OrderStatus[] = ["completed", "cancelled"];

export const isTerminal = (status: OrderStatus) => TERMINAL_STATUSES.includes(status);

export const ORDER_PRIORITIES = ["low", "normal", "high"] as const;

export type OrderPriority = (typeof ORDER_PRIORITIES)[number];

interface PriorityStyle {
  label: string;
  className: string;
  icon?: string;
}

export const PRIORITY_STYLE: Record<OrderPriority, PriorityStyle> = {
  low:    { label: "Low",    className: "text-on-surface-variant" },
  normal: { label: "Normal", className: "text-on-surface-variant" },
  high:   { label: "High",   className: "text-danger", icon: "priority_high" },
};

export const STATUS_OPTIONS = ORDER_STATUSES.map((value) => ({
  value,
  label: STATUS_STYLE[value].label,
}));

export const PRIORITY_OPTIONS = ORDER_PRIORITIES.map((value) => ({
  value,
  label: PRIORITY_STYLE[value].label,
}));

export interface Order {
  order_no: string;
  sku_code: string;
  qty_planned: number;
  due_date: string;
  priority: OrderPriority;
  status: OrderStatus;
  machine_code: string;

  created_at?: string;
  updated_at?: string;

  units_done: number;
  progress_pct: number;
  derived_status: OrderStatus;
  status_mismatch: boolean;
  is_late: boolean;
  projected_completion?: string | null;
}

export interface OrderFilters {
  search: string;
  status: string;
  priority: string;
  machine: string;
  due_from: string;
  due_to: string;
  page: number;
  page_size: number;
}

export const EMPTY_FILTERS: OrderFilters = {
  search: "",
  status: "",
  priority: "",
  machine: "",
  due_from: "",
  due_to: "",
  page: 1,
  page_size: 20,
};


export interface OrderFormState {
  order_no: string;
  sku_code: string;
  machine_code: string;
  qty_planned: number | "";
  due_date: string;
  priority: OrderPriority;
  status: OrderStatus;
}

export const EMPTY_ORDER_FORM: OrderFormState = {
  order_no: "",
  sku_code: "",
  machine_code: "",
  qty_planned: "",
  due_date: "",
  priority: "normal",
  status: "pending",
};

export const toFormState = (order: Order): OrderFormState => ({
  order_no: order.order_no,
  sku_code: order.sku_code,
  machine_code: order.machine_code,
  qty_planned: order.qty_planned,
  due_date: order.due_date,
  priority: order.priority,
  status: order.status,
});
