import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Button, Field, Logo, useForm } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { DEMO_PASSWORD } from '../../data/seed';
import { isEmail } from '../../utils/helpers';

function AuthShell({ title, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy-900 to-navy-700 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
        <Link to="/"><Logo /></Link>
        <h1 className="mb-5 mt-4 text-2xl font-bold text-navy-900">{title}</h1>
        {children}
      </div>
    </div>
  );
}

const link = 'font-semibold text-navy-600 hover:underline';

export function Login() {
  const { user, login, demoLogin } = useApp();
  const toast = useToast();
  const { errors, bind, submit } = useForm({ email: '', password: '' }, (v) => {
    const e = {};
    if (!isEmail(v.email)) e.email = 'Enter a valid email.';
    if (!v.password) e.password = 'Enter your password.';
    return e;
  });
  if (user) return <Navigate to={`/${user.role}`} replace />;

  return (
    <AuthShell title="Log in">
      <form noValidate className="space-y-3" onSubmit={submit((v) => {
        const found = login(v.email, v.password);
        found ? toast(`Welcome back, ${found.name}`) : toast('Incorrect email or password', 'error');
      })}>
        <Field label="Email" error={errors.email}><input type="email" autoComplete="email" {...bind('email')} /></Field>
        <Field label="Password" error={errors.password}><input type="password" autoComplete="current-password" {...bind('password')} /></Field>
        <div className="text-right text-sm"><Link to="/forgot-password" className={link}>Forgot password?</Link></div>
        <Button type="submit" className="w-full">Log in</Button>
      </form>
      <div className="my-5 border-t border-slate-200 pt-4">
        <p className="mb-2 text-center text-xs text-slate-500">One-click demo (password: {DEMO_PASSWORD})</p>
        <div className="grid grid-cols-3 gap-2">
          {['admin', 'manager', 'employee'].map((role) => (
            <Button key={role} variant="secondary" className="capitalize" onClick={() => {
              const found = demoLogin(role);
              found ? toast(`Signed in as ${found.name}`) : toast(`The demo has no ${role}. Reset demo data in Settings.`, 'error');
            }}>{role}</Button>
          ))}
        </div>
      </div>
      <p className="text-center text-sm">New here? <Link to="/register" className={link}>Register your company</Link></p>
    </AuthShell>
  );
}

export function Register() {
  const { user, register, emailTaken } = useApp();
  const toast = useToast();
  const { errors, bind, submit } = useForm({ company: '', name: '', email: '', password: '', confirm: '' }, (v) => {
    const e = {};
    if (v.company.trim().length < 2) e.company = 'Enter your company name.';
    if (v.name.trim().length < 2) e.name = 'Enter your name.';
    if (!isEmail(v.email)) e.email = 'Enter a valid email.';
    else if (emailTaken(v.email)) e.email = 'This email is already registered.';
    if (v.password.length < 6) e.password = 'Use at least 6 characters.';
    if (v.confirm !== v.password) e.confirm = 'Passwords do not match.';
    return e;
  });
  if (user) return <Navigate to={`/${user.role}`} replace />;

  return (
    <AuthShell title="Register your company">
      <form noValidate className="space-y-3" onSubmit={submit((v) => {
        register({ ...v, company: v.company.trim(), name: v.name.trim() });
        toast('Workspace created. Add a manager, a team, then employees.');
      })}>
        <Field label="Company name" error={errors.company}><input {...bind('company')} /></Field>
        <Field label="Your name" error={errors.name}><input {...bind('name')} /></Field>
        <Field label="Work email" error={errors.email}><input type="email" {...bind('email')} /></Field>
        <Field label="Password" error={errors.password}><input type="password" autoComplete="new-password" {...bind('password')} /></Field>
        <Field label="Confirm password" error={errors.confirm}><input type="password" autoComplete="new-password" {...bind('confirm')} /></Field>
        <Button type="submit" className="w-full">Create workspace</Button>
      </form>
      <p className="mt-4 text-center text-sm">Already registered? <Link to="/login" className={link}>Log in</Link></p>
    </AuthShell>
  );
}

export function ForgotPassword() {
  const { resetPassword, emailTaken } = useApp();
  const toast = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const first = useForm({ email: '' }, (v) => {
    if (!isEmail(v.email)) return { email: 'Enter a valid email.' };
    return emailTaken(v.email) ? {} : { email: 'No account uses this email.' };
  });
  const second = useForm({ password: '' }, (v) => (v.password.length < 6 ? { password: 'Use at least 6 characters.' } : {}));

  return (
    <AuthShell title="Reset password">
      <p className="mb-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">Demo mode: there is no mail server, so you can set a new password here directly.</p>
      {!email ? (
        <form key="email" noValidate className="space-y-3" onSubmit={first.submit((v) => setEmail(v.email))}>
          <Field label="Account email" error={first.errors.email}><input type="email" {...first.bind('email')} /></Field>
          <Button type="submit" className="w-full">Continue</Button>
        </form>
      ) : (
        <form key="password" noValidate className="space-y-3" onSubmit={second.submit((v) => {
          resetPassword(email, v.password);
          toast('Password updated. Please log in.');
          navigate('/login');
        })}>
          <Field label="New password" error={second.errors.password}><input type="password" autoComplete="new-password" {...second.bind('password')} /></Field>
          <Button type="submit" className="w-full">Set new password</Button>
        </form>
      )}
      <p className="mt-4 text-center text-sm"><Link to="/login" className={link}>Back to login</Link></p>
    </AuthShell>
  );
}
