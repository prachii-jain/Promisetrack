import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Briefcase, CheckCircle2, ClipboardList, Clock, Hourglass, UserCog, Users } from 'lucide-react';
import { PerformanceChart, StatusChart, TrendChart } from '../../components/charts';
import CommitmentDetail from '../../components/CommitmentDetail';
import { Empty, PageHeader, StatCard, StatusBadge } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { fmtDate, stats, statusOf } from '../../utils/helpers';

export function DeadlineList({ title, items }) {
  const { nameOf } = useApp();
  const [open, setOpen] = useState(null);
  return (
    <div className="card">
      <h3 className="mb-3 font-bold text-navy-900">{title}</h3>
      {items.length === 0 && <Empty text="Nothing here." />}
      <ul className="divide-y divide-slate-100">
        {items.map((c) => (
          <li key={c.id}>
            <button type="button" onClick={() => setOpen(c.id)} className="flex w-full items-center justify-between gap-3 py-3 text-left hover:bg-slate-50">
              <span>
                <span className="block text-sm font-semibold">{c.title}</span>
                <span className="text-xs text-slate-500">{nameOf(c.ownerId)} · {fmtDate(c.due)}</span>
              </span>
              <StatusBadge status={statusOf(c)} />
            </button>
          </li>
        ))}
      </ul>
      {open && <CommitmentDetail id={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

/** One overview, tailored per role. */
export default function Overview() {
  const { data, user, scope, nameOf } = useApp();
  const role = user.role;
  const s = stats(scope.commitments);
  const active = scope.commitments.filter((c) => c.status !== 'Completed').sort((a, b) => a.due.localeCompare(b.due));
  const overdue = active.filter((c) => statusOf(c) === 'Overdue');
  const pendingRequests = scope.extensions.filter((e) => e.status === 'Pending').length;

  const cards = [
    role === 'admin' && ['Employees', data.users.filter((u) => u.role === 'employee').length, Users],
    role === 'admin' && ['Managers', data.users.filter((u) => u.role === 'manager').length, UserCog],
    role === 'manager' && ['Team members', scope.members.length, Users],
    role === 'manager' && ['Teams', scope.teams.length, Briefcase],
    ['Total commitments', s.total, ClipboardList],
    ['Completed', s.completed, CheckCircle2, 'bg-emerald-50 text-emerald-700'],
    ['Pending / active', s.open, Clock, 'bg-sky-50 text-sky-700'],
    ['Overdue', s.overdue, AlertTriangle, 'bg-red-50 text-red-700'],
    role === 'manager' && ['Extension requests', pendingRequests, Hourglass, 'bg-amber-50 text-amber-700'],
    role === 'employee' && ['On-time rate', `${s.onTime}%`, Hourglass, 'bg-amber-50 text-amber-700'],
  ].filter(Boolean);

  const groups = role === 'admin'
    ? scope.teams.map((t) => ({ name: t.name, items: scope.commitments.filter((c) => c.teamId === t.id) }))
    : scope.members.map((m) => ({ name: m.name.split(' ')[0], items: scope.commitments.filter((c) => c.ownerId === m.id) }));

  return (
    <>
      <PageHeader title={`Welcome, ${user.name.split(' ')[0]}`} subtitle={`${data.company} · ${s.rate}% of commitments completed`}>
        {role !== 'employee' && <Link className="text-sm font-semibold text-navy-600 hover:underline" to={`/${role}/commitments`}>View all commitments →</Link>}
      </PageHeader>
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-3">
        {cards.map(([label, value, icon, tone]) => <StatCard key={label} label={label} value={value} icon={icon} tone={tone} />)}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <StatusChart commitments={scope.commitments} />
        {role === 'employee'
          ? <TrendChart commitments={scope.commitments} />
          : <PerformanceChart title={role === 'admin' ? 'Team performance' : 'Employee progress'} groups={groups} />}
        <DeadlineList title="Upcoming deadlines" items={active.filter((c) => statusOf(c) !== 'Overdue').slice(0, 5)} />
        <DeadlineList title={`Overdue${overdue.length ? ` · ${[...new Set(overdue.map((c) => nameOf(c.ownerId)))].length} owner(s)` : ''}`} items={overdue} />
      </div>
    </>
  );
}
