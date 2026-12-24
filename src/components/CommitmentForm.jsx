import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { downstream, isoDate, PRIORITIES } from '../utils/helpers';
import { Field, FormActions, useForm } from './ui';

export default function CommitmentForm({ commitment, defaults, onClose }) {
  const { data, user, scope, saveCommitment, teamName } = useApp();
  const toast = useToast();

  const teamIds = new Set(scope.teams.map((t) => t.id));
  const owners = data.users.filter((u) =>
    (u.role === 'employee' && teamIds.has(u.teamId)) ||
    (u.role === 'manager' && (user.role === 'admin' || u.id === user.id)) ||
    u.id === commitment?.ownerId);

  const { values, setValues, errors, bind, submit } = useForm(
    commitment ?? { title: '', description: '', ownerId: '', teamId: '', due: isoDate(7), priority: 'Medium', meetingId: '', dependsOn: [], ...defaults },
    (v) => {
      const e = {};
      if (v.title.trim().length < 5) e.title = 'Enter at least 5 characters.';
      if (!v.ownerId) e.ownerId = 'Choose an owner.';
      if (!v.teamId) e.teamId = 'Choose a team.';
      if (!v.due) e.due = 'Choose a deadline.';
      else if (!commitment && v.due < isoDate()) e.due = 'Deadline cannot be in the past.';
      return e;
    });

  const owner = data.users.find((u) => u.id === values.ownerId);
  const teamOptions = owner?.role === 'employee'
    ? data.teams.filter((t) => t.id === owner.teamId)
    : scope.teams.filter((t) => !owner || t.managerId === owner.id || t.id === values.teamId);

  // Excluding itself and its dependents prevents circular chains.
  const blocked = commitment ? downstream(commitment.id, data.commitments).add(commitment.id) : new Set();
  const candidates = scope.commitments.filter((c) => !blocked.has(c.id));

  const chooseOwner = (e) => {
    const next = data.users.find((u) => u.id === e.target.value);
    const teamId = next?.role === 'employee' ? next.teamId : scope.teams.find((t) => t.managerId === next?.id)?.id;
    setValues((v) => ({ ...v, ownerId: e.target.value, teamId: teamId ?? '' }));
  };
  const toggle = (id) =>
    setValues((v) => ({ ...v, dependsOn: v.dependsOn.includes(id) ? v.dependsOn.filter((x) => x !== id) : [...v.dependsOn, id] }));

  const save = (v) => {
    saveCommitment({ ...v, title: v.title.trim(), meetingId: v.meetingId || null });
    toast(commitment ? 'Commitment updated' : 'Commitment created');
    onClose(true);
  };

  return (
    <form onSubmit={submit(save)} noValidate className="space-y-3">
      <Field label="Title" error={errors.title}><input {...bind('title')} placeholder="What is being promised?" /></Field>
      <Field label="Description"><textarea {...bind('description')} rows={2} /></Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Owner" error={errors.ownerId}>
          <select {...bind('ownerId')} onChange={chooseOwner}>
            <option value="">Select…</option>
            {owners.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </Field>
        <Field label="Team" error={errors.teamId}>
          <select {...bind('teamId')}>
            <option value="">Select…</option>
            {teamOptions.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </Field>
        <Field label="Deadline" error={errors.due}><input type="date" {...bind('due')} /></Field>
        <Field label="Priority">
          <select {...bind('priority')}>{PRIORITIES.map((p) => <option key={p}>{p}</option>)}</select>
        </Field>
      </div>
      <Field label="Made in meeting (optional)">
        <select {...bind('meetingId')}>
          <option value="">None</option>
          {scope.meetings.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
        </select>
      </Field>
      <fieldset>
        <legend className="mb-1 text-sm font-medium">Depends on</legend>
        <div className="max-h-32 space-y-1 overflow-y-auto rounded-lg border border-slate-300 p-2">
          {candidates.length === 0 && <p className="text-xs text-slate-500">No other commitments yet.</p>}
          {candidates.map((c) => (
            <label key={c.id} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={values.dependsOn.includes(c.id)} onChange={() => toggle(c.id)} />
              {c.title} <span className="text-xs text-slate-400">({teamName(c.teamId)})</span>
            </label>
          ))}
        </div>
      </fieldset>
      <FormActions onClose={() => onClose(false)} label={commitment ? 'Save changes' : 'Create commitment'} />
    </form>
  );
}
