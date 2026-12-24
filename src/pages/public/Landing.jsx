import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Bell, CalendarDays, GitBranch, Menu, ShieldCheck, UserCheck, X } from 'lucide-react';
import { Logo } from '../../components/ui';

const SECTIONS = [['features', 'Features'], ['how', 'How It Works']];
const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

const FEATURES = [
  [CalendarDays, 'Meeting commitments', 'Capture every promise where it is made and link it to its meeting.'],
  [UserCheck, 'Clear ownership', 'One owner, one deadline and a live status for each commitment.'],
  [GitBranch, 'Promise Chain', 'See which work depends on which, and what a delay puts at risk.'],
  [Bell, 'Timely alerts', 'Notifications for new, upcoming, overdue and renegotiated work.'],
  [BarChart3, 'Accountability analytics', 'Completion and on-time rates by person and team.'],
  [ShieldCheck, 'Role-based access', 'Focused dashboards for admins, managers and employees.'],
];
const STEPS = [
  ['Meet', 'Schedule the meeting and invite your team.'],
  ['Commit', 'Record who promised what, and by when.'],
  ['Track', 'Owners post progress; managers handle extension requests.'],
  ['Deliver', 'Review completion trends and improve follow-through.'],
];

const primary = 'rounded-lg bg-navy-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-800';
const secondary = 'rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold hover:bg-slate-50';

export default function Landing() {
  const [menu, setMenu] = useState(false);
  const links = SECTIONS.map(([id, label]) => (
    <button key={id} type="button" className="text-left text-sm font-medium text-slate-600 hover:text-navy-700"
      onClick={() => { go(id); setMenu(false); }}>{label}</button>
  ));

  return (
    <div className="bg-white">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Logo />
          <nav className="hidden gap-8 md:flex">{links}</nav>
          <div className="hidden gap-2 md:flex">
            <Link to="/login" className={secondary}>Login</Link>
            <Link to="/register" className={primary}>Get Started</Link>
          </div>
          <button type="button" className="md:hidden" aria-label="Toggle menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
            {menu ? <X /> : <Menu />}
          </button>
        </div>
        {menu && (
          <div className="flex flex-col gap-3 border-t border-slate-200 p-4 md:hidden">
            {links}
            <Link to="/login" className={secondary}>Login</Link>
            <Link to="/register" className={primary}>Get Started</Link>
          </div>
        )}
      </header>

      <section className="bg-gradient-to-b from-navy-900 to-navy-700 px-4 py-20 text-center text-white">
        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-sky-300">Workplace commitment management</p>
        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-tight sm:text-6xl">Every Promise Deserves to Be Kept.</h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-300">Turn meeting promises into owned, dated and trackable commitments, and see delays before they spread.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/register" className="rounded-lg bg-white px-6 py-3 font-semibold text-navy-900 hover:bg-slate-100">Get Started</Link>
          <Link to="/login" className="rounded-lg border border-white/40 px-6 py-3 font-semibold hover:bg-white/10">Login</Link>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-16">
        <h2 className="mb-10 text-center text-3xl font-bold text-navy-900">Features</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(([Icon, title, text]) => (
            <div key={title} className="card">
              <Icon className="mb-3 text-navy-600" />
              <h3 className="font-bold">{title}</h3>
              <p className="mt-1 text-sm text-slate-500">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how" className="scroll-mt-16 bg-slate-100 px-4 py-16">
        <h2 className="mb-10 text-center text-3xl font-bold text-navy-900">How It Works</h2>
        <ol className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="card">
              <span className="mb-3 flex size-9 items-center justify-center rounded-full bg-navy-700 font-bold text-white">{i + 1}</span>
              <h3 className="font-bold">{title}</h3>
              <p className="mt-1 text-sm text-slate-500">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <footer className="bg-navy-900 px-4 py-10 text-slate-400">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 text-center">
          <div className="flex flex-col items-center"><Logo light /><p className="mt-2 text-sm">Every Promise Deserves to Be Kept.</p></div>
          <p className="w-full border-t border-white/10 pt-4 text-xs">© {new Date().getFullYear()} PromiseTrack.</p>
        </div>
      </footer>
    </div>
  );
}
