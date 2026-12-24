import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createSeed } from '../data/seed';
import { daysUntil, isoDate, statusOf, uid } from '../utils/helpers';

const KEY = 'promisetrack:v1';
const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved?.workspaces?.demo) return saved;
  } catch { /* corrupted or unavailable storage: start fresh */ }
  return { session: null, workspaces: { demo: createSeed() } };
}

const note = (userId, type, message) => ({ id: uid('n'), userId, type, message, date: isoDate(), read: false });

/** Adds "due soon" and "overdue" alerts once per commitment and deadline. */
function withDeadlineAlerts(data) {
  const have = new Set(data.notifications.map((n) => n.id));
  const extra = [];
  data.commitments.forEach((c) => {
    if (c.status === 'Completed') return;
    const overdue = statusOf(c) === 'Overdue';
    if (!overdue && daysUntil(c.due) > 2) return;
    const type = overdue ? 'overdue' : 'upcoming';
    const manager = data.teams.find((t) => t.id === c.teamId)?.managerId;
    new Set([c.ownerId, overdue ? manager : null]).forEach((userId) => {
      const id = `${type}-${c.id}-${c.due}-${userId}`;
      if (userId && !have.has(id))
        extra.push({ ...note(userId, type, `${overdue ? 'Overdue' : 'Upcoming deadline'}: ${c.title}`), id });
    });
  });
  return extra.length ? { ...data, notifications: [...extra, ...data.notifications] } : data;
}

