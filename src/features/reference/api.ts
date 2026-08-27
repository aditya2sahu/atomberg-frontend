import { useMemo } from "react";
import { useFetch } from "../../hooks";
import { toList, type Paginated } from "../../types/api";
import type { Option } from "../../ui";

export interface Machine {
  machine_code: string;
  name: string;
  target_units_per_hour: number;
}

export interface Sku {
  sku_code: string;
  description: string;
  std_cycle_time_sec: number;
}

function useReference<T>(url: string, toOption: (item: T) => Option) {
  const { data, loading, error } = useFetch<Paginated<T> | T[]>(url);
  const items = useMemo(() => toList(data), [data]);
  const options = useMemo(() => items.map(toOption), [items, toOption]);
  const byCode = useMemo(
    () => Object.fromEntries(items.map((item, i) => [options[i].value, item])),
    [items, options],
  );
  return { items, options, byCode, loading, error };
}

const machineOption = (m: Machine): Option => ({
  label: `${m.name} (${m.machine_code})`,
  value: m.machine_code,
});

const skuOption = (s: Sku): Option => ({
  label: `${s.sku_code} — ${s.description}`,
  value: s.sku_code,
});

export const useMachines = () => useReference<Machine>("/api/machines/", machineOption);
export const useSkus = () => useReference<Sku>("/api/skus/", skuOption);
