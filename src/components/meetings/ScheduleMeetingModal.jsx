import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { isoDate, uid } from '../../utils/helpers';
import { DURATIONS } from '../../utils/meetings';
import { Avatar } from './bits';
import { Field, FormActions, Modal, useForm } from '../ui';

export default function ScheduleMeetingModal({ meeting, onClose }) {
  const { data, user, scope, saveMeeting, nameOf } = useApp();
  const toast = useToast();
  const [find, setFind] = useState('');
  const { values, setValues, errors, bind, submit } = useForm(
    { title: '', description: '', date: isoDate(1), time: '10:00', duration: 30, teamId: '', agenda: '', location: 'Online', attendeeIds: [], ...meeting },
    (v) => {
      const e = {};
      if (v.title.trim().length < 3) e.title = 'Enter a title.';
      if (!v.date) e.date = 'Choose a date.';
      if (!v.time) e.time = 'Choose a time.';
      else if (!meeting && new Date(`${v.date}T${v.time}`) < new Date()) e.time = 'Choose a future date and time.';
      if (!v.teamId) e.teamId = 'Choose a team.';
      if (!v.attendeeIds.length) e.attendees = 'Select at least one participant.';
      return e;
    });
  // Admins may invite anyone; managers invite members of their teams.
  const people = data.users.filter((u) => u.id !== user.id &&
    (user.role === 'admin' || scope.members.some((x) => x.id === u.id) || values.attendeeIds.includes(u.id)));
  const toggle = (id) => setValues((v) => ({ ...v, attendeeIds: v.attendeeIds.includes(id) ? v.attendeeIds.filter((x) => x !== id) : [...v.attendeeIds, id] }));
  const save = (v) => {
    saveMeeting({ organizerId: user.id, roomCode: uid('room') + uid('k'), ...v, duration: Number(v.duration) });
    toast(meeting ? 'Meeting updated' : 'Meeting scheduled');
    onClose();
  };

  return (
    <Modal title={meeting ? 'Edit meeting' : 'Schedule meeting'} onClose={onClose} drawer>
      <form onSubmit={submit(save)} noValidate className="space-y-3">
        <Field label="Meeting title" error={errors.title}><input {...bind('title')} /></Field>
        <Field label="Description"><textarea {...bind('description')} rows={2} /></Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Date" error={errors.date}><input type="date" {...bind('date')} /></Field>
          <Field label="Start time" error={errors.time}><input type="time" {...bind('time')} /></Field>
          <Field label="Duration">
            <select {...bind('duration')}>{DURATIONS.map((d) => <option key={d} value={d}>{d} minutes</option>)}</select>
          </Field>
          <Field label="Team" error={errors.teamId}>
            <select {...bind('teamId')}>
              <option value="">Select…</option>
              {scope.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Agenda"><textarea {...bind('agenda')} rows={2} /></Field>
        <fieldset>
          <legend className="mb-1 text-sm font-medium">Participants</legend>
          <div className="mb-2 flex flex-wrap gap-1">
            {values.attendeeIds.map((id) => (
              <button key={id} type="button" onClick={() => toggle(id)} aria-label={`Remove ${nameOf(id)}`} className="rounded-full bg-navy-50 px-3 py-1 text-xs text-navy-700">{nameOf(id)} ×</button>
            ))}
          </div>
          <input className="input mb-2" aria-label="Search participants" placeholder="Search participants" value={find} onChange={(e) => setFind(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()} />
          <div className="max-h-40 space-y-1 overflow-y-auto text-sm">
            {people.filter((u) => u.name.toLowerCase().includes(find.toLowerCase())).map((u) => (
              <label key={u.id} className="flex items-center gap-2">
                <input type="checkbox" checked={values.attendeeIds.includes(u.id)} onChange={() => toggle(u.id)} /> <Avatar name={u.name} /> {u.name}
              </label>
            ))}
          </div>
          {errors.attendees && <p role="alert" className="text-xs text-red-600">{errors.attendees}</p>}
        </fieldset>
        <FormActions onClose={onClose} label={meeting ? 'Save changes' : 'Schedule meeting'} />
      </form>
    </Modal>
  );
}
