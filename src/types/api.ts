export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export function toList<T>(data: Paginated<T> | T[] | null): T[] {
  if (!data) return [];
  return Array.isArray(data) ? data : data.results;
}
