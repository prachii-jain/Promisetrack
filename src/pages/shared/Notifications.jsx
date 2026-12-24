import { useState } from 'react';
import { AlarmClock, AlertTriangle, CalendarDays, CheckCheck, CheckCircle2, ClipboardList, Hourglass, ThumbsDown, ThumbsUp } from 'lucide-react';
import { Button, Empty, PageHeader, Select } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { fmtDate } from '../../utils/helpers';

const TYPES = {
  assigned: ['New commitment', ClipboardList],
  upcoming: ['Upcoming deadline', AlarmClock],
  overdue: ['Overdue', AlertTriangle],
  approved: ['Extension approved', ThumbsUp],
  rejected: ['Extension rejected', ThumbsDown],
  completed: ['Completed', CheckCircle2],
  meeting: ['Meeting scheduled', CalendarDays],
  request: ['Extension request', Hourglass],
};

export default function Notifications() {
  const { scope, markRead, markAllRead } = useApp();
  const toast = useToast();
  const [type, setType] = useState('');
  const [state, setState] = useState('');
  const unread = scope.notifications.filter((n) => !n.read).length;
  const rows = scope.notifications
    .filter((n) => (!type || n.type === type) && (!state || n.read === (state === 'Read')))
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <PageHeader title="Notifications" subtitle={`${unread} unread`}>
        <Button variant="secondary" disabled={!unread} onClick={() => { markAllRead(); toast('All marked as read'); }}>
          <CheckCheck size={16} /> Mark all read
        </Button>
      </PageHeader>
      <div className="mb-4 flex flex-wrap gap-2">
        <Select label="Type" value={type} onChange={setType} all="All types" options={Object.entries(TYPES).map(([value, [label]]) => ({ value, label }))} />
        <Select label="State" value={state} onChange={setState} all="Read and unread" options={['Unread', 'Read']} />
      </div>
      {rows.length === 0 ? <Empty text="You're all caught up." /> : (
        <ul className="space-y-2">
          {rows.map((n) => {
            const [label, Icon] = TYPES[n.type];
            return (
              <li key={n.id} className={`flex flex-wrap items-center gap-3 rounded-xl border p-4 ${n.read ? 'border-slate-200 bg-white' : 'border-navy-100 bg-navy-50'}`}>
                <Icon size={20} className="text-navy-600" />
                <div className="min-w-48 flex-1">
                  <p className={`text-sm ${n.read ? '' : 'font-bold'}`}>{n.message}</p>
                  <p className="text-xs text-slate-500">{label} · {fmtDate(n.date)}</p>
                </div>
                <button type="button" className="text-xs font-semibold text-navy-600 hover:underline" onClick={() => markRead(n.id, !n.read)}>
                  Mark as {n.read ? 'unread' : 'read'}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
