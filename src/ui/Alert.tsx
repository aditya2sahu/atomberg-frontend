import { Icon } from "./Icon";

/** Inline failure message. Used for both request errors and form-level errors. */
export function Alert({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div
      role="alert"
      className="flex items-center gap-2 rounded border border-error bg-error-container
                 px-3 py-2 text-on-error-container text-body-md"
    >
      <Icon name="error" className="text-[18px]" />
      <span className="flex-1">{message}</span>
      {onRetry && (
        <button type="button" onClick={onRetry} className="underline font-bold shrink-0">
          Retry
        </button>
      )}
    </div>
  );
}
