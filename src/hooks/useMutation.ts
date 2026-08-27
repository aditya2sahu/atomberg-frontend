import { useCallback, useState } from "react";
import type { Method } from "axios";
import api, { parseApiError, type ApiError } from "../api/client";

interface MutationArgs<TBody> {
  url: string;
  method?: Method;
  body?: TBody;
}

export function useMutation<TResponse = unknown, TBody = unknown>() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const mutate = useCallback(
    async ({ url, method = "POST", body }: MutationArgs<TBody>): Promise<TResponse> => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.request<TResponse>({ url, method, data: body });
        return res.data;
      } catch (err) {
        const parsed = parseApiError(err);
        setError(parsed);
        throw parsed;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  // Stable identity: callers put this in effect dependency arrays.
  const reset = useCallback(() => setError(null), []);

  return { mutate, loading, error, reset };
}
