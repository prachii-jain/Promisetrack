import { CalendarDays, Video } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { fmtDate } from '../../utils/helpers';
import { canJoin, canModify, countdown, meetingStatus } from '../../utils/meetings';
import { ActionMenu, Avatar, ButtonLink } from './bits';

const TONES = { Upcoming: 'bg-navy-50 text-navy-700', Ongoing: 'bg-emerald-100 text-emerald-800', Completed: 'bg-slate-100 text-slate-600', Cancelled: 'bg-red-100 text-red-700' };

export default function MeetingCard({ meeting: m, onEdit, onCancel }) {
  const { user, nameOf } = useApp();
  const status = meetingStatus(m);
  const base = `/${user.role}/meetings/${m.id}`;
  return (
    <article className="card flex flex-col gap-2 transition hover:-translate-y-0.5 hover:shadow-md motion-reduce:transform-none">
      <div className="flex items-start gap-2">
        <h3 className="flex-1 font-bold text-navy-900">{m.title}</h3>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${TONES[status]}`}>{status}</span>
        {canModify(user, m) && <ActionMenu label={`Actions for ${m.title}`} items={[['Edit', () => onEdit(m)], ['Cancel meeting', () => onCancel(m)]]} />}
      </div>
      <p className="line-clamp-2 text-sm text-slate-600">{m.agenda || 'No agenda added.'}</p>
      <p className="flex items-center gap-1 text-xs text-slate-500"><CalendarDays size={14} /> {fmtDate(m.date)} at {m.time}, {m.duration ?? 30} min</p>
      {status === 'Upcoming' && <p className="text-xs font-semibold text-navy-600">{countdown(m)}</p>}
      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
        <span>Organiser: {nameOf(m.organizerId)}</span>
        <span className="flex -space-x-2" aria-label={`Participants: ${m.attendeeIds.map(nameOf).join(', ')}`}>
          {m.attendeeIds.slice(0, 4).map((id) => <Avatar key={id} name={nameOf(id)} />)}
          {m.attendeeIds.length > 4 && <span className="pl-3">+{m.attendeeIds.length - 4}</span>}
        </span>
      </div>
      <div className="mt-auto flex gap-2 pt-1">
        {canJoin(m) && <ButtonLink to={`${base}/room`}><Video size={16} /> Join meeting</ButtonLink>}
        <ButtonLink to={base} secondary>View details</ButtonLink>
      </div>
    </article>
  );
}
