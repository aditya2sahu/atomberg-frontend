import { Outlet } from "react-router-dom";
import { SkeletonProvider, Toaster } from "../ui";
import { Header } from "./Header";

export function Layout() {
  return (
    <SkeletonProvider>
      <div className="min-h-screen flex flex-col antialiased">
        <Header />
        <div className="flex flex-1 overflow-hidden">
          <Outlet />
        </div>
      </div>
      <Toaster />
    </SkeletonProvider>
  );
}
