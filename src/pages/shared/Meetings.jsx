import { useEffect, useState } from 'react';
import { CalendarDays, CheckCircle2, Clock, List, Plus, Radio, Video } from 'lucide-react';
import CalendarView from '../../components/meetings/CalendarView';
import InstantMeetingModal from '../../components/meetings/InstantMeetingModal';
import MeetingCard from '../../components/meetings/MeetingCard';
import ScheduleMeetingModal from '../../components/meetings/ScheduleMeetingModal';
import { CancelDialog } from '../../components/meetings/bits';
import { Button, Empty, PageHeader, SearchBar, Select, StatCard } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { isoDate } from '../../utils/helpers';
import { canCreate, filterMeetings, meetingStatus, STATUS_FILTERS } from '../../utils/meetings';

const TABS = ['All', 'Upcoming', 'Ongoing', 'Completed'];
const START = { status: 'All', date: '', q: '' };

export default function Meetings() {
  const { user, scope, nameOf } = useApp();
  const [filters, setFilters] = useState(START);
  const [view, setView] = useState('list');
  const [modal, setModal] = useState(null);
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 15000); return () => clearInterval(t); }, []);

  const set = (change) => setFilters((f) => ({ ...f, ...change }));
  const close = () => setModal(null);
  const all = scope.meetings;
  const rows = filterMeetings(all, filters, nameOf).sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));
  if (filters.status === 'Upcoming') rows.reverse();
  const count = (s) => all.filter((m) => meetingStatus(m) === s).length;
  const stats = [
    ['Upcoming', count('Upcoming'), Clock, { status: 'Upcoming' }],
    ['Ongoing', count('Ongoing'), Radio, { status: 'Ongoing' }],
    ['Completed', count('Completed'), CheckCircle2, { status: 'Completed' }],
    ["Today's meetings", all.filter((m) => m.date === isoDate() && m.status !== 'Cancelled').length, CalendarDays, { date: isoDate() }],
  ];
  const tab = TABS.indexOf(filters.status);

  return (
    <>
      <PageHeader title="Meetings" subtitle={new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}>
        {canCreate(user) && (
          <>
            <Button variant="secondary" onClick={() => setModal({ type: 'instant' })}><Video size={16} /> Start instant meeting</Button>
            <Button onClick={() => setModal({ type: 'form' })}><Plus size={16} /> Schedule meeting</Button>
          </>
        )}
      </PageHeader>

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value, icon, change]) => (
          <button key={label} type="button" className="rounded-2xl text-left transition hover:shadow-md" onClick={() => { setFilters({ ...START, ...change }); setView('list'); }}>
            <StatCard label={label} value={value} icon={icon} />
          </button>
        ))}
      </div>

      <div className="relative mb-3 grid max-w-md grid-cols-4 border-b border-slate-200">
        {TABS.map((t) => (
          <button key={t} type="button" aria-pressed={filters.status === t} onClick={() => set({ status: t })}
            className={`py-2 text-sm font-semibold ${filters.status === t ? 'text-navy-900' : 'text-slate-500'}`}>{t}</button>
        ))}
        {tab >= 0 && <span className="absolute bottom-0 left-0 h-0.5 w-1/4 bg-navy-700 transition-transform motion-reduce:transition-none" style={{ transform: `translateX(${tab * 100}%)` }} />}
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <SearchBar value={filters.q} onChange={(q) => set({ q })} placeholder="Search by title or organiser" />
        <input type="date" aria-label="Filter by date" className="input !w-auto" value={filters.date} onChange={(e) => set({ date: e.target.value })} />
        <Select label="Status" value={filters.status} onChange={(status) => set({ status })} options={STATUS_FILTERS} />
        <Button variant="secondary" onClick={() => setFilters(START)}>Clear</Button>
        <Button variant="secondary" onClick={() => setView(view === 'list' ? 'calendar' : 'list')}>
          {view === 'list' ? <><CalendarDays size={16} /> Calendar view</> : <><List size={16} /> List view</>}
        </Button>
      </div>

      {view === 'calendar' ? (
        <CalendarView meetings={rows} onPick={(date) => { set({ date }); setView('list'); }} />
      ) : (
        <>
          {rows.length === 0 && <Empty text={all.length ? 'No meetings match these filters. Select Clear to see all.' : 'You have no meetings yet.'} />}
          <div className="grid gap-3 lg:grid-cols-2">
            {rows.map((m) => <MeetingCard key={m.id} meeting={m} onEdit={(x) => setModal({ type: 'form', m: x })} onCancel={(x) => setModal({ type: 'cancel', m: x })} />)}
          </div>
        </>
      )}
      {modal?.type === 'form' && <ScheduleMeetingModal meeting={modal.m} onClose={close} />}
      {modal?.type === 'instant' && <InstantMeetingModal onClose={close} />}
      {modal?.type === 'cancel' && <CancelDialog meeting={modal.m} onClose={close} />}
    </>
  );
}
