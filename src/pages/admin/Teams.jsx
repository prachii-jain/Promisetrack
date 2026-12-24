import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Button, Confirm, Empty, Field, FormActions, IconButton, Modal, PageHeader, Progress, SearchBar, useForm } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { stats } from '../../utils/helpers';

function TeamForm({ team, onClose }) {
  const { data, saveTeam } = useApp();
  const toast = useToast();
  const managers = data.users.filter((u) => u.role === 'manager');
  const { errors, bind, submit } = useForm(team ?? { name: '', managerId: '', description: '' }, (v) => {
    const e = {};
    if (v.name.trim().length < 2) e.name = 'Enter a team name.';
    else if (data.teams.some((t) => t.id !== team?.id && t.name.toLowerCase() === v.name.trim().toLowerCase())) e.name = 'A team with this name exists.';
    if (!v.managerId) e.managerId = 'Choose a manager.';
    return e;
  });
  return (
    <form noValidate className="space-y-3" onSubmit={submit((v) => {
      saveTeam({ ...v, name: v.name.trim() });
      toast(team ? 'Team updated' : 'Team created');
      onClose();
    })}>
      <Field label="Team name" error={errors.name}><input {...bind('name')} /></Field>
      <Field label="Manager" error={errors.managerId}>
        <select {...bind('managerId')}>
          <option value="">{managers.length ? 'Select…' : 'Add a manager first'}</option>
          {managers.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
      </Field>
      <Field label="Description"><textarea rows={2} {...bind('description')} /></Field>
      <FormActions onClose={onClose} />
    </form>
  );
}

export default function Teams() {
  const { data, nameOf, deleteTeam } = useApp();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [modal, setModal] = useState(null);
  const rows = data.teams.filter((t) => `${t.name} ${nameOf(t.managerId)}`.toLowerCase().includes(q.toLowerCase()));

  const remove = (t) => {
    if (data.users.some((u) => u.teamId === t.id) || data.commitments.some((c) => c.teamId === t.id))
      return toast('Move this team\'s members and commitments before deleting it', 'error');
    setModal({ type: 'delete', t });
  };

  return (
    <>
      <PageHeader title="Teams" subtitle={`${data.teams.length} teams`}>
        <Button onClick={() => setModal({ type: 'form' })}><Plus size={16} /> Create team</Button>
      </PageHeader>
      <div className="mb-4 flex"><SearchBar value={q} onChange={setQ} placeholder="Search team or manager" /></div>
      {!rows.length && <Empty text="No teams found." />}
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((t) => {
          const s = stats(data.commitments.filter((c) => c.teamId === t.id));
          const members = data.users.filter((u) => u.teamId === t.id);
          return (
            <article key={t.id} className="card space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">{t.name}</h3>
                <span>
                  <IconButton label={`Edit ${t.name}`} icon={Pencil} onClick={() => setModal({ type: 'form', t })} />
                  <IconButton label={`Delete ${t.name}`} icon={Trash2} onClick={() => remove(t)} />
                </span>
              </div>
              <p className="text-sm text-slate-500">{t.description}</p>
              <p className="text-sm">Manager: <b>{nameOf(t.managerId)}</b></p>
              <p className="text-xs text-slate-500">{members.map((m) => m.name).join(', ') || 'No members yet'}</p>
              <p className="text-xs text-slate-500">{s.total} commitments · {s.overdue} overdue</p>
              <Progress value={s.rate} />
            </article>
          );
        })}
      </div>
      {modal?.type === 'form' && (
        <Modal title={modal.t ? 'Edit team' : 'Create team'} onClose={() => setModal(null)}>
          <TeamForm team={modal.t} onClose={() => setModal(null)} />
        </Modal>
      )}
      {modal?.type === 'delete' && (
        <Confirm title={`Delete ${modal.t.name}?`} message="The team and its meetings will be removed." onClose={() => setModal(null)}
          onConfirm={() => { deleteTeam(modal.t.id); toast('Team deleted'); }} />
      )}
    </>
  );
}
