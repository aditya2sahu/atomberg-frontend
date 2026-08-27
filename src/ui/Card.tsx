import type { ReactNode } from "react";

interface CardProps {
  /** Omit for a plain panel with no header strip. */
  title?: string;
  action?: ReactNode;
  className?: string;
  bodyClassName?: string;
  children: ReactNode;
}

/** Bordered panel with an optional header strip. Every analytics block uses one. */
export function Card({ title, action, className = "", bodyClassName = "p-4", children }: CardProps) {
  return (
    <section
      className={`bg-surface-container-lowest border border-outline-variant rounded-xl
                  flex flex-col overflow-hidden ${className}`}
    >
      {title && (
        <header
          className="p-4 border-b border-outline-variant bg-surface flex justify-between
                     items-center gap-2"
        >
          <h2 className="font-label-sm text-label-sm font-bold uppercase tracking-wide">{title}</h2>
          {action}
        </header>
      )}
      <div className={`flex-1 ${bodyClassName}`}>{children}</div>
    </section>
  );
}
