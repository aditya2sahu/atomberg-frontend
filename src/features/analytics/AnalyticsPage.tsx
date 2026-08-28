import { useState } from "react";
import { daysBefore, toISODate, FACTORY_NOW } from "../../clock";
import { Alert, StatCard } from "../../ui";
import { DateRangePicker } from "./DateRangePicker";
import { DowntimePareto } from "./DowntimePareto";
import { MachineTable } from "./MachineTable";
import { useAnalyticsSummary } from "./api";
import { formatHours, formatNumber, formatPercent, type DateRange } from "./types";


const DEFAULT_RANGE: DateRange = { from: daysBefore(7), to: toISODate(FACTORY_NOW) };

export default function AnalyticsPage() {
  const [range, setRange] = useState<DateRange>(DEFAULT_RANGE);
  const { data, loading, error, refetch } = useAnalyticsSummary(range);
  const busy = loading && !data;

  return (
    <main className="flex-1 flex flex-col p-margin gap-section-gap overflow-y-auto">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-4">
        <div>
          <h1 className="font-display-lg-mobile text-display-lg-mobile sm:font-display-lg
                         sm:text-display-lg text-primary">
            Plant Performance
          </h1>
          <p className="text-on-surface-variant mt-1">
            {data ? `${range.from} to ${range.to}` : "Choose a period to report on."}
          </p>
        </div>

        <DateRangePicker value={range} onChange={setRange} />
      </div>

      {error && <Alert message={error.message} onRetry={() => void refetch()} />}

      {/* Headline numbers before any chart: the state of things should be legible
          in the first few seconds, on a tablet, possibly mid-meeting. */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter">
        <StatCard
          label="Total Output"
          value={formatNumber(data?.total_output)}
          hint="units completed"
          icon="trending_up"
          tone="success"
          loading={busy}
        />
        <StatCard
          label="On-Time %"
          value={formatPercent(data?.on_time_pct)}
          hint={
            data
              ? `${data.orders_on_time} on time · ${data.orders_late} late`
              : "of finished orders"
          }
          icon="check_circle"
          tone={data?.on_time_pct != null && data.on_time_pct < 95 ? "warning" : "success"}
          loading={busy}
        />
        <StatCard
          label="Downtime"
          value={formatHours(data?.total_downtime_hours)}
          hint={
            data
              ? `${data.unplanned_downtime_hours}h unplanned · ${data.planned_downtime_hours}h planned`
              : undefined
          }
          icon="warning"
          tone="danger"
          loading={busy}
        />
        <StatCard
          label="Overdue & Open"
          value={formatNumber(data?.orders_overdue_open)}
          hint="past due, still unfinished"
          icon="schedule"
          tone={data?.orders_overdue_open ? "warning" : "neutral"}
          loading={busy}
        />
      </div>

      <DowntimePareto
        reasons={data?.downtime_by_reason ?? []}
        totalHours={data?.total_downtime_hours ?? 0}
        loading={busy}
      />

      <MachineTable
        machines={data?.per_machine ?? []}
        loading={busy}
        error={error ? "Failed to load machine utilisation." : undefined}
      />
    </main>
  );
}
