// Meeting status and role rules. The backend must enforce the same rules.
export const DURATIONS = [15, 30, 45, 60, 90, 120];

export function meetingStatus(m, now = Date.now()) {
  if (m.status) return m.status; // 'Cancelled' or 'Completed'
  const start = new Date(`${m.date}T${m.time}`).getTime();
  if (now < start) return 'Upcoming';
  return now < start + (m.duration ?? 30) * 60000 ? 'Ongoing' : 'Completed';
}
export const canCreate = (user) => user.role === 'admin' || user.role === 'manager';
export const canManage = (user, m) => user.role === 'admin' || (user.role === 'manager' && m.organizerId === user.id);
export const canJoin = (m) => meetingStatus(m) === 'Ongoing';

// Shared permissions. Use these instead of role checks in components.
export const canModify = (user, m) => canManage(user, m) && ['Upcoming', 'Ongoing'].includes(meetingStatus(m));
export const canCommit = (user, m) => canCreate(user) && meetingStatus(m) !== 'Cancelled';

export const STATUS_FILTERS = ['All', 'Upcoming', 'Ongoing', 'Completed', 'Cancelled'];
export function filterMeetings(list, { status = 'All', date = '', q = '' }, nameOf) {
  const text = q.trim().toLowerCase();
  return list.filter((m) =>
    (status === 'All' || meetingStatus(m) === status) &&
    (!date || m.date === date) &&
    (!text || `${m.title} ${nameOf(m.organizerId)}`.toLowerCase().includes(text)));
}
export function countdown(m, now = Date.now()) {
  const mins = Math.ceil((new Date(`${m.date}T${m.time}`) - now) / 60000);
  const d = Math.floor(mins / 1440), h = Math.floor((mins % 1440) / 60);
  return d ? `Starts in ${d}d ${h}h` : h ? `Starts in ${h}h ${mins % 60}m` : `Starts in ${mins}m`;
}
