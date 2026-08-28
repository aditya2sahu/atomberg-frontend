export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export function toList<T>(data: Paginated<T> | T[] | null): T[] {
  if (Array.isArray(data)) return data;
  // useFetch hands back the response body unvalidated, so `results` is only a
  // promise the server makes. A body without it — pagination switched off, an
  // error rendered with a 200, a shape we did not expect — must render an empty
  // list, not take the whole page down with `undefined.map`.
  return data?.results ?? [];
}
