import { Card, ProgressBar, Skeleton, type ProgressTone } from "../../ui";
import type { DowntimeReasonRow } from "./types";


const TONE: Record<DowntimeReasonRow["category"], ProgressTone> = {
  unplanned: "error",
  planned: "primary",
};

interface Props {
  reasons: DowntimeReasonRow[];
  totalHours: number;
  loading: boolean;
}


export function DowntimePareto({ reasons, totalHours, loading }: Props) {
  const worst = reasons[0];

  return (
    <Card title="Downtime Breakdown" bodyClassName="p-4 flex flex-col gap-4">
      {loading ? (
        <ul className="flex flex-col gap-3">
          {Array.from({ length: 5 }, (_, index) => (
            <li key={index}>
              <Skeleton width="45%" />
              <Skeleton height={8} />
            </li>
          ))}
        </ul>
      ) : reasons.length === 0 ? (
        <p className="text-on-surface-variant">No downtime in this period.</p>
      ) : (
        <>
          {/* The single takeaway, stated in words before any bar is read. */}
          <p
            className="bg-error-container text-on-error-container p-3 rounded-lg
                       font-label-sm text-label-sm"
          >
            Top downtime reason: <strong>{worst.description}</strong> ({worst.hours}h across{" "}
            {worst.events} {worst.events === 1 ? "stoppage" : "stoppages"})
          </p>

          <ul className="flex flex-col gap-3">
            {reasons.map((reason) => {
              const share = totalHours ? (100 * reason.hours) / totalHours : 0;

              return (
                <li key={reason.reason_code}>
                  <div className="flex justify-between gap-2 font-label-sm text-label-sm mb-1">
                    <span className="truncate" title={reason.description}>
                      {reason.description}
                    </span>
                    <span className="font-data-mono shrink-0 text-on-surface-variant">
                      {reason.hours}h ({Math.round(share)}%)
                    </span>
                  </div>
                  {/* Bars are shares of total downtime, so they compare to each other. */}
                  <ProgressBar
                    percent={share}
                    tone={TONE[reason.category] ?? "primary"}
                    label={`${reason.description} share of downtime`}
                  />
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Card>
  );
}