export function AppProvider({ children }) {
  const [store, setStore] = useState(load);
  const { session } = store;
  const data = session ? store.workspaces[session.ws] : null;
  const user = data?.users.find((u) => u.id === session.userId) ?? null;

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* storage full or blocked */ }
  }, [store]);

  useEffect(() => {
    const onStorage = (e) => e.key === KEY && setStore(load());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  /** Apply a pure change to the active workspace. */
  const update = (fn) =>
    setStore((s) => {
      if (!s.session) return s;
      const next = withDeadlineAlerts(fn(s.workspaces[s.session.ws]));
      return { ...s, workspaces: { ...s.workspaces, [s.session.ws]: next } };
    });

  const signIn = (ws, userId) =>
    setStore((s) => ({ session: { ws, userId }, workspaces: { ...s.workspaces, [ws]: withDeadlineAlerts(s.workspaces[ws]) } }));

  const login = (email, password) => {
    for (const [ws, w] of Object.entries(store.workspaces)) {
      const found = w.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password);
      if (found) { signIn(ws, found.id); return found; }
    }
    return null;
  };

  const demoLogin = (role) => {
    const found = store.workspaces.demo.users.find((u) => u.role === role);
    if (found) signIn('demo', found.id);
    return found;
  };

  const emailTaken = (email, exceptId) =>
    Object.values(store.workspaces).some((w) =>
      w.users.some((u) => u.id !== exceptId && u.email.toLowerCase() === email.trim().toLowerCase()));

  const register = ({ company, name, email, password }) => {
    const ws = uid('ws');
    const admin = { id: uid('u'), name, email: email.trim(), password, role: 'admin', title: 'Administrator', teamId: null };
    setStore((s) => ({
      session: { ws, userId: admin.id },
      workspaces: {
        ...s.workspaces,
        [ws]: { company, users: [admin], teams: [], commitments: [], meetings: [], notifications: [], extensions: [] },
      },
    }));
  };

  const resetPassword = (email, password) =>
    setStore((s) => ({
      ...s,
      workspaces: Object.fromEntries(Object.entries(s.workspaces).map(([k, w]) => [k, {
        ...w,
        users: w.users.map((u) => (u.email.toLowerCase() === email.trim().toLowerCase() ? { ...u, password } : u)),
      }])),
    }));

  const actions = {
    logout: () => setStore((s) => ({ ...s, session: null })),
    resetDemo: () => update(() => createSeed()),
    renameCompany: (company) => update((d) => ({ ...d, company })),

    saveUser: (values) =>
      update((d) => {
        if (!values.id) return { ...d, users: [...d.users, { ...values, id: uid('u'), password: values.password || 'demo123' }] };
        return {
          ...d,
          users: d.users.map((u) => (u.id === values.id ? { ...u, ...values, password: values.password || u.password } : u)),
          // open work follows an employee who changes team
          commitments: d.commitments.map((c) =>
            c.ownerId === values.id && values.role === 'employee' && values.teamId && c.status !== 'Completed'
              ? { ...c, teamId: values.teamId } : c),
        };
      }),

    deleteUser: (id) =>
      update((d) => {
        const gone = new Set(d.commitments.filter((c) => c.ownerId === id).map((c) => c.id));
        return {
          ...d,
          users: d.users.filter((u) => u.id !== id),
          commitments: d.commitments.filter((c) => !gone.has(c.id))
            .map((c) => ({ ...c, dependsOn: c.dependsOn.filter((x) => !gone.has(x)) })),
          extensions: d.extensions.filter((e) => !gone.has(e.commitmentId)),
          meetings: d.meetings.map((m) => ({ ...m, attendeeIds: m.attendeeIds.filter((a) => a !== id) })),
          notifications: d.notifications.filter((n) => n.userId !== id),
        };
      }),

    saveTeam: (values) =>
      update((d) => ({
        ...d,
        teams: values.id ? d.teams.map((t) => (t.id === values.id ? values : t)) : [...d.teams, { ...values, id: uid('t') }],
      })),
    deleteTeam: (id) =>
      update((d) => ({ ...d, teams: d.teams.filter((t) => t.id !== id), meetings: d.meetings.filter((m) => m.teamId !== id) })),

    saveCommitment: (values) =>
      update((d) => {
        const old = d.commitments.find((c) => c.id === values.id);
        const next = old
          ? { ...old, ...values }
          : { notes: [], progress: 0, status: 'Pending', completedAt: null, createdAt: isoDate(), ...values, id: uid('c') };
        if (next.status === 'Completed') {
          next.progress = 100;
          next.completedAt = next.completedAt || isoDate();
        } else next.completedAt = null;
        const notes = !old || old.ownerId !== next.ownerId
          ? [note(next.ownerId, 'assigned', `New commitment assigned: ${next.title}`)] : [];
        return {
          ...d,
          commitments: old ? d.commitments.map((c) => (c.id === next.id ? next : c)) : [next, ...d.commitments],
          notifications: [...notes, ...d.notifications],
        };
      }),

    deleteCommitment: (id) =>
      update((d) => ({
        ...d,
        commitments: d.commitments.filter((c) => c.id !== id).map((c) => ({ ...c, dependsOn: c.dependsOn.filter((x) => x !== id) })),
        extensions: d.extensions.filter((e) => e.commitmentId !== id),
      })),

    setProgress: (id, progress, noteText) =>
      update((d) => {
        const c = d.commitments.find((x) => x.id === id);
        const finished = progress === 100 && c.status !== 'Completed';
        const status = progress === 100 ? 'Completed'
          : c.status === 'Renegotiated' ? 'Renegotiated' : progress > 0 ? 'In Progress' : 'Pending';
        const notes = noteText ? [...c.notes, { id: uid('note'), by: user.id, date: isoDate(), text: noteText }] : c.notes;
        const manager = d.teams.find((t) => t.id === c.teamId)?.managerId;
        const alerts = finished
          ? [...new Set([c.ownerId, manager])].filter(Boolean)
            .map((to) => note(to, 'completed', `Commitment completed: ${c.title}`))
          : [];
        return {
          ...d,
          commitments: d.commitments.map((x) =>
            x.id === id ? { ...x, progress, status, notes, completedAt: progress === 100 ? x.completedAt || isoDate() : null } : x),
          extensions: finished
            ? d.extensions.filter((e) => !(e.commitmentId === id && e.status === 'Pending')) : d.extensions,
          notifications: [...alerts, ...d.notifications],
        };
      }),

    requestExtension: (commitmentId, newDue, reason) =>
      update((d) => {
        const c = d.commitments.find((x) => x.id === commitmentId);
        const manager = d.teams.find((t) => t.id === c.teamId)?.managerId;
        return {
          ...d,
          extensions: [{ id: uid('e'), commitmentId, employeeId: user.id, newDue, reason, status: 'Pending', createdAt: isoDate() }, ...d.extensions],
          notifications: manager ? [note(manager, 'request', `${user.name} requested an extension: ${c.title}`), ...d.notifications] : d.notifications,
        };
      }),

    decideExtension: (id, approve) =>
      update((d) => {
        const e = d.extensions.find((x) => x.id === id);
        const c = d.commitments.find((x) => x.id === e.commitmentId);
        return {
          ...d,
          extensions: d.extensions.map((x) => (x.id === id ? { ...x, status: approve ? 'Approved' : 'Rejected' } : x)),
          commitments: approve
            ? d.commitments.map((x) => (x.id === c.id ? { ...x, due: e.newDue, status: 'Renegotiated' } : x)) : d.commitments,
          notifications: [note(e.employeeId, approve ? 'approved' : 'rejected', `Extension ${approve ? 'approved' : 'rejected'}: ${c.title}`), ...d.notifications],
        };
      }),

    saveMeeting: (values) =>
      update((d) => ({
        ...d,
        meetings: d.meetings.some((m) => m.id === values.id)
          ? d.meetings.map((m) => (m.id === values.id ? values : m))
          : [...d.meetings, { ...values, id: values.id || uid('m') }],
        notifications: [
          ...(d.meetings.some((m) => m.id === values.id) ? [] : values.attendeeIds.map((to) => note(to, 'meeting', `Meeting scheduled: ${values.title}`))),
          ...d.notifications,
        ],
      })),
    deleteMeeting: (id) =>
      update((d) => ({
        ...d,
        meetings: d.meetings.filter((m) => m.id !== id),
        commitments: d.commitments.map((c) => (c.meetingId === id ? { ...c, meetingId: null } : c)),
      })),

    markRead: (id, read = true) =>
      update((d) => ({ ...d, notifications: d.notifications.map((n) => (n.id === id ? { ...n, read } : n)) })),
    markAllRead: () =>
      update((d) => ({ ...d, notifications: d.notifications.map((n) => (n.userId === user.id ? { ...n, read: true } : n)) })),
  };

  /** What the signed-in role is allowed to see. */
  const scope = useMemo(() => {
    if (!user) return null;
    const teams = user.role === 'admin' ? data.teams
      : user.role === 'manager' ? data.teams.filter((t) => t.managerId === user.id)
      : data.teams.filter((t) => t.id === user.teamId);
    const teamIds = new Set(teams.map((t) => t.id));
    const members = data.users.filter((u) => u.role === 'employee' && teamIds.has(u.teamId));
    const commitments = user.role === 'admin' ? data.commitments
      : user.role === 'manager' ? data.commitments.filter((c) => c.ownerId === user.id || teamIds.has(c.teamId))
      : data.commitments.filter((c) => c.ownerId === user.id);
    const meetings = data.meetings.filter((m) =>
      user.role === 'admin' || m.attendeeIds.includes(user.id) || (user.role === 'manager' && (m.organizerId === user.id || teamIds.has(m.teamId))));
    const ids = new Set(commitments.map((c) => c.id));
    return {
      teams, members, commitments, meetings,
      extensions: data.extensions.filter((e) => ids.has(e.commitmentId)),
      notifications: data.notifications.filter((n) => n.userId === user.id),
    };
  }, [data, user]);

  const nameOf = (id) => data?.users.find((u) => u.id === id)?.name ?? 'Unassigned';
  const teamName = (id) => data?.teams.find((t) => t.id === id)?.name ?? 'No team';

  const value = { data, user, scope, nameOf, teamName, login, demoLogin, register, resetPassword, emailTaken, ...actions };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
