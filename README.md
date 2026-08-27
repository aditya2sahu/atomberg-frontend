# Atomberg MES — Frontend

React + TypeScript + Vite frontend for the *Order to Output* assignment: a factory
floor's order book, wall board and management dashboard, built on top of a Django
REST API.

- **API:** https://atomberg-api-4qnj.onrender.com
- **Backend repo:** separate — its README covers the schema, indexes and loader.

> The dataset is a 14-day snapshot, not a live feed. Both sides pin "now" to
> **2026-08-17 09:15** local factory time (`src/clock.ts` mirrors the backend's
> `AtombergApp/clock.py`). If the two ever disagree, "overdue" and "last 7 days"
> are computed against different days.

---

## Quick start

### Option 1 — Docker

Start the backend first — its repo ships its own `docker compose up`, which
serves the API on `http://localhost:8002` with a seeded Postgres. Then:

```bash
git clone <this-repo> && cd atomberg-frontend
docker compose up --build
```

Open **http://localhost:3000**.

To build against a deployed API instead of a local one:

```bash
API_URL=https://atomberg-api-4qnj.onrender.com docker compose up --build
```

### Option 2 — Node (for development)

Requires Node 20+.

```bash
git clone <this-repo> && cd atomberg-frontend
npm install
cp .env.example .env      # then edit VITE_API_URL if needed
npm run dev
```

Open **http://localhost:5173**.

### CORS

Whichever origin you serve the frontend from must appear in the backend's
`CORS_ALLOWED_ORIGINS`. Its defaults already include `http://localhost:5173`
(Vite dev) and `http://localhost:3000` (the container).

---

## Environment

| Variable | Used by | Notes |
|---|---|---|
| `VITE_API_URL` | `npm run dev`, `npm run build` | Base URL of the API. |
| `API_URL` | `docker compose` | Passed through as the `VITE_API_URL` build arg. |

Two things that bite here:

1. **Vite only exposes variables prefixed `VITE_`.** A plain `BASE_URL=...` is
   invisible to the app — and worse, `import.meta.env.BASE_URL` is a *built-in*
   Vite value (the public base path, `"/"`), so reading it silently sends every
   request to the frontend's own origin instead of erroring.
2. **`VITE_API_URL` is inlined at build time, not read at runtime.** Setting it
   on a running container does nothing; the value must be present when
   `npm run build` executes. On Vercel that means setting it in Project Settings
   *before* deploying, and redeploying after any change.

---

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server on :5173 |
| `npm run build` | Type-check (`tsc -b`) then production build |
| `npm run lint` | ESLint |
| `npm run check` | Self-check for the non-trivial logic (see below) |
| `npm run preview` | Serve the production build locally |

`npm run check` runs `scripts/check.ts` through the esbuild that ships with Vite,
so there is no test framework dependency. It asserts the things that fail
*silently* if they break: API error normalisation, the order schema, the CSV
parser (quoted commas, escaped quotes, CRLF, BOM, empty cell → `null`), the
wall board's pace maths, null-vs-zero formatting, and that the order filter
parameter names still match the ones the Django view reads.

---

## Deployment (Vercel)

The frontend is a static SPA.

1. Import the repo; Vercel detects Vite. `vercel.json` pins the build command,
   output directory, caching headers and the SPA rewrite.
2. Set `VITE_API_URL` to the API base URL in **Project Settings → Environment
   Variables**, then deploy.
3. Add the resulting `https://<project>.vercel.app` origin to the backend's
   `CORS_ALLOWED_ORIGINS`.

**The SPA rewrite is not optional.** `/orders`, `/floor` and `/analytics` are
client-side routes with no file behind them — without the rewrite in
`vercel.json`, opening or refreshing one of those URLs returns Vercel's own 404
before the app ever loads.

> `ALLOWED_HOSTS` on the Django side is a common source of confusion: it
> validates the **Host header of requests arriving at the API**, so it holds the
> API's own domain (`.onrender.com`), never the frontend's. What lets the
> browser call the API cross-origin is `CORS_ALLOWED_ORIGINS`.

---

## What was built for each of the three people

The brief describes three people whose *situations* differ, so the screens
differ — not just in layout, but in what they are allowed to do.

### Desk staff — Order Book (`/orders`)

The only screen with write access, so this is where forms, validation and
rejection feedback matter.

- Server-side search, filter (status, machine, priority, due-date range) and
  pagination. Filtering in the browser stops working once the order book grows
  from 68 rows into the thousands, which the brief says it will.
- Create and edit in a dialog, with **field-level errors sourced from the API's
  own response**, not a generic toast. If the server rejects `qty_planned`, the
  message lands on that input.
- A detail panel with derived progress, projected completion, and a flag when
  the stored `status` disagrees with what the unit events actually show.
- **CSV import** for bulk-loading any of the six resources.

### Floor supervisor — Wall Board (`/floor`)

Glanced at from several metres away, for a second or two, by someone with their
hands full. Every choice follows from that.

- Sized for 1920×1080, no scrolling, one card per machine.
- The 80px headline is **pace** (`units_last_hour / target_units_per_hour`), not
  order progress — order progress says nothing about whether the line is keeping
  up *this hour*.
- Colour and size carry the meaning: green on pace, amber behind, red stopped.
- A stopped machine replaces the SKU tile with the **downtime reason in plain
  words** and how long it has been down. Nobody decodes `DT-QAL` across a room.
