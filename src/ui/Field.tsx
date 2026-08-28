import type { ReactNode } from "react";

interface FieldProps {
  label: string;
  htmlFor?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

/** Label + control + error message. The only place error styling is decided. */
export function Field({ label, htmlFor, error, required, className = "", children }: FieldProps) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <label
        htmlFor={htmlFor}
        className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wide"
      >
        {label}
        {required && <span className="text-danger"> *</span>}
      </label>

      {children}

      {error && (
        <p role="alert" className="text-label-sm font-label-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
