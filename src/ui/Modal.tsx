import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "./Icon";

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

/**
 * Native <dialog>. Focus trapping, Esc-to-close, inert background and the
 * backdrop all come from the platform — none of it is worth reimplementing.
 */
export function Modal({ open, title, onClose, children, footer }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // Clicks land on the dialog itself only when they hit the backdrop.
        if (e.target === ref.current) onClose();
      }}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded border border-outline-variant
                 bg-surface-container-lowest text-on-surface p-0 backdrop:bg-black/40"
    >
      <div className="flex items-center justify-between border-b border-outline-variant px-4 h-14">
        <h2 className="font-headline-md text-headline-md text-primary">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="w-10 h-10 flex items-center justify-center rounded-full
                     text-on-surface-variant hover:bg-surface-container-low transition-colors"
        >
          <Icon name="close" />
        </button>
      </div>

      <div className="p-4">{children}</div>

      {footer && (
        <div className="flex justify-end gap-stack-gap border-t border-outline-variant bg-surface p-4">
          {footer}
        </div>
      )}
    </dialog>
  );
}
