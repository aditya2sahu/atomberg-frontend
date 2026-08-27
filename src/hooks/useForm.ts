import { useCallback, useState } from "react";
import type { ZodType } from "zod";

export type FieldErrors<T> = Partial<Record<keyof T & string, string>>;

type FormElement = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;


export function useForm<TState extends object, TOutput = TState>(
  initialValues: TState,
  schema: ZodType<TOutput>,
) {
  const [values, setValues] = useState<TState>(initialValues);
  const [errors, setErrors] = useState<FieldErrors<TState>>({});

  const handleChange = useCallback((e: React.ChangeEvent<FormElement>) => {
    const el = e.target;
    const name = el.name as keyof TState & string;

    let next: unknown = el.value;
    if (el instanceof HTMLInputElement) {
      if (el.type === "checkbox") next = el.checked;
      else if (el.type === "number") next = el.value === "" ? "" : el.valueAsNumber;
    }

    setValues((prev) => ({ ...prev, [name]: next }) as TState);
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }, []);

  const validate = useCallback((): TOutput | null => {
    const result = schema.safeParse(values);
    if (result.success) {
      setErrors({});
      return result.data;
    }

    const fieldErrors: FieldErrors<TState> = {};
    for (const issue of result.error.issues) {
      const field = issue.path[0] as keyof TState & string;
      if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    setErrors(fieldErrors);
    return null;
  }, [schema, values]);

  const reset = useCallback(
    (next: TState = initialValues) => {
      setValues(next);
      setErrors({});
    },
    [initialValues],
  );

  /** Merge server-side field errors (see parseApiError) onto the form. */
  const applyServerErrors = useCallback((fieldErrors: Record<string, string>) => {
    setErrors((prev) => ({ ...prev, ...fieldErrors }) as FieldErrors<TState>);
  }, []);

  return { values, errors, setValues, handleChange, validate, reset, applyServerErrors };
}
