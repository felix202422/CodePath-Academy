import { Menu, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { NavLink } from 'react-router';
import type { SessionUser } from '../../features/auth/authApi';
import { useLogout, useSession } from '../../features/auth/useSession';
import { cn } from '../../lib/cn';
import { Alert } from '../ui/Alert';
import { Button } from '../ui/Button';
import { ThemeToggle } from './ThemeToggle';
import { Outlet } from 'react-router';

export interface NavItem {
  to: string;
  label: string;
  /** Exact-match for index routes so /student doesn't highlight on /student/… */
  end?: boolean;
  /** Decorative sidebar icon (aria-hidden); labels carry the accessible name. */
  icon?: LucideIcon;
}

export interface AppSidebarShellProps {
  items: NavItem[];
  /** Role marker rendered in the sidebar footer (admin only). */
  badge?: ReactNode;
}

const sideLinkClasses = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-3 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-accent-50 text-accent-700'
      : 'text-ink-muted hover:bg-slate-50 hover:text-ink',
  );

function BrandLink() {
  return (
    <NavLink
      to="/"
      end
      className="flex items-center gap-2"
      aria-label="CP CodePath Academy home"
    >
      <span
        aria-hidden="true"
        className="flex size-8 shrink-0 items-center justify-center rounded-md bg-navy-900 text-sm font-bold text-white"
      >
        CP
      </span>
      <span className="hidden whitespace-nowrap text-base font-semibold text-navy-950 sm:inline">
        CodePath Academy
      </span>
    </NavLink>
  );
}

/** Signed-in identity chip: avatar initial plus real name and role from the session. */
function UserChip({ user }: { user: SessionUser }) {
  const roleLabel = user.role === 'ADMIN' ? 'Administrator' : 'Student';
  const initial = user.fullName.trim().charAt(0).toUpperCase();

  return (
    <div className="flex items-center gap-2.5 border-l border-slate-200 py-1 pl-3">
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-100 text-sm font-bold text-accent-700"
      >
        {initial || '?'}
      </span>
      <span className="hidden flex-col md:flex">
        <span className="max-w-[10rem] truncate text-sm leading-tight font-semibold text-navy-950">
          {user.fullName}
        </span>
        <span className="text-xs text-ink-muted">{roleLabel}</span>
      </span>
    </div>
  );
}

/**
 * Signed-in application shell (student and admin): the top bar's navigation
 * lives in a persistent left sidebar on wide screens — logo, vertical nav with
 * icons, and a role badge footer — while the top bar keeps the theme toggle,
 * the signed-in user chip, and sign-out. Small screens keep the Phase 10
 * disclosure: a hamburger opens the `Primary mobile` panel carrying the same
 * links and actions. Server-side authorization is unchanged; this is layout.
 */
export function AppSidebarShell({ items, badge }: AppSidebarShellProps) {
  const logout = useLogout();
  const session = useSession();
  const [panelOpen, setPanelOpen] = useState(false);
  const panelId = 'site-nav-panel';

  const panelLinks = (
    <ul className="flex flex-col gap-1">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              className={sideLinkClasses}
              onClick={() => setPanelOpen(false)}
            >
              {Icon && <Icon className="size-4 shrink-0" aria-hidden="true" />}
              {item.label}
            </NavLink>
          </li>
        );
      })}
    </ul>
  );

  const signOut = (
    <Button
      variant="outline"
      size="sm"
      loading={logout.isPending}
      onClick={() => logout.mutate()}
    >
      Sign out
    </Button>
  );

  return (
    <div className="flex min-h-screen bg-canvas">
      <aside
        aria-label="Sidebar"
        className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-surface lg:flex"
      >
        <div className="flex h-16 items-center border-b border-slate-200 px-4">
          <BrandLink />
        </div>
        <nav aria-label="Primary" className="flex-1 overflow-y-auto px-3 py-4">
          {panelLinks}
        </nav>
        {badge && (
          <div className="border-t border-slate-200 px-4 py-4">{badge}</div>
        )}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-surface/95 backdrop-blur">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <button
              type="button"
              className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition-all duration-200 hover:scale-105 hover:bg-accent-50 hover:text-accent-700 active:scale-95 motion-reduce:transform-none motion-reduce:transition-none lg:hidden"
              aria-expanded={panelOpen}
              aria-controls={panelId}
              aria-label={panelOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setPanelOpen((value) => !value)}
            >
              {panelOpen ? (
                <X className="size-5" aria-hidden="true" />
              ) : (
                <Menu className="size-5" aria-hidden="true" />
              )}
            </button>
            <div className="lg:hidden">
              <BrandLink />
            </div>

            <div className="ml-auto flex items-center gap-2 sm:gap-3">
              <ThemeToggle />
              {session.data && <UserChip user={session.data} />}
              {signOut}
            </div>
          </div>

          {panelOpen && (
            <nav
              id={panelId}
              aria-label="Primary mobile"
              className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-slate-200 px-4 py-3 lg:hidden"
            >
              {panelLinks}
              <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-3">
                {badge}
                {signOut}
              </div>
            </nav>
          )}
        </header>

        {logout.error && (
          <div className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6">
            <Alert tone="danger">{logout.error.message}</Alert>
          </div>
        )}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
