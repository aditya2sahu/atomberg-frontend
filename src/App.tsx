import { Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { ErrorBoundary } from "./features/errors/ErrorBoundary";
import { Skeleton } from "./ui";

// Each screen belongs to a different person and only one of them is ever open,
// so they are split into separate chunks rather than shipped to everyone.
const OrdersPage = lazy(() => import("./features/orders/OrdersPage"));
const FloorPage = lazy(() => import("./features/floor/FloorPage"));
const AnalyticsPage = lazy(() => import("./features/analytics/AnalyticsPage"));
const NotFoundPage = lazy(() => import("./features/errors/NotFoundPage"));

/** Holds the page's shape while its chunk downloads. */
function RouteFallback() {
  return (
    <main className="flex-1 flex flex-col gap-section-gap p-margin">
      <Skeleton height={48} width="40%" />
      <Skeleton height={96} />
      <Skeleton height={320} />
    </main>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route
              element={
                <Suspense fallback={<RouteFallback />}>
                  <Outlet />
                </Suspense>
              }
            >
              <Route index element={<Navigate to="/orders" replace />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/floor" element={<FloorPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              {/* Unknown paths get a 404, not a silent redirect — a bad link
                  should look broken so it gets reported and fixed. */}
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
