import { useEffect } from "react";
import { useForm } from "../../hooks";
import { Alert, Button, Field, Input, Modal, Select, notify, type Option } from "../../ui";
import { useSaveOrder } from "./api";
import { orderSchema } from "./schema";
import {
  EMPTY_ORDER_FORM,
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  toFormState,
  type Order,
  type OrderFormState,
} from "./types";

interface Props {
  open: boolean;
  editing: Order | null;
  machineOptions: Option[];
  skuOptions: Option[];
  /** Set when the machine/SKU lists failed to load — saving would fail anyway. */
  referenceError?: string;
  onClose: () => void;
  onSaved: (order: Order) => void;
}

export function OrderFormModal({
  open,
  editing,
  machineOptions,
  skuOptions,
  referenceError,
  onClose,
  onSaved,
}: Props) {
  const { values, errors, handleChange, validate, reset, applyServerErrors } = useForm<
    OrderFormState,
    ReturnType<typeof orderSchema.parse>
  >(EMPTY_ORDER_FORM, orderSchema);

  const { save, saving, error, reset: resetError } = useSaveOrder();

  // Reload the form whenever the modal opens, so a cancelled edit isn't sticky.
  useEffect(() => {
    if (!open) return;
    reset(editing ? toFormState(editing) : EMPTY_ORDER_FORM);
    resetError();
  }, [open, editing, reset, resetError]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = validate();
    if (!payload) return;

    try {
      const saved = await save(payload, editing?.order_no);
      const order = saved ?? ({ ...payload } as Order);

      // The modal is about to close, so the confirmation has to outlive it.
      notify.success(
        editing ? `Order ${order.order_no} updated` : `Order ${order.order_no} created`,
      );

      onSaved(order);
      onClose();
    } catch {
      applyServerErrors({});
    }
  };

  useEffect(() => {
    if (error?.fieldErrors) applyServerErrors(error.fieldErrors);
  }, [error, applyServerErrors]);

  return (
    <Modal
      open={open}
      title={editing ? `Edit ${editing.order_no}` : "Create New Order"}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="order-form"
            loading={saving}
            disabled={!!referenceError}
            icon="save"
          >
            {editing ? "Save Changes" : "Create Order"}
          </Button>
        </>
      }
    >
      <form id="order-form" onSubmit={submit} noValidate className="flex flex-col gap-4">
        {referenceError && <Alert message={referenceError} />}
        {error && !Object.keys(error.fieldErrors).length && <Alert message={error.message} />}

        <Field label="Order Number" htmlFor="order_no" error={errors.order_no} required>
          <Input
            id="order_no"
            name="order_no"
            value={values.order_no}
            onChange={handleChange}
            error={errors.order_no}
            disabled={!!editing}
            placeholder="ORD-8902"
          />
        </Field>

        <Field label="SKU" htmlFor="sku_code" error={errors.sku_code} required>
          <Select
            id="sku_code"
            name="sku_code"
            value={values.sku_code}
            onChange={handleChange}
            error={errors.sku_code}
            placeholder="Select a SKU"
            options={skuOptions}
          />
        </Field>

        <Field label="Machine" htmlFor="machine_code" error={errors.machine_code} required>
          <Select
            id="machine_code"
            name="machine_code"
            value={values.machine_code}
            onChange={handleChange}
            error={errors.machine_code}
            placeholder="Select a machine"
            options={machineOptions}
          />
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Quantity" htmlFor="qty_planned" error={errors.qty_planned} required>
            <Input
              id="qty_planned"
              name="qty_planned"
              type="number"
              min={1}
              step={1}
              value={values.qty_planned}
              onChange={handleChange}
              error={errors.qty_planned}
              className="font-data-mono"
            />
          </Field>

          <Field label="Due Date" htmlFor="due_date" error={errors.due_date} required>
            <Input
              id="due_date"
              name="due_date"
              type="date"
              value={values.due_date}
              onChange={handleChange}
              error={errors.due_date}
            />
          </Field>

          <Field label="Priority" htmlFor="priority" error={errors.priority}>
            <Select
              id="priority"
              name="priority"
              value={values.priority}
              onChange={handleChange}
              error={errors.priority}
              options={PRIORITY_OPTIONS}
            />
          </Field>

          <Field label="Status" htmlFor="status" error={errors.status}>
            <Select
              id="status"
              name="status"
              value={values.status}
              onChange={handleChange}
              error={errors.status}
              options={STATUS_OPTIONS}
            />
          </Field>
        </div>
      </form>
    </Modal>
  );
}
