import { Alert, Button, Icon, ProgressBar, Skeleton } from "../../ui";
import { StatusBadge } from "./OrderBadges";
import { useOrder } from "./api";
import { STATUS_STYLE, type Order } from "./types";

interface Props {
  orderNo: string | null;
  fallback: Order | null;
  skuDescription?: string;
  onEdit: (order: Order) => void;
  onClose: () => void;
}

export function OrderDetail({ orderNo, fallback, skuDescription, onEdit, onClose }: Props) {
  const { data, loading, error, refetch } = useOrder(orderNo);
  const order = data ?? fallback;

  if (!orderNo || !order) {
    return (
      <aside className="w-full lg:w-96 shrink-0 bg-surface-container-lowest border
                        border-outline-variant rounded flex flex-col items-center
                        justify-center gap-2 p-8 text-center text-on-surface-variant">
        <Icon name="touch_app" className="text-[32px]" />
        <p>Select an order to see its progress.</p>
      </aside>
    );
  }

  const done = order.units_done;
  const percent = Math.round(order.progress_pct);

  const overdue = order.is_late;

  return (
    <aside className="w-full lg:w-96 shrink-0 bg-surface-container-lowest border
                      border-outline-variant rounded flex flex-col overflow-y-auto
                      shadow-[0_4px_12px_rgba(0,0,0,0.05)]">
      <div className="p-4 border-b border-outline-variant flex justify-between items-start
                      gap-2 bg-surface">
        <div className="min-w-0">
          <div className="font-data-mono text-data-mono text-primary mb-1">{order.order_no}</div>
          <h2 className="font-headline-md text-headline-md truncate" title={skuDescription}>
            {skuDescription ?? order.sku_code}
          </h2>
          <div className="text-body-md text-on-surface-variant mt-1">
            Assigned to <span className="font-bold text-on-surface">{order.machine_code}</span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2 shrink-0">
          <StatusBadge status={order.status} />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail panel"
            className="text-on-surface-variant hover:text-on-surface lg:hidden"
          >
            <Icon name="close" />
          </button>
        </div>
      </div>

      <div className="p-4 flex flex-col gap-6 flex-1">
        {error && <Alert message={error.message} onRetry={() => void refetch()} />}

        {order.status_mismatch && (
          <p
            className="flex items-start gap-2 rounded border border-outline-variant
                       bg-tertiary-fixed text-on-tertiary-fixed-variant p-3
                       font-label-sm text-label-sm"
          >
            <Icon name="rule" className="text-[18px] shrink-0" />
            <span>
              Marked <strong>{STATUS_STYLE[order.status]?.label ?? order.status}</strong>, but
              unit events show <strong>{STATUS_STYLE[order.derived_status]?.label ?? order.derived_status}</strong>.
            </span>
          </p>
        )}

        <section>
          <div className="flex justify-between items-end mb-2">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
              Production Progress
            </span>
            <span className="font-data-mono text-data-mono w-12 text-right">
              {loading && !data ? <Skeleton /> : `${percent}%`}
            </span>
          </div>

          <ProgressBar
            percent={percent}
            tone="success"
            className="mb-2"
            label={`${order.order_no} progress`}
          />

          <div className="flex justify-between text-body-md">
            <span className="text-on-surface">
              <span className="font-data-mono font-bold">{done.toLocaleString()}</span> units done
            </span>
            <span className="text-on-surface-variant">
              <span className="font-data-mono">{order.qty_planned.toLocaleString()}</span> planned
            </span>
          </div>
        </section>

        <hr className="border-outline-variant" />

        <dl className="grid grid-cols-2 gap-4">
          <Meta label="Projected Completion" value={formatFinish(order.projected_completion)} />
          <Meta label="Due Date" value={order.due_date} tone={overdue ? "text-error" : undefined} />
          <Meta label="Machine" value={order.machine_code} />
          <Meta label="SKU" value={order.sku_code} />
        </dl>

        <div className="mt-auto pt-4">
          <Button
            variant="secondary"
            icon="edit"
            className="w-full"
            onClick={() => onEdit(order)}
          >
            Edit Order Details
          </Button>
        </div>
      </div>
    </aside>
  );
}

function formatFinish(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Meta({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div>
      <dt className="font-label-sm text-label-sm text-on-surface-variant uppercase mb-1">
        {label}
      </dt>
      <dd className={`font-data-mono text-data-mono ${tone ?? "text-on-surface"}`}>{value}</dd>
    </div>
  );
}
