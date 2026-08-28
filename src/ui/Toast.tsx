import type { CSSProperties } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

/**
 * react-toastify reads its colours from CSS variables it defines on :root,
 * unlayered. Setting them inline here beats that without reintroducing
 * unlayered CSS of our own — and keeps the theming next to the component.
 */
const THEME = {
  "--toastify-color-success": "var(--color-success)",
  "--toastify-color-error": "var(--color-danger)",
  "--toastify-color-warning": "var(--color-warning)",
  "--toastify-font-family": "var(--font-body-md)",
  "--toastify-text-color-light": "var(--color-on-surface)",
} as CSSProperties;

/** Mounted once, in the layout. */
export function Toaster() {
  return (
    <ToastContainer
      position="bottom-right"
      autoClose={4000}
      hideProgressBar
      newestOnTop
      closeOnClick
      pauseOnHover
      theme="light"
      style={THEME}
    />
  );
}
