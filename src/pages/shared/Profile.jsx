import { useState } from 'react';
import { Button, Confirm, Field, PageHeader, useForm } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { isEmail, stats } from '../../utils/helpers';

/** Profile for managers and employees; doubles as Settings for the admin. */
export default function Profile() {
  const { data, user, scope, teamName, saveUser, emailTaken, renameCompany, resetDemo } = useApp();
  const toast = useToast();
  const [confirm, setConfirm] = useState(false);
  const [company, setCompany] = useState(data.company);
  const isAdmin = user.role === 'admin';
  const s = stats(scope.commitments.filter((c) => isAdmin || c.ownerId === user.id));

  const form = useForm({ name: user.name, email: user.email, title: user.title, password: '' }, (v) => {
    const e = {};
    if (v.name.trim().length < 2) e.name = 'Enter your name.';
    if (!isEmail(v.email)) e.email = 'Enter a valid email.';
    else if (emailTaken(v.email, user.id)) e.email = 'This email is already in use.';
    if (v.password && v.password.length < 6) e.password = 'Use at least 6 characters.';
    return e;
  });

  const save = (v) => {
    saveUser({ ...user, ...v, password: v.password });
    form.setValues({ ...v, password: '' });
    toast('Profile saved');
  };

  return (
    <>
      <PageHeader title={isAdmin ? 'Settings' : 'My Profile'} subtitle={`${user.role} · ${isAdmin ? data.company : teamName(user.teamId ?? scope.teams[0]?.id)}`} />
      <div className="grid gap-4 lg:grid-cols-2">
        <form onSubmit={form.submit(save)} noValidate className="card space-y-3">
          <h2 className="font-bold">Account details</h2>
          <Field label="Full name" error={form.errors.name}><input {...form.bind('name')} /></Field>
          <Field label="Email" error={form.errors.email}><input type="email" {...form.bind('email')} /></Field>
          <Field label="Job title"><input {...form.bind('title')} /></Field>
          <Field label="New password (optional)" error={form.errors.password}><input type="password" autoComplete="new-password" {...form.bind('password')} /></Field>
          <Button type="submit">Save profile</Button>
        </form>
        <div className="space-y-4">
          {isAdmin ? (
            <>
              <form className="card space-y-3" onSubmit={(e) => {
                e.preventDefault();
                if (company.trim().length < 2) return toast('Enter a company name', 'error');
                renameCompany(company.trim());
                toast('Company updated');
              }}>
                <h2 className="font-bold">Company</h2>
                <Field label="Company name"><input className="input" value={company} onChange={(e) => setCompany(e.target.value)} /></Field>
                <Button type="submit">Save company</Button>
              </form>
              {data.users.some((u) => u.id === 'u1') && (
                <div className="card space-y-3">
                  <h2 className="font-bold">Demo data</h2>
                  <p className="text-sm text-slate-500">Restore the original TechNova sample data.</p>
                  <Button variant="danger" onClick={() => setConfirm(true)}>Reset demo data</Button>
                </div>
              )}
            </>
          ) : (
            <div className="card">
              <h2 className="mb-3 font-bold">My track record</h2>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                {[['Commitments', s.total], ['Completed', s.completed], ['Overdue', s.overdue], ['On-time rate', `${s.onTime}%`]].map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-slate-50 p-3"><dt className="text-slate-500">{k}</dt><dd className="text-xl font-bold">{v}</dd></div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>
      {confirm && (
        <Confirm title="Reset demo data?" message="All changes to the demo workspace will be deleted." onClose={() => setConfirm(false)}
          onConfirm={() => { resetDemo(); setCompany('TechNova Solutions'); toast('Demo data restored'); }} />
      )}
    </>
  );
}
