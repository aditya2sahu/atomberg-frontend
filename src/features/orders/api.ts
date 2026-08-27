import { useCallback } from "react";
import { useFetch, useMutation } from "../../hooks";
import type { Paginated } from "../../types/api";
import type { Order, OrderFilters } from "./types";
import type { OrderPayload } from "./schema";

const ORDERS = "/api/orders/";
const orderUrl = (orderNo: string) => `${ORDERS}${encodeURIComponent(orderNo)}/`;

export function useOrders(filters: OrderFilters) {
  const { data, loading, error, refetch } = useFetch<Paginated<Order>>(ORDERS, {
    params: filters,
  });

  return {
    orders: data?.results ?? [],
    count: data?.count ?? 0,
    hasNext: !!data?.next,
    hasPrevious: !!data?.previous,
    loading,
    error,
    refetch,
  };
}

export function useOrder(orderNo: string | null) {
  return useFetch<Order>(orderNo ? orderUrl(orderNo) : ORDERS, { enabled: !!orderNo });
}


export function useSaveOrder() {
  const { mutate, loading, error, reset } = useMutation<Order, OrderPayload>();

  const save = useCallback(
    (payload: OrderPayload, editingOrderNo?: string) =>
      mutate(
        editingOrderNo
          ? { url: orderUrl(editingOrderNo), method: "PATCH", body: payload }
          : { url: ORDERS, method: "POST", body: payload },
      ),
    [mutate],
  );

  return { save, saving: loading, error, reset };
}

export function useDeleteOrder() {
  const { mutate, loading, error } = useMutation<void>();
  const remove = useCallback(
    (orderNo: string) => mutate({ url: orderUrl(orderNo), method: "DELETE" }),
    [mutate],
  );
  return { remove, deleting: loading, error };
}
