import type { ReactNode } from "react";
import { Skeleton } from "./Skeleton";

export interface Column<T> {
  /** Unique per table; also the React key for the cell. */
  key: string;
  header: string;
  align?: "left" | "right";
  /** Extra classes for the cells in this column, e.g. "font-data-mono". */
  cellClassName?: string;
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  /** Shown instead of rows when the request failed. */
  error?: string;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
  /** Per-row classes, e.g. to highlight the selected row. */
  rowClassName?: (row: T) => string;
  /** Rendered below the table — pagination lives here. */
  footer?: ReactNode;
  /** How many shimmer rows to show while loading. */
  skeletonRows?: number;
  className?: string;
}

/**
 * Table with the four states every list has: loading, failed, empty, rows.
 *
 * Columns are data, so a new table is a `Column[]` array rather than another
 * copy of the thead/tbody/scroll/empty-state markup.
 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  loading = false,
  error,
  emptyMessage = "Nothing to show.",
  onRowClick,
  rowClassName,
  footer,
  skeletonRows = 6,
  className = "",
}: DataTableProps<T>) {
  // A message replaces the rows only for failure and genuine emptiness.
  // Loading gets skeleton rows instead, so the table keeps its shape and the
  // page doesn't jump when the data lands.
  const message = error
    ? { text: error, isError: true }
    : !loading && rows.length === 0
      ? { text: emptyMessage, isError: false }
      : null;

  const align = (column: Column<T>) => (column.align === "right" ? "text-right" : "text-left");

  return (
    <div
      className={`bg-surface-container-lowest border border-outline-variant rounded
                  flex flex-col overflow-hidden min-w-0 ${className}`}
    >
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse whitespace-nowrap">
          <thead className="bg-surface-container sticky top-0 z-10 border-b border-outline-variant">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={`py-3 px-4 font-label-sm text-label-sm text-on-surface uppercase
                              ${align(column)}`}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-outline-variant">
            {message ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className={`py-10 text-center ${
                    message.isError ? "text-danger" : "text-on-surface-variant"
                  }`}
                >
                  {message.text}
                </td>
              </tr>
            ) : loading ? (
              Array.from({ length: skeletonRows }, (_, index) => (
                <tr key={`skeleton-${index}`}>
                  {columns.map((column) => (
                    <td key={column.key} className="py-3 px-4">
                      <Skeleton />
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              rows.map((row) => (
                <tr
                  key={rowKey(row)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`transition-colors hover:bg-surface-container-low
                              ${onRowClick ? "cursor-pointer" : ""}
                              ${rowClassName?.(row) ?? ""}`}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`py-3 px-4 ${align(column)} ${column.cellClassName ?? ""}`}
                    >
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {footer}
    </div>
  );
}
