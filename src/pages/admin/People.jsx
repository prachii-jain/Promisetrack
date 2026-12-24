import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Button, Confirm, Empty, Field, FormActions, IconButton, Modal, PageHeader, SearchBar, Select, useForm } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { isEmail, stats } from '../../utils/helpers';

function PersonForm({ role, person, onClose }) {
  const { data, saveUser, emailTaken } = useApp();
  const toast = useToast();
  const { errors, bind, submit } = useForm(
    person ? { ...person, password: '' } : { name: '', email: '', title: '', teamId: '', password: '' },
    (v) => {
      const e = {};
      if (v.name.trim().length < 2) e.name = 'Enter a full name.';
      if (!isEmail(v.email)) e.email = 'Enter a valid email.';
      else if (emailTaken(v.email, person?.id)) e.email = 'This email is already in use.';
      if (!v.title.trim()) e.title = 'Enter a job title.';
      if (role === 'employee' && !v.teamId) e.teamId = 'Choose a team.';
      if (!person && v.password.length < 6) e.password = 'Use at least 6 characters.';
      else if (v.password && v.password.length < 6) e.password = 'Use at least 6 characters.';
      return e;
    });

  const save = (v) => {
    saveUser({ ...v, role, name: v.name.trim(), email: v.email.trim(), teamId: role === 'employee' ? v.teamId : null });
    toast(`${person ? 'Updated' : 'Added'} ${v.name.trim()}`);
    onClose();
  };

  return (
    <form onSubmit={submit(save)} noValidate className="space-y-3">
      <Field label="Full name" error={errors.name}><input {...bind('name')} /></Field>
      <Field label="Work email" error={errors.email}><input type="email" {...bind('email')} /></Field>
      <Field label="Job title" error={errors.title}><input {...bind('title')} /></Field>
      {role === 'employee' && (
        <Field label="Team" error={errors.teamId}>
          <select {...bind('teamId')}>
            <option value="">{data.teams.length ? 'Select…' : 'Create a team first'}</option>
            {data.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </Field>
      )}
      <Field label={person ? 'New password (optional)' : 'Temporary password'} error={errors.password}>
        <input type="password" autoComplete="new-password" {...bind('password')} />
      </Field>
      <FormActions onClose={onClose} />
    </form>
  );
}

export default function People({ role }) {
  const { data, teamName, deleteUser } = useApp();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [team, setTeam] = useState('');
  const [modal, setModal] = useState(null);
  const label = role === 'manager' ? 'Manager' : 'Employee';

  const teamsOf = (u) => (role === 'manager' ? data.teams.filter((t) => t.managerId === u.id).map((t) => t.id) : [u.teamId]);
  const rows = data.users
    .filter((u) => u.role === role)
    .filter((u) => `${u.name} ${u.email} ${u.title}`.toLowerCase().includes(q.toLowerCase()))
    .filter((u) => !team || teamsOf(u).includes(team));

  const remove = (u) => {
    if (role === 'manager' && data.teams.some((t) => t.managerId === u.id))
      return toast(`Reassign ${u.name}'s teams to another manager first`, 'error');
    setModal({ type: 'delete', u });
  };

  return (
    <>
      <PageHeader title={`${label}s`} subtitle={`${rows.length} shown`}>
        <Button onClick={() => setModal({ type: 'form' })}><Plus size={16} /> Add {label.toLowerCase()}</Button>
      </PageHeader>
      <div className="mb-4 flex flex-wrap gap-2">
        <SearchBar value={q} onChange={setQ} placeholder="Search name, email or title" />
        <Select label="Team" value={team} onChange={setTeam} all="All teams" options={data.teams.map((t) => ({ value: t.id, label: t.name }))} />
      </div>
      {!rows.length ? <Empty text={`No ${label.toLowerCase()}s found.`} /> : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((u) => {
            const s = stats(data.commitments.filter((c) => c.ownerId === u.id));
            return (
              <article key={u.id} className="card">
                <div className="flex items-start gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-navy-700 font-bold text-white">
                    {u.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold">{u.name}</h3>
                    <p className="truncate text-xs text-slate-500">{u.email}</p>
                    <p className="text-xs text-slate-500">{u.title}</p>
                  </div>
                </div>
                <p className="mt-3 text-sm">{teamsOf(u).map(teamName).join(', ') || 'No team'}</p>
                <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-2 text-xs text-slate-500">
                  <span>{s.total} commitments · {s.completed} done · {s.overdue} overdue</span>
                  <span className="flex">
                    <IconButton label={`Edit ${u.name}`} icon={Pencil} onClick={() => setModal({ type: 'form', u })} />
                    <IconButton label={`Delete ${u.name}`} icon={Trash2} onClick={() => remove(u)} />
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {modal?.type === 'form' && (
        <Modal title={`${modal.u ? 'Edit' : 'Add'} ${label.toLowerCase()}`} onClose={() => setModal(null)}>
          <PersonForm role={role} person={modal.u} onClose={() => setModal(null)} />
        </Modal>
      )}
      {modal?.type === 'delete' && (
        <Confirm title={`Delete ${modal.u.name}?`} onClose={() => setModal(null)}
          message={`This also deletes their ${data.commitments.filter((c) => c.ownerId === modal.u.id).length} commitment(s).`}
          onConfirm={() => { deleteUser(modal.u.id); toast(`${label} deleted`); }} />
      )}
    </>
  );
}
