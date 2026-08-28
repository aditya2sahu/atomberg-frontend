/**
 * Self-check for the two pieces of logic that silently break the UI when wrong:
 * server-error normalisation, and the order form schema.
 *
 * Run: npm run check
 */
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { AxiosError, AxiosHeaders } from "axios";
import { parseApiError } from "../src/api/client";
import { toList } from "../src/types/api";
import { orderSchema } from "../src/features/orders/schema";
import { PACE_STYLE, PACES, pacePercent } from "../src/features/floor/types";
import {
  formatHours,
  formatNumber,
  formatPercent,
  utilisationTone,
} from "../src/features/analytics/types";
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

// The traffic light must actually reach yellow: red -> yellow -> green, with no
// gap where a struggling machine still shows green.
assert.equal(utilisationTone(0), "danger");
assert.equal(utilisationTone(59.9), "danger");
assert.equal(utilisationTone(60), "warning"); // boundary belongs to yellow
assert.equal(utilisationTone(84.9), "warning");
assert.equal(utilisationTone(85), "success"); // boundary belongs to green
assert.equal(utilisationTone(100), "success");
assert.equal(utilisationTone(null), "success"); // no reading is not a fault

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

// --- toList --------------------------------------------------------------
// A trust boundary: useFetch stores the response body as-is, so every shape
// below is something a server can actually send, and none may throw.
assert.deepEqual(toList(null), []);
assert.deepEqual(toList([1, 2]), [1, 2]); // pagination off -> bare array
assert.deepEqual(toList({ count: 1, next: null, previous: null, results: [1] }), [1]);
// The crash this guards: no `results` key -> [] , never undefined.
assert.deepEqual(toList({ count: 0, next: null } as never), []);
assert.deepEqual(toList({ results: undefined } as never), []);
assert.deepEqual(toList(undefined as never), []);

// --- theme tokens --------------------------------------------------------
// A colour utility naming a token that does not exist in @theme is not an
// error — Tailwind silently drops the class and the element renders
// unstyled. The only way to catch a typo or a stale token is to diff the
// set used in src against the set index.css defines.
{
  const css = readFileSync("src/index.css", "utf8");

  // Every @theme token, minus the group prefix: --color-danger -> "danger",
  // --text-body-md -> "body-md". Modifiers (--text-x--line-height) are skipped.
  const defined = new Set(
    [...css.matchAll(/^\s*--(?:color|text|font|radius|spacing)-([a-z0-9-]+):/gm)]
      .map((m) => m[1])
      .filter((name) => !name.includes("--")),
  );

  // Tailwind's own statics that these prefixes legitimately produce
  // (border-b-2, text-center, bg-no-repeat, ...). Add to this list only for a
  // real Tailwind utility — never to silence a token we were supposed to define.
  const TAILWIND_STATIC = new Set([
    "b", "b-2", "t", "y", "l-4", "black", "white", "current", "transparent",
    "center", "left", "right", "none", "dashed", "no-repeat", "collapse", "sm",
  ]);

  const UTILITY =
    /(?<![-\w])(?:bg|text|border|ring|fill|stroke|outline|divide|from|to|via|accent|caret|placeholder|shadow)-((?:on-)?[a-z][a-z0-9-]*)/g;

  const unknown: string[] = [];
  const used = new Set<string>();
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.tsx?$/.test(entry.name)) {
        // Comments talk about "border-radius" and "Esc-to-close"; only real
        // class strings should be checked.
        const code = readFileSync(full, "utf8")
          .replace(/\/\*[\s\S]*?\*\//g, "")
          .replace(/^\s*\/\/.*$/gm, "");
        // Some components hand a raw var() to a third-party prop
        // (react-loading-skeleton, react-toastify) instead of a class.
        for (const [, token] of code.matchAll(/--color-([a-z0-9-]+)/g)) used.add(token);
        for (const [, token] of code.matchAll(UTILITY)) {
          // "l-primary" etc. come from matching mid-class (border-l-primary);
          // strip one leading side/axis segment before giving up on a token.
          const bare = token.replace(/^[btlrxy]-/, "");
          if (defined.has(bare) || TAILWIND_STATIC.has(bare) || TAILWIND_STATIC.has(token)) {
            used.add(bare);
            continue;
          }
          unknown.push(`${token} (${full})`);
        }
      }
    }
  };
  walk("src");

  assert.deepEqual(unknown, [], "colour utilities reference tokens missing from @theme");

  // The other direction: a token nothing references is dead weight. Delete it
  // rather than leaving the next reader to guess which greys are load-bearing.
  const colours = [...css.matchAll(/^\s*--color-([a-z0-9-]+): (#[a-f0-9]+);/gm)];
  assert.deepEqual(
    colours.map((m) => m[1]).filter((name) => !used.has(name)),
    [],
    "colour tokens defined in @theme but referenced nowhere in src",
  );

  // Two names for one hex is how the palette drifted in the first place.
  // White is the one shared value: text-on-a-fill and the lightest surface are
  // different axes that diverge the moment a dark theme lands.
  const byHex = new Map<string, string[]>();
  for (const [, name, hex] of colours) {
    if (hex === "#ffffff") continue;
    byHex.set(hex, [...(byHex.get(hex) ?? []), name]);
  }
  assert.deepEqual(
    [...byHex].filter(([, names]) => names.length > 1),
    [],
    "two colour tokens share a hex — keep one",
  );

  // red = danger, yellow = warning, green = all ok.
  for (const [token, hex] of [
    ["danger", "#c62828"],
    ["warning", "#f5b301"],
    ["on-warning", "#1f1500"],
    ["success", "#0f7a3d"],
  ]) {
    assert.ok(css.includes(`--color-${token}: ${hex};`), `--color-${token} moved`);
  }
}

console.log("check: all assertions passed");
