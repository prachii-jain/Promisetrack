import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, Eye, Pencil, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { blockers, fmtDate, PRIORITIES, statusOf, STATUSES } from '../utils/helpers';
import CommitmentDetail from './CommitmentDetail';
import CommitmentForm from './CommitmentForm';
import { Confirm, Empty, IconButton, Modal, Progress, SearchBar, Select, StatusBadge } from './ui';

export default function CommitmentList({ items, canManage }) {
  const { data, scope, nameOf, teamName, deleteCommitment } = useApp();
  const toast = useToast();
  const [params] = useSearchParams();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState(params.get('status') ?? '');
  const [priority, setPriority] = useState('');
  const [team, setTeam] = useState('');
  const [modal, setModal] = useState(null);

  const rows = items
    .filter((c) => `${c.title} ${nameOf(c.ownerId)}`.toLowerCase().includes(q.toLowerCase()))
    .filter((c) => (!status || statusOf(c) === status) && (!priority || c.priority === priority) && (!team || c.teamId === team))
    .sort((a, b) => (a.status === 'Completed') - (b.status === 'Completed') || a.due.localeCompare(b.due));

  const close = () => setModal(null);

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        <SearchBar value={q} onChange={setQ} placeholder="Search title or owner" />
        <Select label="Status" value={status} onChange={setStatus} options={STATUSES} all="All statuses" />
        <Select label="Priority" value={priority} onChange={setPriority} options={PRIORITIES} all="All priorities" />
        {scope.teams.length > 1 && (
          <Select label="Team" value={team} onChange={setTeam} all="All teams" options={scope.teams.map((t) => ({ value: t.id, label: t.name }))} />
        )}
      </div>

      {rows.length === 0 ? <Empty text="No commitments match." /> : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((c) => (
            <article key={c.id} className="card flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <StatusBadge status={statusOf(c)} />
                <span className="text-xs text-slate-500">{c.priority} priority</span>
              </div>
              <h3 className="font-bold text-navy-900">{c.title}</h3>
              <p className="text-xs text-slate-500">{nameOf(c.ownerId)} · {teamName(c.teamId)} · Due {fmtDate(c.due)}</p>
              {blockers(c, data.commitments).length > 0 && (
                <p className="flex items-center gap-1 text-xs font-semibold text-amber-700"><AlertTriangle size={14} /> At risk from a delayed dependency</p>
              )}
              <div className="mt-auto"><Progress value={c.progress} /></div>
              <div className="flex justify-end border-t border-slate-100 pt-2">
                <IconButton label={`View ${c.title}`} icon={Eye} onClick={() => setModal({ type: 'view', c })} />
                {canManage && <IconButton label={`Edit ${c.title}`} icon={Pencil} onClick={() => setModal({ type: 'edit', c })} />}
                {canManage && <IconButton label={`Delete ${c.title}`} icon={Trash2} onClick={() => setModal({ type: 'delete', c })} />}
              </div>
            </article>
          ))}
        </div>
      )}

      {modal?.type === 'view' && <CommitmentDetail id={modal.c.id} onClose={close} />}
      {modal?.type === 'edit' && (
        <Modal title="Edit commitment" onClose={close}><CommitmentForm commitment={modal.c} onClose={close} /></Modal>
      )}
      {modal?.type === 'delete' && (
        <Confirm title="Delete commitment?" message={`"${modal.c.title}" will be permanently removed.`} onClose={close}
          onConfirm={() => { deleteCommitment(modal.c.id); toast('Commitment deleted'); }} />
      )}
    </>
  );
}
