import { Icon, ProgressBar } from "../../ui";
import { PACE_STYLE, pacePercent, type MachineStatus } from "./types";


export function MachineCard({ machine }: { machine: MachineStatus }) {
  const style = PACE_STYLE[machine.pace] ?? PACE_STYLE.idle;
  const percent = pacePercent(machine);

  return (
    <article className={`rounded-xl flex flex-col p-margin shadow-sm h-full ${style.card}`}>
      <header className="flex justify-between items-start gap-4 pb-4 border-b-2 border-outline-variant/40">
        <div className="min-w-0">
          <h2 className="text-wallboard-title font-data-mono truncate">{machine.machine_code}</h2>
          <p className="font-headline-md text-headline-md text-on-surface-variant mt-2 truncate">
            {machine.machine_name}
          </p>
        </div>

        <div
          className={`px-6 py-3 rounded-xl flex items-center gap-3 shrink-0 ${style.chip}`}
        >
          <Icon name={style.icon} className="text-[40px]" />
          <span className="font-headline-md text-headline-md uppercase tracking-wide">
            {style.label}
          </span>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-stack-gap mt-6 mb-auto">
        <Tile label="Order No">
          {machine.current_order ? (
            <>
              <span className="font-data-mono text-display-lg">{machine.current_order}</span>
              {machine.units_completed != null && machine.qty_planned != null && (
                <span className="block font-body-lg text-body-lg text-on-surface-variant mt-1">
                  {machine.units_completed.toLocaleString()} /{" "}
                  {machine.qty_planned.toLocaleString()} units
                </span>
              )}
            </>
          ) : (
            <span className="font-headline-md text-headline-md text-on-surface-variant">
              No active order
            </span>
          )}
        </Tile>

        {machine.is_down ? (
          <Tile label="Downtime Reason">
            <span className="font-headline-md text-headline-md text-danger uppercase">
              {machine.downtime_reason ?? "Unknown"}
            </span>
            {machine.down_minutes != null && (
              <span className="block font-body-lg text-body-lg text-on-surface-variant mt-1">
                {formatMinutes(machine.down_minutes)} so far
              </span>
            )}
          </Tile>
        ) : (
          <Tile label="SKU">
            <span className="font-data-mono text-display-lg">{machine.sku_code ?? "—"}</span>
          </Tile>
        )}
      </div>

      <footer className="mt-8">
        <div className="flex justify-between items-end gap-4 mb-4">
          <span className={`text-wallboard-kpi font-data-mono ${style.accent}`}>
            {Math.round(percent)}%
          </span>

          <div className="text-right">
            <p className="font-body-lg text-body-lg text-on-surface-variant uppercase font-bold mb-1">
              Actual / Target (U/Hr)
            </p>
            <p className="text-display-lg">
              <span className={`font-data-mono font-bold ${style.accent}`}>
                {machine.units_last_hour.toLocaleString()}
              </span>
              <span className="font-data-mono text-on-surface-variant">
                {" "}
                / {Math.round(machine.target_units_per_hour).toLocaleString()}
              </span>
            </p>
          </div>
        </div>

        <ProgressBar
          percent={percent}
          tone={style.bar}
          height="h-12"
          label={`${machine.machine_code} pace`}
          className="border border-outline-variant"
        />
      </footer>
    </article>
  );
}

function Tile({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="bg-surface/60 p-4 rounded-lg border border-outline-variant/50 min-w-0">
      <p className="font-body-lg text-body-lg text-on-surface-variant uppercase tracking-wider font-bold mb-1">
        {label}
      </p>
      <div className="truncate">{children}</div>
    </div>
  );
}

function formatMinutes(minutes: number) {
  if (minutes < 60) return `${minutes}m`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}
