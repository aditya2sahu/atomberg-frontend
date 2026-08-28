/** Shared form-control styling, so inputs and selects can't drift apart. */
export const controlClass = (error?: string) =>
  `h-10 px-3 rounded border bg-surface text-on-surface text-body-md w-full
   outline-none transition-colors focus:ring-1
   ${error
     ? "border-danger focus:border-danger focus:ring-danger"
     : "border-outline-variant focus:border-primary focus:ring-primary"}`;
