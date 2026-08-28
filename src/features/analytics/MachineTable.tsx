import { Card, DataTable, ProgressBar, type Column } from "../../ui";
import {
  formatHours,
  formatNumber,
  formatPercent,
  utilisationTone,
  type MachineUtilisation,
} from "./types";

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
    render: (row) => {
      // Red under 60, yellow under 85, green above — the bar carries the yellow,
      // because yellow digits on white cannot be read.
      const tone = utilisationTone(row.utilization_pct);

      return (
      <div className="flex items-center gap-2 min-w-[8rem]">
        <span className={`font-data-mono w-12 ${tone === "danger" ? "text-danger" : ""}`}>
          {formatPercent(row.utilization_pct)}
        </span>
        <ProgressBar
          percent={row.utilization_pct ?? 0}
          tone={tone}
          height="h-1.5"
          className="w-16"
          label={`${row.machine_code} utilisation`}
        />
      </div>
      );
    },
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
