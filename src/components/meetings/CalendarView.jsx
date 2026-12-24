import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { isoDate } from '../../utils/helpers';
import { IconButton } from '../ui';

export default function CalendarView({ meetings, onPick }) {
  const [offset, setOffset] = useState(0);
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const month = `${first.getFullYear()}-${String(first.getMonth() + 1).padStart(2, '0')}`;
  return (
    <div className="card !p-3">
      <div className="mb-2 flex items-center justify-between">
        <IconButton label="Previous month" icon={ChevronLeft} onClick={() => setOffset(offset - 1)} />
        <h2 className="font-bold text-navy-900">{first.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</h2>
        <IconButton label="Next month" icon={ChevronRight} onClick={() => setOffset(offset + 1)} />
      </div>
      <div className="grid grid-cols-7 gap-1 text-xs">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <b key={d} className="text-center text-slate-500">{d}</b>)}
        {Array.from({ length: first.getDay() }, (_, i) => <span key={`x${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const date = `${month}-${String(i + 1).padStart(2, '0')}`;
          const found = meetings.filter((m) => m.date === date);
          return (
            <button key={date} type="button" onClick={() => onPick(date)} aria-label={`${date}, ${found.length} meetings`}
              className={`min-h-14 min-w-0 rounded-lg border p-1 text-left hover:bg-navy-50 ${date === isoDate() ? 'border-navy-600' : 'border-slate-200'}`}>
              {i + 1}
              {found.length > 0 && <span className="block truncate rounded bg-navy-100 px-1 text-navy-700">{found.length}<span className="hidden sm:inline"> · {found[0].title}</span></span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
