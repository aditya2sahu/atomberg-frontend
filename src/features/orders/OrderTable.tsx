import { DataTable, Icon, type Column } from "../../ui";
import { PriorityLabel, StatusBadge } from "./OrderBadges";
import type { Order } from "./types";

const COLUMNS: Column<Order>[] = [
  {
    key: "order_no",
    header: "Order #",
    cellClassName: "font-data-mono text-data-mono text-primary",
    render: (order) => order.order_no,
  },
  {
    key: "sku",
    header: "SKU",
    render: (order) => order.sku_code,
  },
  {
    key: "qty",
    header: "Qty",
    align: "right",
    cellClassName: "font-data-mono text-data-mono",
    render: (order) => order.qty_planned.toLocaleString(),
  },
  {
    key: "due_date",
    header: "Due Date",
    cellClassName: "font-data-mono text-data-mono text-on-surface-variant",
    render: (order) => order.due_date,
  },
  {
    key: "machine",
    header: "Machine",
    render: (order) => order.machine_code || "—",
  },
  {
    key: "priority",
    header: "Priority",
    render: (order) => <PriorityLabel priority={order.priority} />,
  },
  {
    key: "status",
    header: "Status",
    render: (order) => <StatusBadge status={order.status} />,
  },
];

interface Props {
  orders: Order[];
  loading: boolean;
  errorMessage?: string;
  selectedOrderNo: string | null;
  onSelect: (order: Order) => void;
  page: number;
  count: number;
  hasNext: boolean;
  hasPrevious: boolean;
  onPageChange: (page: number) => void;
}

export function OrderTable({
  orders,
  loading,
  errorMessage,
  selectedOrderNo,
  onSelect,
  page,
  count,
  hasNext,
  hasPrevious,
  onPageChange,
}: Props) {
  return (
    <DataTable
      columns={COLUMNS}
      rows={orders}
      rowKey={(order) => order.order_no}
      loading={loading}
      error={errorMessage}
      emptyMessage="No orders match these filters."
      onRowClick={onSelect}
      rowClassName={(order) =>
        `border-l-4 ${
          order.order_no === selectedOrderNo
            ? "bg-primary/5 border-l-primary"
            : "border-l-transparent"
        }`
      }
      className="flex-1"
      footer={
        <div
          className="p-3 border-t border-outline-variant bg-surface flex justify-between
                     items-center text-body-md text-on-surface-variant"
        >
          <span>
            {count === 0
              ? "No orders"
              : `Showing ${orders.length} of ${count.toLocaleString()} orders`}
          </span>

          <div className="flex gap-1 items-center">
            <PageButton
              label="Previous page"
              icon="chevron_left"
              disabled={!hasPrevious || loading}
              onClick={() => onPageChange(page - 1)}
            />
            <span
              className="w-8 h-8 rounded bg-primary text-on-primary flex items-center
                         justify-center font-bold"
            >
              {page}
            </span>
            <PageButton
              label="Next page"
              icon="chevron_right"
              disabled={!hasNext || loading}
              onClick={() => onPageChange(page + 1)}
            />
          </div>
        </div>
      }
    />
  );
}

function PageButton({
  label,
  icon,
  disabled,
  onClick,
}: {
  label: string;
  icon: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="w-8 h-8 rounded border border-outline-variant flex items-center justify-center
                 hover:bg-surface-container-low disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <Icon name={icon} className="text-[18px]" />
    </button>
  );
}
