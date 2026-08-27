import { useEffect, useMemo, useState } from "react";
import { useDebounce } from "../../hooks";
import { Alert, Button } from "../../ui";
import { ImportCsvModal } from "../import/ImportCsvModal";
import { useMachines, useSkus } from "../reference/api";
import { OrderDetail } from "./OrderDetail";
import { OrderFilters } from "./OrderFilters";
import { OrderFormModal } from "./OrderFormModal";
import { OrderTable } from "./OrderTable";
import { useOrders } from "./api";
import { EMPTY_FILTERS, type Order, type OrderFilters as Filters } from "./types";

export default function OrdersPage() {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [searchInput, setSearchInput] = useState("");
  const [selected, setSelected] = useState<Order | null>(null);
  const [editing, setEditing] = useState<Order | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  const debouncedSearch = useDebounce(searchInput);

  useEffect(() => {
    setFilters((prev) =>
      prev.search === debouncedSearch ? prev : { ...prev, search: debouncedSearch, page: 1 },
    );
  }, [debouncedSearch]);

  const { orders, count, hasNext, hasPrevious, loading, error, refetch } = useOrders(filters);
  const machines = useMachines();
  const skus = useSkus();
  const machineOptions = machines.options;
  const skuOptions = skus.options;

  // Without these, the machine and SKU dropdowns are empty and an order cannot
  // be created — say so instead of showing a select with nothing in it.
  const referenceError =
    machines.error || skus.error
      ? "Could not load machines and SKUs, so the dropdowns are empty."
      : undefined;

  const setFilter = (field: keyof Filters, value: string) =>
    setFilters((prev) => ({ ...prev, [field]: value, page: 1 }));

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (order: Order) => {
    setEditing(order);
    setFormOpen(true);
  };

  const handleSaved = (order: Order) => {
    setSelected(order);
    void refetch();
  };

  const activeFilterCount = useMemo(
    () =>
      (["status", "priority", "machine", "due_from", "due_to", "search"] as const)
        .filter((key) => filters[key] !== "").length,
    [filters],
  );

  return (
    <main className="flex-1 flex flex-col p-margin gap-section-gap overflow-y-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center
                      gap-stack-gap">
        <div>
          <h1 className="font-display-lg-mobile text-display-lg-mobile sm:font-display-lg
                         sm:text-display-lg text-primary">
            Order Book
          </h1>
          <p className="text-on-surface-variant mt-1">
            Manage and track production orders across all active lines.
          </p>
        </div>

        <div className="flex gap-stack-gap w-full sm:w-auto">
          {activeFilterCount > 0 && (
            <Button
              variant="secondary"
              icon="filter_list_off"
              className="flex-1 sm:flex-none"
              onClick={() => {
                setSearchInput("");
                setFilters(EMPTY_FILTERS);
              }}
            >
              Clear ({activeFilterCount})
            </Button>
          )}
          <Button
            variant="secondary"
            icon="upload_file"
            className="flex-1 sm:flex-none"
            onClick={() => setImportOpen(true)}
          >
            Import CSV
          </Button>
          <Button icon="add" className="flex-1 sm:flex-none" onClick={openCreate}>
            Create New Order
          </Button>
        </div>
      </div>

      <OrderFilters
        filters={filters}
        machineOptions={machineOptions}
        searchInput={searchInput}
        onSearchInput={setSearchInput}
        onChange={setFilter}
      />

      {error && <Alert message={error.message} onRetry={() => void refetch()} />}
      {referenceError && <Alert message={referenceError} />}

      <div className="flex flex-col lg:flex-row gap-gutter flex-1 min-h-[500px]">
        <OrderTable
          orders={orders}
          loading={loading}
          errorMessage={error ? "Failed to load orders." : undefined}
          selectedOrderNo={selected?.order_no ?? null}
          onSelect={setSelected}
          page={filters.page}
          count={count}
          hasNext={hasNext}
          hasPrevious={hasPrevious}
          onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
        />

        <OrderDetail
          orderNo={selected?.order_no ?? null}
          fallback={selected}
          skuDescription={selected ? skus.byCode[selected.sku_code]?.description : undefined}
          onEdit={openEdit}
          onClose={() => setSelected(null)}
        />
      </div>

      <OrderFormModal
        open={formOpen}
        editing={editing}
        machineOptions={machineOptions}
        skuOptions={skuOptions}
        referenceError={referenceError}
        onClose={() => setFormOpen(false)}
        onSaved={handleSaved}
      />

      <ImportCsvModal
        open={importOpen}
        defaultResource="orders"
        onClose={() => setImportOpen(false)}
        onImported={() => void refetch()}
      />
    </main>
  );
}
