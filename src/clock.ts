/**
 * "Now" for the whole app.
 *
 * The CSVs are a snapshot, not a live feed, so the backend pins its clock to a
 * constant (AtombergApp/clock.py). The frontend has to agree, or "overdue" and
 * "last 7 days" would be computed against a different day than the API used.
 *
 * Swap both for the real clock the day live events start arriving.
 */
export const FACTORY_NOW = new Date("2026-08-17T09:15:00");

export const now = () => FACTORY_NOW;

export const toISODate = (date: Date) => date.toISOString().slice(0, 10);

export function daysBefore(days: number, from: Date = FACTORY_NOW) {
  const date = new Date(from);
  date.setDate(date.getDate() - days);
  return toISODate(date);
}
