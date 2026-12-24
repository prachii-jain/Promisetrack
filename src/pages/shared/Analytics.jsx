import { useState } from 'react';
import { PerformanceChart, StatusChart, TrendChart } from '../../components/charts';
import { PageHeader, Select, StatCard } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { stats } from '../../utils/helpers';
import { AlertTriangle, ClipboardList, Target, Timer } from 'lucide-react';

export default function Analytics() {
  const { data, user, scope } = useApp();
  const [team, setTeam] = useState('');
  const items = scope.commitments.filter((c) => !team || c.teamId === team);
  const s = stats(items);
  const teams = scope.teams.filter((t) => !team || t.id === team);
  const teamIds = new Set(teams.map((t) => t.id));
  const people = data.users
    .filter((u) => (u.role === 'employee' && teamIds.has(u.teamId)) || items.some((c) => c.ownerId === u.id))
    .map((u) => ({ id: u.id, name: u.name, items: items.filter((c) => c.ownerId === u.id) }));

  return (
    <>
      <PageHeader title={user.role === 'admin' ? 'Company Analytics' : 'Team Analytics'} subtitle="Accountability at a glance">
        <Select label="Team" value={team} onChange={setTeam} all="All teams" options={scope.teams.map((t) => ({ value: t.id, label: t.name }))} />
      </PageHeader>
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Commitments" value={s.total} icon={ClipboardList} />
        <StatCard label="Completion rate" value={`${s.rate}%`} icon={Target} />
        <StatCard label="On-time rate" value={`${s.onTime}%`} icon={Timer} />
        <StatCard label="Overdue" value={s.overdue} icon={AlertTriangle} tone="bg-red-50 text-red-700" />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <StatusChart commitments={items} />
        <TrendChart commitments={items} />
        <PerformanceChart title="Team performance" groups={teams.map((t) => ({ name: t.name, items: items.filter((c) => c.teamId === t.id) }))} />
        <PerformanceChart title="Individual performance" groups={people.map((p) => ({ name: p.name.split(' ')[0], items: p.items }))} />
      </div>
      <div className="card mt-4 overflow-x-auto">
        <h3 className="mb-3 font-bold">Accountability table</h3>
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead className="text-xs text-slate-500">
            <tr>{['Person', 'Assigned', 'Completed', 'Overdue', 'On-time'].map((h) => <th key={h} className="py-2">{h}</th>)}</tr>
          </thead>
          <tbody>
            {people.map((p) => {
              const x = stats(p.items);
              return (
                <tr key={p.id} className="border-t border-slate-100">
                  <td className="py-2 font-semibold">{p.name}</td><td>{x.total}</td><td>{x.completed}</td><td>{x.overdue}</td>
                  <td>{x.completed ? `${x.onTime}%` : '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
