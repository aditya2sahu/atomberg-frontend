import { useCallback, useEffect, useRef, useState } from "react";
import api, { parseApiError, type ApiError } from "../api/client";

interface UseFetchOptions {
  params?: object;
  enabled?: boolean;
  pollMs?: number;
}

const clean = (params: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== "" && v !== null && v !== undefined,
    ),
  );


export function useFetch<T>(
  url: string,
  { params, enabled = true, pollMs }: UseFetchOptions = {},
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<ApiError | null>(null);

  const paramsKey = JSON.stringify(params ?? {});
  const latest = useRef(0);

  const refetch = useCallback(async () => {
    if (!enabled) return;

    const requestId = ++latest.current;
    setLoading(true);
    setError(null);

    try {
      const res = await api.get<T>(url, {
        params: clean(JSON.parse(paramsKey) as Record<string, unknown>),
      });
      if (requestId === latest.current) setData(res.data);
    } catch (err) {
      if (requestId === latest.current) setError(parseApiError(err));
    } finally {
      if (requestId === latest.current) setLoading(false);
    }
  }, [url, paramsKey, enabled]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  // Polling is a plain interval, not a websocket: one screen, a few seconds of
  // delay is fine on a factory floor, and there is nothing to debug at 3am.
  useEffect(() => {
    if (!pollMs || !enabled) return;
    const id = setInterval(() => void refetch(), pollMs);
    return () => clearInterval(id);
  }, [pollMs, enabled, refetch]);

  return { data, loading, error, refetch };
}
