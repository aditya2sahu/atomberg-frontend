import { toast } from "react-toastify";

/**
 * Toasts are for things that succeeded and then left the screen — a saved order
 * whose modal has closed. Failures the user must act on stay inline, next to
 * the field or the list that failed, where they can't be missed or dismissed.
 */
export const notify = {
  success: (message: string) => toast.success(message),
  error: (message: string) => toast.error(message),
};
