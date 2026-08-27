/**
 * Self-check for the two pieces of logic that silently break the UI when wrong:
 * server-error normalisation, and the order form schema.
 *
 * Run: npm run check
 */
import assert from "node:assert/strict";
import { AxiosError, AxiosHeaders } from "axios";
import { parseApiError } from "../src/api/client";
import { orderSchema } from "../src/features/orders/schema";
import { PACE_STYLE, PACES, pacePercent } from "../src/features/floor/types";
import { formatHours, formatNumber, formatPercent } from "../src/features/analytics/types";
import { FACTORY_NOW, daysBefore, toISODate } from "../src/clock";
import { parseCsv, chunk } from "../src/lib/csv";
import { EMPTY_FILTERS } from "../src/features/orders/types";
import {
  ORDER_STATUSES,
  STATUS_OPTIONS,
  STATUS_STYLE,
  isTerminal,
} from "../src/features/orders/types";

const httpError = (status: number, data: unknown) =>
  new AxiosError("Request failed", "ERR_BAD_REQUEST", undefined, null, {
    status,
    statusText: "",
    data,
    headers: new AxiosHeaders(),
    config: { headers: new AxiosHeaders() },
  });

// --- parseApiError -------------------------------------------------------
{
  const e = parseApiError(httpError(400, { qty_planned: ["Must be greater than 0."] }));
  assert.equal(e.fieldErrors.qty_planned, "Must be greater than 0.");
  assert.equal(e.message, "Please fix the highlighted fields.");
  assert.equal(e.status, 400);
}
{
  const e = parseApiError(httpError(404, { detail: "Not found." }));
  assert.equal(e.message, "Not found.");
  assert.deepEqual(e.fieldErrors, {});
}
{
  const e = parseApiError(httpError(400, { non_field_errors: ["Duplicate order."] }));
  assert.equal(e.message, "Duplicate order.");
}
{
  // No response at all — the server is down, not the payload's fault.
  const e = parseApiError(new AxiosError("Network Error", "ERR_NETWORK"));
  assert.match(e.message, /Cannot reach the server/);
  assert.deepEqual(e.fieldErrors, {});
}
assert.equal(parseApiError(new Error("boom")).message, "Something went wrong.");

// --- orderSchema ---------------------------------------------------------
const valid = {
  order_no: "ORD-8902",
  sku_code: "SKU-1",
  machine_code: "M-01",
  qty_planned: 5000,
  due_date: "2026-08-20",
  priority: "normal",
  status: "pending",
};
assert.equal(orderSchema.safeParse(valid).success, true);

const rejects = (patch: Record<string, unknown>, field: string) => {
  const result = orderSchema.safeParse({ ...valid, ...patch });
  assert.equal(result.success, false, `expected ${field} to be rejected`);
  assert.equal(result.error!.issues[0].path[0], field);
};

rejects({ qty_planned: "" }, "qty_planned"); // empty number input must not become 0
rejects({ qty_planned: 0 }, "qty_planned");
rejects({ qty_planned: 1.5 }, "qty_planned");
rejects({ order_no: "  " }, "order_no");
rejects({ due_date: "20-08-2026" }, "due_date");
rejects({ priority: "medium" }, "priority"); // the API says low|normal|high
rejects({ status: "shipped" }, "status"); // not one of the seven Django statuses

// --- statuses ------------------------------------------------------------
// Every status the API can send must be accepted and must have a style,
// or it renders as a blank chip on the floor board.
for (const status of ORDER_STATUSES) {
  assert.equal(
    orderSchema.safeParse({ ...valid, status }).success,
    true,
    `schema rejected a real status: ${status}`,
  );
  assert.ok(STATUS_STYLE[status]?.label, `no style for status: ${status}`);
}

assert.equal(STATUS_OPTIONS.length, ORDER_STATUSES.length);
assert.deepEqual(
  ORDER_STATUSES.filter(isTerminal),
  ["completed", "cancelled"],
);

// --- floor board ---------------------------------------------------------
// pacePercent is what the wall board shows in 80px type; getting it wrong is
// the most visible bug in the app.
{
  const machine = {
    units_last_hour: 312,
    target_units_per_hour: 380,
  } as Parameters<typeof pacePercent>[0];
  assert.equal(Math.round(pacePercent(machine)), 82);
}
{
  // A machine with no target must not divide by zero.
  const idle = { units_last_hour: 0, target_units_per_hour: 0 } as Parameters<
    typeof pacePercent
  >[0];
  assert.equal(pacePercent(idle), 0);
}
for (const pace of PACES) {
  assert.ok(PACE_STYLE[pace]?.label, `no style for pace: ${pace}`);
}

// --- analytics -----------------------------------------------------------
// The API sends null for "nothing finished, so there is no percentage".
// Rendering that as 0% would report a real failure that did not happen.
assert.equal(formatPercent(null), "\u2014");
assert.equal(formatPercent(96.8), "96.8%");
assert.equal(formatNumber(null), "\u2014");
assert.equal(formatNumber(124592), (124592).toLocaleString());
assert.equal(formatHours(0), "0h");

// --- clock ---------------------------------------------------------------
// The frontend must agree with AtombergApp/clock.py, or "last 7 days" asks the
// API for a window it did not compute against.
assert.equal(toISODate(FACTORY_NOW), "2026-08-17");
assert.equal(daysBefore(7), "2026-08-10");

// --- order list filters --------------------------------------------------
// The Django view reads these off request.GET by exact name and ignores
// anything else, so a renamed param is a filter that silently does nothing.
// Source: AtombergApp/views/order_views.py:get_order_list_and_add
assert.deepEqual(
  Object.keys(EMPTY_FILTERS).sort(),
  ["due_from", "due_to", "machine", "page", "page_size", "priority", "search", "status"],
);

// --- CSV parsing ---------------------------------------------------------
// Splitting on commas would pass a naive test and corrupt every real file.
{
  const csv = [
    "order_no,note,qty",
    'PO-1,"Held, awaiting material",100',
    'PO-2,"He said ""go""",200',
    "PO-3,,300",
  ].join("\n");

  const { headers, rows } = parseCsv(csv);
  assert.deepEqual(headers, ["order_no", "note", "qty"]);
  assert.equal(rows.length, 3);
  assert.equal(rows[0].note, "Held, awaiting material"); // comma inside quotes
  assert.equal(rows[1].note, 'He said "go"'); // "" is an escaped quote
  assert.equal(rows[2].note, null); // empty cell -> null, not ""
  assert.equal(rows[2].qty, "300");
}
{
  // CRLF, a UTF-8 BOM, a newline inside a quoted field, and a trailing newline.
  const csv = '\ufeffa,b\r\n1,"line one\nline two"\r\n';
  const { headers, rows } = parseCsv(csv);
  assert.deepEqual(headers, ["a", "b"], "BOM must not stick to the first header");
  assert.equal(rows.length, 1, "trailing newline must not add a blank row");
  assert.equal(rows[0].b, "line one\nline two");
}
assert.deepEqual(parseCsv("").rows, []);
assert.deepEqual(parseCsv("a,b\n").rows, []); // header only

assert.deepEqual(chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
assert.deepEqual(chunk([], 10), []);

console.log("check: all assertions passed");
