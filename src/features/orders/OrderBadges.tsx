import { Badge, Icon } from "../../ui";
import { PRIORITY_STYLE, STATUS_STYLE, type OrderPriority, type OrderStatus } from "./types";


export function StatusBadge({ status }: { status: OrderStatus }) {
  const style = STATUS_STYLE[status];

  if (!style) return <Badge>{status}</Badge>;

  return (
    <Badge tone={style.tone} icon={style.icon} dot={style.dot}>
      {style.label}
    </Badge>
  );
}

export function PriorityLabel({ priority }: { priority: OrderPriority }) {
  const style = PRIORITY_STYLE[priority];

  if (!style) return <span className="text-on-surface-variant">{priority}</span>;

  return (
    <span className={`inline-flex items-center gap-1 ${style.className}`}>
      {style.icon && <Icon name={style.icon} className="text-[16px]" />}
      {style.label}
    </span>
  );
}
