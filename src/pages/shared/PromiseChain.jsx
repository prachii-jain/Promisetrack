import { useState } from 'react';
import { AlertTriangle, Eye } from 'lucide-react';
import CommitmentDetail from '../../components/CommitmentDetail';
import { Button, Empty, PageHeader, Select, StatusBadge } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { blockers, downstream, fmtDate, statusOf, STATUS_COLORS, upstream } from '../../utils/helpers';

const W = 250, H = 132, GAP_X = 70, GAP_Y = 20;

/** Group linked commitments, then place each node in a column by dependency depth. */
function buildChains(all) {
  const byId = new Map(all.map((c) => [c.id, c]));
  const root = new Map(all.map((c) => [c.id, c.id]));
  const find = (x) => (root.get(x) === x ? x : find(root.get(x)));
  all.forEach((c) => c.dependsOn.forEach((d) => byId.has(d) && root.set(find(c.id), find(d))));

  const groups = new Map();
  all.forEach((c) => {
    const key = find(c.id);
    groups.set(key, [...(groups.get(key) ?? []), c]);
  });
  return [...groups.values()].filter((g) => g.length > 1);
}

function layout(chains) {
  const byId = new Map(chains.flat().map((c) => [c.id, c]));
  const depths = new Map();
  const depth = (c) => {
    if (!depths.has(c.id))
      depths.set(c.id, Math.max(-1, ...c.dependsOn.filter((d) => byId.has(d)).map((d) => depth(byId.get(d)))) + 1);
    return depths.get(c.id);
  };
  const pos = new Map();
  let top = 0;
  chains.forEach((chain) => {
    const rows = [];
    chain.forEach((c) => {
      const col = depth(c);
      rows[col] = (rows[col] ?? 0) + 1;
      pos.set(c.id, { x: col * (W + GAP_X), y: top + (rows[col] - 1) * (H + GAP_Y) });
    });
    top += Math.max(...rows.filter(Boolean)) * (H + GAP_Y) + 24;
  });
  const width = Math.max(0, ...[...pos.values()].map((p) => p.x + W));
  return { pos, width, height: top };
}

export default function PromiseChain() {
  const { data, user, scope, nameOf } = useApp();
  const [selected, setSelected] = useState(null);
  const [open, setOpen] = useState(null);
  const [chainId, setChainId] = useState('');

  // Show every chain that touches something this role can see, so upstream delays are visible.
  const mine = new Set(scope.commitments.map((c) => c.id));
  const chains = buildChains(data.commitments).filter((g) => user.role === 'admin' || g.some((c) => mine.has(c.id)));
  const chainLabel = (g) => `${(g.find((c) => !c.dependsOn.length) ?? g[0]).title} (${g.length})`;
  const shown = chains.filter((g) => !chainId || g.some((c) => c.id === chainId));
  const nodes = shown.flat();
  const { pos, width, height } = layout(shown);
  const related = selected && nodes.some((c) => c.id === selected)
    ? new Set([selected, ...upstream(selected, data.commitments), ...downstream(selected, data.commitments)])
    : null;
  const atRisk = nodes.filter((c) => blockers(c, data.commitments).length);

  return (
    <>
      <PageHeader title="Promise Chain" subtitle="Arrows point from a promise to the work that depends on it">
        <Select label="Chain" value={chainId} onChange={(v) => { setChainId(v); setSelected(null); }} all="All chains"
          options={chains.map((g) => ({ value: g[0].id, label: chainLabel(g) }))} />
        {selected && <Button variant="secondary" onClick={() => setSelected(null)}>Clear highlight</Button>}
      </PageHeader>

      {atRisk.length > 0 && (
        <p className="mb-4 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <AlertTriangle size={18} /> {atRisk.length} dependent commitment(s) are at risk because earlier work is delayed.
        </p>
      )}

      {!nodes.length ? <Empty text="No linked commitments yet. Add a dependency when creating a commitment." /> : (
        <div className="card overflow-auto">
          <p className="mb-3 text-xs text-slate-500">Select a node to trace its chain. Dashed amber outline = at risk. Scroll sideways on small screens.</p>
          <div className="relative" style={{ width, height }}>
            <svg width={width} height={height} className="absolute inset-0" aria-hidden="true">
              <defs>
                {['#94a3b8', '#dc2626'].map((color, i) => (
                  <marker key={color} id={`arrow${i}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                    <path d="M0 0L10 5L0 10z" fill={color} />
                  </marker>
                ))}
              </defs>
              {nodes.flatMap((c) => c.dependsOn.filter((d) => pos.has(d)).map((d) => {
                const a = pos.get(d), b = pos.get(c.id);
                const up = data.commitments.find((x) => x.id === d);
                const late = c.status !== 'Completed' && up.status !== 'Completed' &&
                  (statusOf(up) === 'Overdue' || blockers(up, data.commitments).length > 0 || up.due > c.due);
                const x1 = a.x + W, y1 = a.y + H / 2, x2 = b.x, y2 = b.y + H / 2;
                return (
                  <path key={`${d}-${c.id}`} fill="none" strokeWidth="2"
                    d={`M${x1} ${y1}C${x1 + 40} ${y1},${x2 - 40} ${y2},${x2} ${y2}`}
                    stroke={late ? '#dc2626' : '#94a3b8'} strokeDasharray={late ? '6 4' : undefined}
                    markerEnd={`url(#arrow${late ? 1 : 0})`}
                    opacity={related && !(related.has(d) && related.has(c.id)) ? 0.15 : 1} />
                );
              }))}
            </svg>
            {nodes.map((c) => {
              const p = pos.get(c.id);
              const risk = blockers(c, data.commitments).length > 0;
              const status = statusOf(c);
              return (
                <div key={c.id} style={{ left: p.x, top: p.y, width: W, height: H, borderTopColor: STATUS_COLORS[status] }}
                  className={`absolute rounded-xl border border-t-4 bg-white shadow-sm transition
                    ${risk ? 'outline-2 outline-dashed outline-amber-500 !bg-amber-50' : 'border-slate-200'}
                    ${selected === c.id ? 'ring-4 ring-navy-100' : ''}
                    ${related && !related.has(c.id) ? 'opacity-25' : ''}`}>
                  <button type="button" onClick={() => setSelected(c.id)} aria-pressed={selected === c.id} className="h-full w-full p-3 text-left">
                    <span className="line-clamp-2 pr-6 text-sm font-bold text-navy-900">{c.title}</span>
                    <span className="mt-1 block text-xs text-slate-500">{nameOf(c.ownerId)} · {fmtDate(c.due)}</span>
                    <span className="mt-2 flex items-center justify-between">
                      <StatusBadge status={status} />
                      {risk && <span className="text-xs font-bold text-amber-700">At risk</span>}
                    </span>
                  </button>
                  <button type="button" aria-label={`Details: ${c.title}`} onClick={() => setOpen(c.id)} className="absolute right-2 top-2 text-slate-400 hover:text-navy-700">
                    <Eye size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {open && <CommitmentDetail id={open} onClose={() => setOpen(null)} />}
    </>
  );
}
