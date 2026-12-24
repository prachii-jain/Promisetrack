import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { blockers, fmtDate, isoDate, statusOf } from '../utils/helpers';
import { Button, Field, Modal, Progress, StatusBadge } from './ui';

export default function CommitmentDetail({ id, onClose }) {
  const { data, user, nameOf, teamName, setProgress, requestExtension } = useApp();
  const toast = useToast();
  const c = data.commitments.find((x) => x.id === id);
  const [value, setValue] = useState(c?.progress ?? 0);
  const [text, setText] = useState('');
  const [ext, setExt] = useState({ date: '', reason: '' });
  const [error, setError] = useState('');
  if (!c) return null;

  const isOwner = c.ownerId === user.id;
  const open = c.status !== 'Completed';
  const late = blockers(c, data.commitments);
  const requests = data.extensions.filter((e) => e.commitmentId === id);
  const hasPending = requests.some((e) => e.status === 'Pending');
  const minDate = c.due > isoDate() ? c.due : isoDate();

  const save = (progress) => {
    setProgress(id, progress, text.trim());
    setValue(progress);
    setText('');
    toast(progress === 100 ? 'Marked as completed' : 'Progress saved');
  };

  const sendRequest = (e) => {
    e.preventDefault();
    if (!ext.date || ext.date <= minDate) return setError(`Pick a date after ${fmtDate(minDate)}.`);
    if (ext.reason.trim().length < 10) return setError('Explain the reason (at least 10 characters).');
    requestExtension(id, ext.date, ext.reason.trim());
    setExt({ date: '', reason: '' });
    setError('');
    toast('Extension request sent');
  };

  return (
    <Modal title={c.title} onClose={onClose}>
      <div className="space-y-4 text-sm">
        <div className="flex flex-wrap items-center gap-2"><StatusBadge status={statusOf(c)} /><span className="text-slate-500">{c.priority} priority</span></div>
        <p className="text-slate-600">{c.description}</p>
        <dl className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3">
          {[['Owner', nameOf(c.ownerId)], ['Team', teamName(c.teamId)], ['Deadline', fmtDate(c.due)]].map(([k, v]) => (
            <div key={k}><dt className="text-xs text-slate-500">{k}</dt><dd className="font-semibold">{v}</dd></div>
          ))}
        </dl>
        {late.length > 0 && (
          <p className="rounded-lg bg-amber-50 p-3 text-amber-800">
            At risk: waiting on {late.map((b) => `"${b.title}" (${nameOf(b.ownerId)})`).join(', ')}.
          </p>
        )}
        <Progress value={c.progress} />

        {isOwner && open && (
          <div className="space-y-2 border-t border-slate-200 pt-3">
            <Field label={`Update progress: ${value}%`}>
              <input type="range" min="0" max="100" step="5" value={value} onChange={(e) => setValue(+e.target.value)} className="w-full accent-navy-700" />
            </Field>
            <Field label="Progress note">
              <textarea className="input" rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="What changed?" />
            </Field>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => save(value)}>Save update</Button>
              <Button variant="success" onClick={() => save(100)}><CheckCircle2 size={16} /> Mark completed</Button>
            </div>
          </div>
        )}

        <div className="border-t border-slate-200 pt-3">
          <h3 className="mb-2 font-bold">Progress notes</h3>
          {c.notes.length === 0 && <p className="text-slate-500">No notes yet.</p>}
          {c.notes.map((n) => (
            <p key={n.id} className="mb-2 rounded-lg bg-slate-50 p-2">
              {n.text}<span className="block text-xs text-slate-400">{nameOf(n.by)} · {fmtDate(n.date)}</span>
            </p>
          ))}
        </div>

        {requests.length > 0 && (
          <div className="space-y-1 border-t border-slate-200 pt-3">
            <h3 className="font-bold">Extension requests</h3>
            {requests.map((r) => (
              <div key={r.id} className="flex items-center justify-between gap-2"><span>To {fmtDate(r.newDue)}: {r.reason}</span><StatusBadge status={r.status} /></div>
            ))}
          </div>
        )}

        {isOwner && open && user.role === 'employee' && !hasPending && (
          <form onSubmit={sendRequest} noValidate className="space-y-2 border-t border-slate-200 pt-3">
            <h3 className="font-bold">Request a deadline extension</h3>
            <Field label="New deadline"><input type="date" className="input" min={minDate} value={ext.date} onChange={(e) => setExt({ ...ext, date: e.target.value })} /></Field>
            <Field label="Reason" error={error}><input className="input" value={ext.reason} onChange={(e) => setExt({ ...ext, reason: e.target.value })} /></Field>
            <Button type="submit" variant="secondary">Send request</Button>
          </form>
        )}
      </div>
    </Modal>
  );
}
