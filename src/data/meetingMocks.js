// Demo meetings dated around "now". Replace with API data later.
import { isoDate } from '../utils/helpers';

const hhmm = (mins) => {
  const d = new Date(Date.now() + mins * 60000);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
const mock = (id, title, mins) => ({
  id, title, date: isoDate(new Date(Date.now() + mins * 60000).getDate() === new Date().getDate() ? 0 : mins > 0 ? 1 : -1),
  time: hhmm(mins), duration: 60, teamId: 't1', organizerId: 'u2', attendeeIds: ['u4', 'u6'],
  agenda: 'Status, blockers, next steps', description: '', location: 'Online', roomCode: `demo-${id}-x7k2q9`,
});
export const meetingMocks = () => [mock('m-live', 'Daily Delivery Check-in', -10), mock('m-next', 'Release Readiness Review', 120)];
