import { NavLink } from "react-router-dom";
import { Icon } from "../ui";

const NAV = [
  { to: "/orders", label: "Orders", short: "Orders" },
  { to: "/floor", label: "Floor Board", short: "Floor" },
  { to: "/analytics", label: "Analytics", short: "Stats" },
];

export function Header() {
  return (
    <header
      className="bg-surface-container-lowest border-b border-outline-variant flex
                 justify-between items-center gap-2 w-full px-4 sm:px-margin h-16 shrink-0 z-10"
    >
      <span
        className="flex items-center gap-2 font-headline-md text-headline-md font-bold
                   text-primary tracking-tight shrink-0"
      >
        <Icon name="factory" />
        {/* The wordmark is the first thing to go when space is tight. */}
        <span className="hidden sm:inline">Atomberg MES</span>
      </span>

      {/* Always visible: hiding this below md left phone and small-tablet users
          with no way to move between the three screens at all. */}
      {/* No overflow-x-auto: outside macOS the scrollbar is not an overlay, so it
          ate height inside this fixed h-16 and showed a strip under the links.
          ponytail: three short labels fit 320px with room to spare — if a fourth
          nav item lands, drop the padding before reaching for scrolling again. */}
      <nav className="flex items-center h-16 min-w-0">
        {NAV.map(({ to, label, short }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `h-full flex items-center px-3 shrink-0 transition-colors whitespace-nowrap ${
                isActive
                  ? "text-primary border-b-2 border-primary font-bold mt-[2px]"
                  : "text-on-surface-variant hover:bg-surface-container-low"
              }`
            }
          >
            <span className="hidden sm:inline">{label}</span>
            <span className="sm:hidden">{short}</span>
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
