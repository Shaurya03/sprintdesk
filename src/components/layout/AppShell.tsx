import type { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { NotificationBell } from './NotificationBell';
import { useNotificationPolling } from '../../hooks/useNotificationPolling';

const navLinkBase = 'rounded-md px-3 py-2 text-sm font-medium transition-colors';
const navLinkActive = 'bg-indigo-100 text-indigo-700';
const navLinkInactive = 'text-slate-600 hover:bg-slate-100';

export function AppShell({ children }: { children: ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  useNotificationPolling();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-6">
            <span className="text-lg font-bold text-indigo-600">SprintDesk</span>
            <nav className="flex gap-1" aria-label="Main navigation">
              <NavLink
                to="/dashboard"
                className={({ isActive }) => `${navLinkBase} ${isActive ? navLinkActive : navLinkInactive}`}
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/board"
                className={({ isActive }) => `${navLinkBase} ${isActive ? navLinkActive : navLinkInactive}`}
              >
                Board
              </NavLink>
              <NavLink
                to="/analytics"
                className={({ isActive }) => `${navLinkBase} ${isActive ? navLinkActive : navLinkInactive}`}
              >
                Analytics
              </NavLink>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell />
            {user && (
              <div className="flex items-center gap-2">
                <img src={user.image} alt="" className="h-8 w-8 rounded-full" />
                <span className="text-sm text-slate-700">{user.firstName}</span>
              </div>
            )}
            <button
              onClick={handleLogout}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
}