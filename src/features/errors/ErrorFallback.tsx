import { Icon } from "../../ui";

interface Props {
  error: Error;
  /** Stable id shown to the user, so a bug report can be matched to a log line. */
  traceId: string;
}

/**
 * The "500" screen — shown when a React render throws.
 *
 * Note this is NOT for failed API calls: those are handled in place, next to
 * the table or field that failed, so the rest of the page keeps working.
 * Reaching this screen means the UI itself broke and cannot be trusted.
 */
export function ErrorFallback({ error, traceId }: Props) {
  return (
    <main className="min-h-screen flex items-center justify-center p-margin relative bg-background">
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: "radial-gradient(#0b1c30 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div
        className="w-full max-w-2xl bg-surface-container-lowest border border-outline-variant
                   rounded-lg p-section-gap flex flex-col md:flex-row items-center
                   md:items-start gap-section-gap relative z-10"
      >
        <div
          className="shrink-0 flex items-center justify-center w-24 h-24 md:w-32 md:h-32
                     bg-error-container rounded-full border-2 border-error relative"
        >
          <Icon name="warning" className="text-error text-[48px]" />
          <Icon
            name="build"
            className="text-error absolute -bottom-2 -right-2 opacity-50 text-[32px]"
          />
        </div>

        <div className="flex-grow text-center md:text-left flex flex-col gap-gutter min-w-0">
          <div>
            <h1 className="font-data-mono text-data-mono text-error uppercase tracking-widest mb-1">
              Error Code 500
            </h1>
            <h2 className="text-display-lg text-on-surface mb-stack-gap">System Fault</h2>
            <p className="text-body-lg text-on-surface-variant max-w-md">
              Something in the interface stopped working. Refreshing usually clears it — if it
              keeps happening, send the trace ID below.
            </p>
          </div>

          <dl
            className="bg-surface-container border border-outline-variant rounded p-stack-gap
                       text-left font-data-mono text-data-mono text-on-surface-variant"
          >
            <div>
              TRACE_ID: <span className="text-primary">{traceId}</span>
            </div>
            <div className="break-words">
              MESSAGE: <span className="text-error">{error.message || "Unknown error"}</span>
            </div>
          </dl>

          <div className="flex flex-col sm:flex-row items-center gap-gutter w-full md:w-auto">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full sm:w-auto bg-primary text-on-primary hover:bg-primary/90
                         transition-colors rounded h-10 px-margin font-label-sm text-label-sm
                         uppercase flex items-center justify-center gap-2"
            >
              <Icon name="refresh" className="text-[18px]" />
              Try Refreshing
            </button>
            <a
              href="/orders"
              className="w-full sm:w-auto bg-surface-container-lowest text-primary
                         border border-outline hover:bg-surface-container-low transition-colors
                         rounded h-10 px-margin font-label-sm text-label-sm uppercase
                         flex items-center justify-center gap-2"
            >
              <Icon name="arrow_back" className="text-[18px]" />
              Order Book
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
