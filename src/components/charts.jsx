import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { isoDate, stats, STATUS_COLORS, STATUSES } from '../utils/helpers';
import { Empty } from './ui';

const Frame = ({ title, empty, children }) => (
  <div className="card min-w-0">
    <h3 className="mb-3 font-bold text-navy-900">{title}</h3>
    {empty ? <Empty text="No data yet." /> : <ResponsiveContainer width="100%" height={260}>{children}</ResponsiveContainer>}
  </div>
);

export function StatusChart({ commitments }) {
  const { by } = stats(commitments);
  const data = STATUSES.map((name) => ({ name, value: by[name] })).filter((d) => d.value);
  return (
    <Frame title="Status breakdown" empty={!data.length}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
          {data.map((d) => <Cell key={d.name} fill={STATUS_COLORS[d.name]} />)}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </Frame>
  );
}

/** Stacked bars of completed / open / overdue for each group (team or person). */
export function PerformanceChart({ title, groups }) {
  const data = groups.map(({ name, items }) => {
    const s = stats(items);
    return { name, Completed: s.completed, Open: s.open, Overdue: s.overdue };
  });
  return (
    <Frame title={title} empty={!data.length}>
      <BarChart data={data} margin={{ left: -25 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="name" fontSize={11} interval={0} angle={data.length > 4 ? -40 : 0} textAnchor={data.length > 4 ? 'end' : 'middle'} height={data.length > 4 ? 52 : 30} />
        <YAxis allowDecimals={false} fontSize={12} />
        <Tooltip />
        <Legend />
        <Bar dataKey="Completed" stackId="a" fill={STATUS_COLORS.Completed} />
        <Bar dataKey="Open" stackId="a" fill={STATUS_COLORS['In Progress']} />
        <Bar dataKey="Overdue" stackId="a" fill={STATUS_COLORS.Overdue} />
      </BarChart>
    </Frame>
  );
}

export function TrendChart({ commitments }) {
  const data = [3, 2, 1, 0].map((w) => {
    const from = isoDate(-7 * w - 6);
    const to = isoDate(-7 * w);
    const within = (d) => d && d >= from && d <= to;
    return {
      week: w ? `${w}w ago` : 'This week',
      Created: commitments.filter((c) => within(c.createdAt)).length,
      Completed: commitments.filter((c) => within(c.completedAt)).length,
    };
  });
  return (
    <Frame title="Created vs completed (4 weeks)" empty={!commitments.length}>
      <LineChart data={data} margin={{ left: -25, right: 10 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="week" fontSize={12} />
        <YAxis allowDecimals={false} fontSize={12} />
        <Tooltip />
        <Legend />
        <Line dataKey="Created" stroke="#2f5aa8" strokeWidth={2.5} />
        <Line dataKey="Completed" stroke="#059669" strokeWidth={2.5} />
      </LineChart>
    </Frame>
  );
}
