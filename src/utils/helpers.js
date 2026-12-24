/** Local-time ISO date (YYYY-MM-DD), offset from today by `days`. */
export function isoDate(days = 0) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export const fmtDate = (iso) =>
  iso ? new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

export const daysUntil = (iso) => Math.round((new Date(`${iso}T00:00:00`) - new Date(`${isoDate()}T00:00:00`)) / 86400000);

export const uid = (prefix) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const STATUSES = ['Pending', 'In Progress', 'Completed', 'Overdue', 'Renegotiated'];
export const PRIORITIES = ['Low', 'Medium', 'High'];

export const STATUS_COLORS = {
  Pending: '#94a3b8',
  'In Progress': '#2f5aa8',
  Completed: '#059669',
  Overdue: '#dc2626',
  Renegotiated: '#d97706',
};

/** "Overdue" is derived from the deadline, so it can never go stale. */
export const statusOf = (c) => (c.status !== 'Completed' && c.due < isoDate() ? 'Overdue' : c.status);

export function stats(list) {
  const by = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  list.forEach((c) => by[statusOf(c)]++);
  const done = list.filter((c) => c.status === 'Completed');
  const onTime = done.filter((c) => c.completedAt <= c.due).length;
  return {
    total: list.length,
    completed: by.Completed,
    overdue: by.Overdue,
    open: list.length - by.Completed - by.Overdue,
    by,
    rate: list.length ? Math.round((by.Completed / list.length) * 100) : 0,
    onTime: done.length ? Math.round((onTime / done.length) * 100) : 0,
  };
}

/** Why a commitment is at risk: any unfinished upstream item that is late or due after it. */
export function blockers(c, all) {
  if (c.status === 'Completed') return [];
  const byId = new Map(all.map((x) => [x.id, x]));
  const seen = new Set();
  const found = [];
  const walk = (node) => {
    node.dependsOn.forEach((id) => {
      const up = byId.get(id);
      if (!up || seen.has(id)) return;
      seen.add(id);
      if (up.status !== 'Completed' && (statusOf(up) === 'Overdue' || up.due > c.due)) found.push(up);
      walk(up);
    });
  };
  walk(c);
  return found;
}

/** Ids of everything that depends (directly or indirectly) on `id`. */
export function downstream(id, all) {
  const out = new Set();
  const walk = (pid) =>
    all.forEach((c) => {
      if (c.dependsOn.includes(pid) && !out.has(c.id)) {
        out.add(c.id);
        walk(c.id);
      }
    });
  walk(id);
  return out;
}

export function upstream(id, all) {
  const byId = new Map(all.map((x) => [x.id, x]));
  const out = new Set();
  const walk = (cid) =>
    byId.get(cid)?.dependsOn.forEach((d) => {
      if (!out.has(d)) {
        out.add(d);
        walk(d);
      }
    });
  walk(id);
  return out;
}

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
