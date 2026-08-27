import { useCallback, useState } from "react";
import api, { parseApiError, type ApiError } from "../../api/client";
import { chunk } from "../../lib/csv";

/** Resource names the bulk endpoint accepts, from RESOURCES in bulk_views.py. */
export const BULK_RESOURCES = [
  { value: "orders", label: "Orders", file: "orders.csv" },
  { value: "machines", label: "Machines", file: "machines.csv" },
  { value: "skus", label: "SKUs", file: "skus.csv" },
  { value: "downtime-reasons", label: "Downtime Reasons", file: "downtime_reasons.csv" },
  { value: "downtime-events", label: "Downtime Events", file: "downtime_events.csv" },
  { value: "unit-events", label: "Unit Events", file: "unit_events.csv" },
];

/**
 * The API caps a request at 5000 rows. Staying under it keeps each payload
 * small and gives the progress bar something to move on — unit_events.csv is
 * 80k rows, which is one upload to the user and 41 requests underneath.
 */
export const BATCH_SIZE = 2000;

/** A row the server rejected, with its line number in the original file. */
export interface RowError {
  line: number;
  message: string;
}

interface Progress {
  sent: number;
  total: number;
}

/** DRF's many=True returns one entry per row: {} when valid, {field: [msg]} when not. */
function readRowErrors(raw: unknown, batchStartLine: number): RowError[] {
  const errors = (raw as { errors?: unknown })?.errors;
  if (!Array.isArray(errors)) return [];

  return errors.flatMap((entry, index) => {
    if (!entry || typeof entry !== "object" || !Object.keys(entry).length) return [];
    const message = Object.entries(entry as Record<string, unknown>)
      .map(([field, messages]) => `${field}: ${[messages].flat().join(" ")}`)
      .join("; ");
    // +1 for the header row, +1 because humans count lines from 1.
    return [{ line: batchStartLine + index + 2, message }];
  });
}

export function useBulkImport() {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState<Progress>({ sent: 0, total: 0 });
  const [error, setError] = useState<ApiError | null>(null);
  const [rowErrors, setRowErrors] = useState<RowError[]>([]);

  const reset = useCallback(() => {
    setProgress({ sent: 0, total: 0 });
    setError(null);
    setRowErrors([]);
  }, []);

  /** Resolves with the number of rows created, or throws after setting error state. */
  const upload = useCallback(
    async (resource: string, rows: Record<string, unknown>[]) => {
      reset();
      setUploading(true);
      setProgress({ sent: 0, total: rows.length });

      let created = 0;
      try {
        // Sequential, not parallel: each batch is its own transaction, and
        // firing 41 concurrent writes at one Postgres helps nobody.
        for (const [index, batch] of chunk(rows, BATCH_SIZE).entries()) {
          try {
            const res = await api.post<{ created: number }>(`/api/bulk/${resource}/`, batch);
            created += res.data.created;
          } catch (err) {
            const parsed = parseApiError(err);
            setError(parsed);
            setRowErrors(readRowErrors(parsed.raw, index * BATCH_SIZE));
            throw parsed;
          }
          setProgress({ sent: (index + 1) * BATCH_SIZE, total: rows.length });
        }
        return created;
      } finally {
        setUploading(false);
      }
    },
    [reset],
  );

  return { upload, uploading, progress, error, rowErrors, reset };
}
