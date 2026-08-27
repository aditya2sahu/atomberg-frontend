import type { ReactNode } from "react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

export { Skeleton };

/**
 * Wraps the app once so every skeleton picks up the theme automatically —
 * individual components just render <Skeleton /> and get the right colours.
 *
 * Note: react-loading-skeleton's own CSS sets width and border-radius on
 * .react-loading-skeleton and is not in a Tailwind layer, so it wins over
 * utility classes. Size skeletons with the `width`/`height`/`borderRadius`
 * props rather than className.
 */
export function SkeletonProvider({ children }: { children: ReactNode }) {
  return (
    <SkeletonTheme
      baseColor="var(--color-surface-container)"
      highlightColor="var(--color-surface-container-high)"
      borderRadius="0.25rem"
    >
      {children}
    </SkeletonTheme>
  );
}
