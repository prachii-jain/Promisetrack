import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CommitmentForm from '../../components/CommitmentForm';
import CommitmentList from '../../components/CommitmentList';
import { Button, Empty, Modal, PageHeader, Progress, SearchBar, Select, StatusBadge } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { fmtDate, stats } from '../../utils/helpers';

export function MyTeam() {
  const { scope, teamName } = useApp();
  const [q, setQ] = useState('');
  const [person, setPerson] = useState(null);
  const rows = scope.members.filter((m) => `${m.name} ${m.title}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHeader title="My Team" subtitle={`${scope.members.length} members across ${scope.teams.length} team(s)`} />
      <div className="mb-4 flex"><SearchBar value={q} onChange={setQ} placeholder="Search members" /></div>
      {!rows.length && <Empty text="No team members found." />}
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((m) => {
          const items = scope.commitments.filter((c) => c.ownerId === m.id);
          const s = stats(items);
          const avg = items.length ? Math.round(items.reduce((a, c) => a + c.progress, 0) / items.length) : 0;
          return (
            <article key={m.id} className="card space-y-2">
              <h3 className="font-bold">{m.name}</h3>
              <p className="text-xs text-slate-500">{m.title} · {teamName(m.teamId)}</p>
              <p className="text-xs">{s.total} commitments · {s.completed} done · <span className={s.overdue ? 'font-bold text-red-600' : ''}>{s.overdue} overdue</span></p>
              <p className="text-xs text-slate-500">Average progress</p>
              <Progress value={avg} />
              <Button variant="secondary" onClick={() => setPerson(m)}>View commitments</Button>
            </article>
          );
        })}
      </div>
      {person && (
        <Modal title={`${person.name}'s commitments`} onClose={() => setPerson(null)}>
          <CommitmentList items={scope.commitments.filter((c) => c.ownerId === person.id)} />
        </Modal>
      )}
    </>
  );
}

export function CreateCommitment() {
  const navigate = useNavigate();
  return (
    <>
      <PageHeader title="Create Commitment" subtitle="Assign a promise with a clear owner and deadline" />
      <div className="card max-w-2xl">
        <CommitmentForm onClose={(saved) => navigate(saved ? '/manager/commitments' : '/manager')} />
      </div>
    </>
  );
}

export function DeadlineRequests() {
  const { data, scope, nameOf, decideExtension } = useApp();
  const toast = useToast();
  const [status, setStatus] = useState('Pending');
  const rows = scope.extensions.filter((e) => !status || e.status === status);

  const decide = (id, approve) => {
    decideExtension(id, approve);
    toast(`Extension ${approve ? 'approved' : 'rejected'}`);
  };

  return (
    <>
      <PageHeader title="Deadline Requests" subtitle="Approve or reject extension requests">
        <Select label="Status" value={status} onChange={setStatus} options={['Pending', 'Approved', 'Rejected']} all="All requests" />
      </PageHeader>
      {!rows.length && <Empty text="No requests to show." />}
      <div className="space-y-3">
        {rows.map((e) => {
          const c = data.commitments.find((x) => x.id === e.commitmentId);
          return (
            <article key={e.id} className="card flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-bold">{c.title}</h3>
                <p className="text-sm text-slate-600">{nameOf(e.employeeId)}: “{e.reason}”</p>
                <p className="text-xs text-slate-500">
                  {e.status === 'Pending' ? `Current deadline ${fmtDate(c.due)} → ` : 'Requested '}{fmtDate(e.newDue)}
                </p>
              </div>
              {e.status === 'Pending' ? (
                <div className="flex gap-2">
                  <Button variant="success" onClick={() => decide(e.id, true)}>Approve</Button>
                  <Button variant="danger" onClick={() => decide(e.id, false)}>Reject</Button>
                </div>
              ) : <StatusBadge status={e.status} />}
            </article>
          );
        })}
      </div>
    </>
  );
}
