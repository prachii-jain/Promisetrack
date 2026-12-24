import { meetingMocks } from './meetingMocks';
import { isoDate as d } from '../utils/helpers';

export const DEMO_PASSWORD = 'demo123';

const person = (id, name, role, title, teamId = null) => ({
  id, name, role, title, teamId,
  email: `${name.split(' ')[0].toLowerCase()}@technova.com`,
  password: DEMO_PASSWORD,
});

/** Dates are relative to the first load, so the demo always looks current. */
export function createSeed() {
  const users = [
    person('u1', 'Ananya Sharma', 'admin', 'Operations Head'),
    person('u2', 'Priya Mehta', 'manager', 'Engineering Manager'),
    person('u3', 'Rahul Verma', 'manager', 'Marketing Manager'),
    person('u4', 'Arjun Singh', 'employee', 'Full Stack Developer', 't1'),
    person('u5', 'Neha Gupta', 'employee', 'Data Engineer', 't1'),
    person('u6', 'Karan Patel', 'employee', 'QA Engineer', 't1'),
    person('u7', 'Sneha Iyer', 'employee', 'UI/UX Designer', 't2'),
    person('u8', 'Vikram Rao', 'employee', 'Graphic Designer', 't2'),
    person('u9', 'Isha Khan', 'employee', 'Content Strategist', 't3'),
    person('u10', 'Rohan Das', 'employee', 'SEO Specialist', 't3'),
    person('u11', 'Meera Nair', 'employee', 'Campaign Executive', 't3'),
  ];

  const teams = [
    { id: 't1', name: 'Engineering', managerId: 'u2', description: 'Product development and data.' },
    { id: 't2', name: 'Design', managerId: 'u2', description: 'Product and brand design.' },
    { id: 't3', name: 'Marketing', managerId: 'u3', description: 'Growth, content and campaigns.' },
  ];

  const c = (id, title, ownerId, teamId, due, status, progress, dependsOn = [], extra = {}) => ({
    id, title, ownerId, teamId, due: d(due), status, progress, dependsOn,
    description: `${title}. Agreed during a team meeting and tracked to completion.`,
    priority: 'Medium', meetingId: null, createdAt: d(Math.min(due, 0) - 3 - ((Number(id.slice(1)) * 5) % 17)), completedAt: null, notes: [],
    ...extra,
  });
  const done = (at) => ({ completedAt: d(at) });

  const commitments = [
    c('c1', 'Provide Q4 product usage data', 'u5', 't1', -2, 'In Progress', 60, [], {
      priority: 'High', meetingId: 'm1',
      notes: [{ id: 'n1', by: 'u5', date: d(-3), text: 'Waiting on access to the analytics warehouse.' }],
    }),
    c('c2', 'Prepare charts for the quarterly report', 'u7', 't2', 2, 'Pending', 0, ['c1'], { priority: 'High', meetingId: 'm1' }),
    c('c3', 'Deliver quarterly business report', 'u2', 't1', 5, 'In Progress', 25, ['c2'], { priority: 'High', meetingId: 'm1' }),
    c('c4', 'Ship login API refactor', 'u4', 't1', 6, 'In Progress', 70, [], { meetingId: 'm2' }),
    c('c5', 'Regression test the release build', 'u6', 't1', 9, 'Pending', 0, ['c4'], { meetingId: 'm2' }),
    c('c6', 'Fix dashboard loading performance', 'u4', 't1', -5, 'Completed', 100, [], done(-6)),
    c('c7', 'Write automated smoke tests', 'u6', 't1', 1, 'In Progress', 80),
    c('c8', 'Redesign onboarding screens', 'u7', 't2', -8, 'Completed', 100, [], done(-9)),
    c('c9', 'Create social media brand kit', 'u8', 't2', 4, 'Renegotiated', 45, [], { meetingId: 'm3' }),
    c('c10', 'Design campaign landing page', 'u8', 't2', 8, 'Pending', 10, ['c9'], { meetingId: 'm3' }),
    c('c11', 'Publish January content calendar', 'u9', 't3', -1, 'In Progress', 50, [], { meetingId: 'm4' }),
    c('c12', 'Launch New Year email campaign', 'u11', 't3', 3, 'Pending', 0, ['c11'], { priority: 'High', meetingId: 'm4' }),
    c('c13', 'Complete website SEO audit', 'u10', 't3', -12, 'Completed', 100, [], done(-11)),
    c('c14', 'Submit campaign budget proposal', 'u3', 't3', -15, 'Completed', 100, [], done(-16)),
    c('c15', 'Implement SEO audit fixes', 'u10', 't3', 12, 'In Progress', 30, ['c13']),
  ];

  const m = (id, title, date, time, teamId, organizerId, attendeeIds, agenda) => ({
    id, title, date: d(date), time, teamId, organizerId, attendeeIds, agenda, location: 'Conference Room A',
  });
  const meetings = [
    m('m1', 'Quarterly Report Planning', -12, '10:00', 't1', 'u2', ['u5', 'u7', 'u4'], 'Plan data, charts and final report.'),
    m('m2', 'Release Sprint Sync', -6, '11:30', 't1', 'u2', ['u4', 'u6'], 'API refactor and release testing.'),
    m('m3', 'Brand Refresh Review', 1, '15:00', 't2', 'u2', ['u7', 'u8'], 'Review brand kit and landing page.'),
    m('m4', 'New Year Campaign Kickoff', -4, '12:00', 't3', 'u3', ['u9', 'u10', 'u11'], 'Content calendar and email launch.'),
    m('m5', 'Marketing Retrospective', 7, '16:00', 't3', 'u3', ['u9', 'u10', 'u11'], 'What worked and what to change.'),
  ];

  const n = (id, userId, type, message, day, read = false) => ({ id, userId, type, message, date: d(day), read });
  const notifications = [
    n('s1', 'u4', 'assigned', 'New commitment assigned: Ship login API refactor', -6, true),
    n('s2', 'u4', 'meeting', 'Meeting scheduled: Release Sprint Sync', -7, true),
    n('s3', 'u4', 'completed', 'Commitment completed: Fix dashboard loading performance', -6),
    n('s4', 'u8', 'approved', 'Extension approved: Create social media brand kit', -1),
    n('s5', 'u5', 'rejected', 'Extension rejected: Provide Q4 product usage data', -3),
    n('s6', 'u2', 'completed', 'Arjun Singh completed: Fix dashboard loading performance', -6),
    n('s7', 'u2', 'meeting', 'Meeting scheduled: Brand Refresh Review', -2),
    n('s8', 'u3', 'completed', 'Rohan Das completed: Complete website SEO audit', -11, true),
    n('s9', 'u1', 'meeting', 'Meeting scheduled: New Year Campaign Kickoff', -5),
    n('s10', 'u7', 'assigned', 'New commitment assigned: Prepare charts for the quarterly report', -12),
  ];

  const extensions = [
    { id: 'e1', commitmentId: 'c12', employeeId: 'u11', newDue: d(6), reason: 'The content calendar it depends on is late.', status: 'Pending', createdAt: d(-1) },
    { id: 'e2', commitmentId: 'c5', employeeId: 'u6', newDue: d(12), reason: 'Release build will arrive later than planned.', status: 'Pending', createdAt: d(0) },
    { id: 'e3', commitmentId: 'c9', employeeId: 'u8', newDue: d(4), reason: 'Brand guidelines changed.', status: 'Approved', createdAt: d(-2) },
  ];

  return { company: 'TechNova Solutions', users, teams, commitments, meetings: [...meetings, ...meetingMocks()], notifications, extensions };
}
