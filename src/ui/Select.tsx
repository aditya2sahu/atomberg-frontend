import type { SelectHTMLAttributes } from "react";
import { controlClass } from "./styles";

export interface Option {
  label: string;
  value: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options: Option[];
  error?: string;
  /** Shown as a disabled-looking first entry with an empty value. */
  placeholder?: string;
}

export function Select({ options, error, placeholder, className = "", ...rest }: SelectProps) {
  return (
    <select
      aria-invalid={!!error}
      className={`${controlClass(error)} appearance-none bg-no-repeat pr-8 ${className}`}
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2343474f'><path d='M7 10l5 5 5-5z'/></svg>\")",
        backgroundPosition: "right 0.5rem center",
        backgroundSize: "1.25rem",
      }}
      {...rest}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
