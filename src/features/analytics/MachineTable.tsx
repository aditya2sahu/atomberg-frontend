import { Card, DataTable, ProgressBar, type Column } from "../../ui";
import { formatHours, formatNumber, formatPercent, type MachineUtilisation } from "./types";


const LOW_UTILISATION = 60;

const COLUMNS: Column<MachineUtilisation>[] = [
  {
    key: "machine",
    header: "Machine",
    cellClassName: "font-data-mono font-bold text-primary",
    render: (row) => row.machine_code,
  },
  {
    key: "name",
    header: "Name",
    render: (row) => row.machine_name,
  },
  {
    key: "output",
    header: "Output",
    align: "right",
    cellClassName: "font-data-mono",
    render: (row) => formatNumber(row.units_produced),
  },
  {
    key: "target",
    header: "Target",
    align: "right",
    cellClassName: "font-data-mono text-on-surface-variant",
    render: (row) => formatNumber(row.target_units),
  },
  {
    key: "utilisation",
    header: "Utilisation",
    render: (row) => (
      <div className="flex items-center gap-2 min-w-[8rem]">
        <span
          className={`font-data-mono w-12 ${
            (row.utilization_pct ?? 100) < LOW_UTILISATION ? "text-error" : ""
          }`}
        >
          {formatPercent(row.utilization_pct)}
        </span>
        <ProgressBar
          percent={row.utilization_pct ?? 0}
          tone={(row.utilization_pct ?? 100) < LOW_UTILISATION ? "error" : "success"}
          height="h-1.5"
          className="w-16"
          label={`${row.machine_code} utilisation`}
        />
      </div>
    ),
  },
  {
    key: "downtime",
    header: "Downtime",
    align: "right",
    cellClassName: "font-data-mono",
    render: (row) => formatHours(row.downtime_hours),
  },
  {
    key: "availability",
    header: "Availability",
    align: "right",
    cellClassName: "font-data-mono",
    render: (row) => formatPercent(row.availability_pct),
  },
];

interface Props {
  machines: MachineUtilisation[];
  loading: boolean;
  error?: string;
}

export function MachineTable({ machines, loading, error }: Props) {
  return (
    <Card title="Machine Utilisation" bodyClassName="">
      <DataTable
        columns={COLUMNS}
        rows={machines}
        rowKey={(row) => row.machine_code}
        loading={loading}
        error={error}
        emptyMessage="No machine activity in this period."
        className="border-0 rounded-none"
      />
    </Card>
  );
}
