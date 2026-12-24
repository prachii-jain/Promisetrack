import { Suspense, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  AlarmClock, BarChart3, Bell, Briefcase, CalendarDays, ClipboardList, GitBranch, Hourglass, LayoutDashboard,
  LogOut, Menu, PlusCircle, Settings, User, UserCog, Users, X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Logo } from './ui';

export const NAV = {
  admin: [
    ['', 'Overview', LayoutDashboard], ['employees', 'Employees', Users], ['managers', 'Managers', UserCog],
    ['teams', 'Teams', Briefcase], ['commitments', 'All Commitments', ClipboardList], ['meetings', 'Meetings', CalendarDays],
    ['chain', 'Promise Chain', GitBranch], ['analytics', 'Analytics', BarChart3], ['notifications', 'Notifications', Bell],
    ['settings', 'Settings', Settings],
  ],
  manager: [
    ['', 'Overview', LayoutDashboard], ['team', 'My Team', Users], ['meetings', 'Meetings', CalendarDays],
    ['create', 'Create Commitment', PlusCircle], ['commitments', 'Team Commitments', ClipboardList], ['chain', 'Promise Chain', GitBranch],
    ['requests', 'Deadline Requests', Hourglass], ['analytics', 'Team Analytics', BarChart3], ['notifications', 'Notifications', Bell],
    ['profile', 'Profile', User],
  ],
  employee: [
    ['', 'Overview', LayoutDashboard], ['commitments', 'My Commitments', ClipboardList], ['deadlines', 'Upcoming Deadlines', AlarmClock],
    ['meetings', 'Meetings', CalendarDays], ['chain', 'Promise Chain', GitBranch], ['notifications', 'Notifications', Bell],
    ['profile', 'My Profile', User],
  ],
};

export default function DashboardLayout() {
  const { user, data, scope, logout } = useApp();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const unread = scope.notifications.filter((n) => !n.read).length;
  const requests = scope.extensions.filter((e) => e.status === 'Pending').length;

  return (
    <div className="min-h-screen lg:pl-64">
      {open && <div className="fixed inset-0 z-30 bg-navy-900/50 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy-900 p-4 transition-all lg:visible lg:translate-x-0 ${open ? '' : 'invisible -translate-x-full'}`}>
        <div className="mb-5 flex items-center justify-between">
          <Link to="/"><Logo light /></Link>
          <button type="button" aria-label="Close menu" className="text-white lg:hidden" onClick={() => setOpen(false)}><X /></button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto">
          {NAV[user.role].map(([path, label, Icon]) => (
            <NavLink key={label} to={`/${user.role}${path && `/${path}`}`} end onClick={() => setOpen(false)}
              className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-white text-navy-900' : 'text-slate-300 hover:bg-navy-800 hover:text-white'}`}>
              <Icon size={18} /> {label}
              {path === 'notifications' && unread > 0 && <span className="ml-auto rounded-full bg-red-500 px-2 text-xs text-white">{unread}</span>}
              {path === 'requests' && requests > 0 && <span className="ml-auto rounded-full bg-amber-500 px-2 text-xs text-white">{requests}</span>}
            </NavLink>
          ))}
        </nav>
        <button type="button" onClick={() => { navigate('/login'); logout(); }}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-300 hover:bg-navy-800">
          <LogOut size={18} /> Log out
        </button>
      </aside>

      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <button type="button" aria-label="Open menu" className="lg:hidden" onClick={() => setOpen(true)}><Menu /></button>
        <p className="truncate font-bold text-navy-900">{data.company}</p>
        <Link to={`/${user.role}/notifications`} aria-label={`Notifications, ${unread} unread`} className="relative ml-auto p-2">
          <Bell size={20} />
          {unread > 0 && <span className="absolute right-1 top-1 size-2.5 rounded-full bg-red-500" />}
        </Link>
        <Link to={`/${user.role}/${user.role === 'admin' ? 'settings' : 'profile'}`} className="text-right">
          <span className="block text-sm font-semibold leading-tight">{user.name}</span>
          <span className="block text-xs capitalize text-slate-500">{user.role}</span>
        </Link>
      </header>

      <main className="mx-auto max-w-7xl p-4 sm:p-6">
        <Suspense fallback={<div role="status" aria-label="Loading" className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-200" />)}</div>}>
          {/* keyed so filters reset when switching pages */}
          <div key={pathname}><Outlet /></div>
        </Suspense>
      </main>
    </div>
  );
}