- **Nothing is clickable.** The brief is explicit that nobody operates it.
- It polls every 5s and **says when it has stopped being correct** — a frozen
  board and a working board look identical otherwise.

### Plant manager — Analytics (`/analytics`)

Thinking in weeks, on a tablet, wanting a decision rather than raw numbers.

- Date-range presets (Today / 7D / 30D) plus a custom range; touch-sized controls.
- Four headline numbers before any chart.
- Downtime **sorted biggest-first** with the top cause stated as a sentence,
  because the question is "what is costing us the most" and an unsorted list
  makes you do that ranking yourself.
- Per-machine utilisation and availability.

---

## Project structure

```
src/
  api/client.ts        axios instance + parseApiError      ← portable
  hooks/               useFetch · useMutation · useForm · useDebounce  ← portable
  lib/csv.ts           RFC 4180 CSV reader                 ← portable
  types/api.ts         Paginated<T>, toList()              ← portable
  clock.ts             the pinned snapshot time
  ui/                  Button Input Select Field Modal Badge Alert Card
                       DataTable ProgressBar StatCard Skeleton Toast Icon
  components/          Header · Layout
  features/
    orders/            types · schema · api · page + components
    floor/             wall board
    analytics/         manager dashboard
    import/            CSV bulk upload
    reference/         machines & SKUs lookup
    errors/            404 page · error boundary (500)
scripts/check.ts       runnable self-check
```

Everything above the `features/` line is domain-free and copy-pasteable into
another project.

### The shared data layer

`useFetch(url, { params, enabled, pollMs })` handles three things so no caller
has to repeat them:

- **`params` compared by value**, so passing an inline object is safe. A
  reference-compared dependency would refetch forever.
- **Stale responses discarded** via a request counter, so fast typing in the
  search box can't let an older response overwrite a newer one.
- **Empty params stripped** before sending, so `?status=&priority=` doesn't ask
  the API to filter on empty strings.

`useMutation()` covers every write. `parseApiError()` collapses each shape DRF
can return — `{detail}`, `{non_field_errors}`, `{field: [msg]}`, a network
failure, a non-axios throw — into one `{ message, fieldErrors, raw }`, which is
what makes per-field rejection feedback possible without per-call parsing.

Full CRUD for orders is ~40 lines on top of that.

### Consistency

Order statuses and floor paces are both a `Record<Union, Style>` keyed by the
union type, so adding a status without giving it a colour is a **compile error**
rather than a blank chip on the wall board.

### 404 and 500

- Unknown routes render a 404 page rather than redirecting to `/orders` — a
  redirect hides the fact that a link or bookmark is broken.
- An `ErrorBoundary` catches render-time crashes and shows a "System Fault"
  screen with a trace ID, instead of React unmounting to a blank white page.
- **API failures are not routed to the 500 screen.** They render inline next to
  the table or field that failed, so the rest of the page keeps working.
  Reaching the 500 screen means the UI itself broke.

---

## What I noticed about the data

- **`unit_events.csv` has 80,533 rows but only 80,333 unique `event_id`s** — 200
  byte-identical duplicates. The loader drops them and says so. Keeping them
  would double-count real output.
- **Progress is never stored.** `qty_planned` lives on the order; how many units
  are done is a count of `unit_events`. Storing both would let them drift, so it
  is always derived.
- **`orders.status` is typed in by a human and can be stale.** The API also
  returns `derived_status` computed from unit events, and `status_mismatch` when
  they disagree. The order detail panel surfaces that rather than trusting either.
- **`downtime_events.ended_at` is empty for a machine that is down right now** —
  "still down", not bad data. The CSV parser maps empty cells to `null` for this
  reason.
- **No timezones anywhere.** Timestamps are plain local factory time and are
  never converted, so a server in another timezone can't shift the numbers.

---

## Assumptions

- The snapshot timestamp stands in for "now" everywhere.
- A machine works one order at a time, so "current order per machine" is
  well-defined.
- **No authentication.** The brief asks for three different *screens*, never
  mentioning login, credentials or accounts — and the wall display is described
  as having no keyboard and nobody operating it, which a login screen
  contradicts. So the three screens are three routes. In production this would
  need real role-based access control: anyone with the `/orders` URL can
  currently edit orders. Called out here rather than silently decided.

---

## What was cut, and what I'd add next

- **Sorting** on the order table. The API already accepts `?ordering=`, so this
  is a frontend-only change.
- **Delete** for orders — no endpoint exposes it yet.
- **An output-over-time chart** on the analytics screen. The API returns totals
  for a window but no time series, and inventing one would be worse than
  omitting it. Needs an `/api/analytics/output-by-day` endpoint.
- **Websockets** for the floor board. Polling every 5s is well inside what a
  factory floor notices, and is far less to deploy and debug for one screen.
- **Optimistic updates.** The order book refetches after a save, which is
  simpler and always correct.
- A **404 status code** for unknown routes. Static SPA hosting returns 200 with
  the 404 page rendered client-side; a real status needs SSR.

---

## Tech

React 19 · TypeScript · Vite 6 · Tailwind CSS v4 · React Router · axios · zod ·
react-toastify · react-loading-skeleton

Tailwind v4 is configured entirely through `@theme` in `src/index.css` — the
Material-style design tokens are CSS variables, with no `tailwind.config.js`.
