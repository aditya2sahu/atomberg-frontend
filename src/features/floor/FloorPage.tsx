import { Alert, Icon, Skeleton } from "../../ui";
import { MachineCard } from "./MachineCard";
import { FLOOR_POLL_MS, useFloorStatus } from "./api";

export default function FloorPage() {
  const { data, loading, error, refetch } = useFloorStatus();
  const machines = data?.machines ?? [];

  // Fill the 1920x1080 board without scrolling: two across for a handful of
  // machines, three once there are more than four.
  // ponytail: fixed breakpoint, revisit if the plant ever runs 10+ lines.
  const columns = machines.length > 4 ? 3 : 2;

  // The wall display is the target, but the board still gets opened on a laptop.
  // Below xl it stacks and scrolls rather than clipping the cards.
  const gridStyle = { "--wall-columns": String(columns) } as React.CSSProperties;

  return (
    <main className="flex-1 flex flex-col overflow-hidden bg-surface">
      <div className="flex justify-between items-center px-margin py-3 border-b border-outline-variant shrink-0">
        <h1 className="font-headline-md text-headline-md text-primary">Floor Board</h1>
        <LiveIndicator asOf={data?.as_of} stale={!!error} />
      </div>

      {error && !data ? (
        <div className="p-margin">
          <Alert message={error.message} onRetry={() => void refetch()} />
        </div>
      ) : loading && !data ? (
        <div
          className="flex-1 w-full max-w-[1920px] mx-auto p-margin xl:p-section-gap grid
                     gap-gutter xl:gap-section-gap grid-cols-1 lg:grid-cols-2
                     overflow-y-auto xl:overflow-hidden"
        >
          {Array.from({ length: 4 }, (_, index) => (
            <MachineCardSkeleton key={index} />
          ))}
        </div>
      ) : machines.length === 0 ? (
        <p className="flex-1 grid place-items-center text-headline-md text-on-surface-variant">
          No machines configured.
        </p>
      ) : (
        <div
          className="flex-1 w-full max-w-[1920px] mx-auto p-margin xl:p-section-gap grid
                     gap-gutter xl:gap-section-gap grid-cols-1 lg:grid-cols-2
                     xl:[grid-template-columns:repeat(var(--wall-columns),minmax(0,1fr))]
                     overflow-y-auto xl:overflow-hidden"
          style={gridStyle}
        >
          {machines.map((machine) => (
            <MachineCard key={machine.machine_code} machine={machine} />
          ))}
        </div>
      )}
    </main>
  );
}

/** Keeps the board's shape while the first poll lands, so nothing jumps. */
function MachineCardSkeleton() {
  return (
    <div
      className="bg-surface-container-lowest border-2 border-outline-variant rounded-xl
                 flex flex-col p-margin h-full gap-6"
    >
      <Skeleton height={56} width="45%" />
      <div className="grid grid-cols-2 gap-stack-gap">
        <Skeleton height={96} />
        <Skeleton height={96} />
      </div>
      <div className="mt-auto flex flex-col gap-4">
        <Skeleton height={80} width="40%" />
        <Skeleton height={48} />
      </div>
    </div>
  );
}

/**
 * The board has to "stay correct without anyone touching it", so it must also
 * show when it has stopped being correct — a frozen screen and a working screen
 * look identical otherwise.
 */
function LiveIndicator({ asOf, stale }: { asOf?: string; stale: boolean }) {
  if (stale) {
    return (
      <span className="flex items-center gap-2 text-error font-headline-md text-headline-md">
        <Icon name="cloud_off" />
        Connection lost — data may be stale
      </span>
    );
  }

  return (
    <span className="flex items-center gap-2 text-on-surface-variant font-data-mono text-data-mono">
      <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
      Updated {asOf ? new Date(asOf).toLocaleTimeString() : "—"}
      <span className="text-outline">· every {FLOOR_POLL_MS / 1000}s</span>
    </span>
  );
}
