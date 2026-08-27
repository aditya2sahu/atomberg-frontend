import { Field, Input, Select, type Option } from "../../ui";
import {
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  type OrderFilters as Filters,
} from "./types";

interface Props {
  filters: Filters;
  machineOptions: Option[];
  searchInput: string;
  onSearchInput: (value: string) => void;
  onChange: (field: keyof Filters, value: string) => void;
}

export function OrderFilters({
  filters,
  machineOptions,
  searchInput,
  onSearchInput,
  onChange,
}: Props) {
  const field = "w-full sm:w-auto flex-1 sm:flex-none min-w-[150px]";

  return (
    <div className="bg-surface-container-lowest p-4 border border-outline-variant rounded
                    flex flex-wrap gap-4 items-end">
      <Field label="Status" htmlFor="f-status" className={field}>
        <Select
          id="f-status"
          value={filters.status}
          placeholder="All Statuses"
          options={STATUS_OPTIONS}
          onChange={(e) => onChange("status", e.target.value)}
        />
      </Field>

      <Field label="Machine" htmlFor="f-machine" className={field}>
        <Select
          id="f-machine"
          value={filters.machine}
          placeholder="All Lines"
          options={machineOptions}
          onChange={(e) => onChange("machine", e.target.value)}
        />
      </Field>

      <Field label="Priority" htmlFor="f-priority" className={field}>
        <Select
          id="f-priority"
          value={filters.priority}
          placeholder="All Priorities"
          options={PRIORITY_OPTIONS}
          onChange={(e) => onChange("priority", e.target.value)}
        />
      </Field>

      <Field label="Due from" htmlFor="f-from" className={field}>
        <Input
          id="f-from"
          type="date"
          value={filters.due_from}
          onChange={(e) => onChange("due_from", e.target.value)}
        />
      </Field>

      <Field label="Due to" htmlFor="f-to" className={field}>
        <Input
          id="f-to"
          type="date"
          value={filters.due_to}
          onChange={(e) => onChange("due_to", e.target.value)}
        />
      </Field>

      <Field label="Search" htmlFor="f-search" className="w-full sm:w-auto flex-1 min-w-[200px]">
        <Input
          id="f-search"
          type="search"
          icon="search"
          placeholder="Order No, SKU..."
          value={searchInput}
          onChange={(e) => onSearchInput(e.target.value)}
        />
      </Field>
    </div>
  );
}
