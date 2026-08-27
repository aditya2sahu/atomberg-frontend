import { Link } from "react-router-dom";
import { now } from "../../clock";
import { Icon } from "../../ui";

/**
 * 404. Rendered for any route React Router doesn't recognise.
 *
 * It offers a way back rather than silently redirecting — a redirect hides the
 * fact that a bookmark or a link is broken.
 */
export default function NotFoundPage() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center p-margin relative overflow-auto">
      <GridBackdrop />

      <div
        className="relative z-10 flex flex-col items-center text-center max-w-2xl
                   bg-surface-container-lowest p-12 rounded-xl border border-outline-variant"
      >
        <div
          className="mb-8 relative flex items-center justify-center w-32 h-32
                     bg-error-container rounded-full border border-outline-variant"
        >
          <Icon name="warning" className="text-[64px] text-error" />
          <div
            className="absolute w-full h-full rounded-full scale-125 pointer-events-none
                       border-2 border-dashed border-error opacity-50
                       motion-safe:animate-[spin_10s_linear_infinite]"
          />
        </div>

        <h1 className="text-display-lg text-primary mb-4 tracking-tight">404</h1>
        <div className="w-16 h-1 bg-outline-variant mb-6 rounded-full" />

        <h2 className="font-headline-md text-headline-md text-on-background mb-3">
          System Resource Not Located
        </h2>
        <p className="text-body-lg text-on-surface-variant mb-10 max-w-lg">
          The page you are looking for might have been moved, deleted, or never existed.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Link
            to="/orders"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded
                       bg-primary text-on-primary font-label-sm text-label-sm
                       hover:bg-primary/90 transition-colors"
          >
            <Icon name="dashboard" className="text-[18px]" />
            Return to Order Book
          </Link>
          <Link
            to="/floor"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded
                       bg-surface-container-lowest text-primary border border-outline
                       hover:bg-surface-container-low transition-colors
                       font-label-sm text-label-sm"
          >
            <Icon name="monitor" className="text-[18px]" />
            Floor Board
          </Link>
        </div>

        <dl className="mt-12 w-full p-4 bg-surface text-left border border-outline-variant rounded">
          <p className="font-data-mono text-data-mono text-outline uppercase mb-2">
            Diagnostic Data
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <dt className="font-label-sm text-label-sm text-on-surface-variant">Requested path</dt>
              {/* The real path, so a broken link can actually be reported. */}
              <dd className="font-data-mono text-data-mono text-on-background break-all">
                {window.location.pathname}
              </dd>
            </div>
            <div>
              <dt className="font-label-sm text-label-sm text-on-surface-variant">Snapshot time</dt>
              <dd className="font-data-mono text-data-mono text-on-background">
                {now().toISOString().slice(0, 16).replace("T", " ")}
              </dd>
            </div>
          </div>
        </dl>
      </div>
    </main>
  );
}

/** Faint engineering-drawing grid, purely decorative. */
function GridBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 z-0 pointer-events-none opacity-5"
      style={{
        backgroundImage:
          "linear-gradient(to right, #001e40 1px, transparent 1px), linear-gradient(to bottom, #001e40 1px, transparent 1px)",
        backgroundSize: "40px 40px",
      }}
    />
  );
}
