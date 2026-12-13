import { NavLink, Outlet } from 'react-router-dom';
import {
  BookMarked,
  BookOpen,
  Camera,
  Library,
  Search,
  Settings,
} from 'lucide-react';

interface NavItem {
  to: string;
  label: string;
  icon: typeof Library;
  end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Library', icon: Library, end: true },
  { to: '/dictionary', label: 'Dictionary', icon: Search },
  { to: '/scan', label: 'Scan', icon: Camera },
  { to: '/words', label: 'Words', icon: BookMarked },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Layout() {
  return (
    <div className="min-h-screen bg-paper text-ink md:flex">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Primary navigation"
        className="hidden md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col md:border-r md:border-border md:bg-surface/80 md:px-4 md:py-6"
      >
        <div className="mb-8 flex items-center gap-2.5 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white shadow-xs">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <span className="block font-serif text-lg font-bold tracking-tight text-ink">
              Readwise-lite
            </span>
            <span className="block text-[11px] text-ink-muted">
              Reading journal
            </span>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-accent ${
                  isActive
                    ? 'bg-accent-soft text-accent'
                    : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <p className="px-2 text-xs text-ink-muted">
          Offline-first &bull; Stored on device
        </p>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-4 pb-24 md:px-8 md:py-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur-md md:hidden"
      >
        <div className="mx-auto flex max-w-lg items-center justify-around px-1 py-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex min-h-[48px] min-w-[56px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] font-medium transition focus-visible:outline-2 focus-visible:outline-accent ${
                  isActive
                    ? 'text-accent'
                    : 'text-ink-muted hover:text-ink'
                }`
              }
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
