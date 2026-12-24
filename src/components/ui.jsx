import { cloneElement, useEffect, useId, useState } from 'react';
import { Search, ShieldCheck, X } from 'lucide-react';
import { STATUS_COLORS } from '../utils/helpers';

const VARIANTS = {
  primary: 'bg-navy-700 text-white hover:bg-navy-800',
  secondary: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  success: 'bg-emerald-600 text-white hover:bg-emerald-700',
};

export function Button({ variant = 'primary', className = '', type = 'button', ...props }) {
  return (
    <button type={type} {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${VARIANTS[variant]} ${className}`} />
  );
}

export const IconButton = ({ label, icon: Icon, ...props }) => (
  <button type="button" aria-label={label} title={label} {...props}
    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-navy-700">
    <Icon size={16} />
  </button>
);

export function Logo({ light }) {
  return (
    <span className={`flex items-center gap-2 text-lg font-extrabold ${light ? 'text-white' : 'text-navy-900'}`}>
      <ShieldCheck className={light ? 'text-sky-300' : 'text-navy-600'} /> PromiseTrack
    </span>
  );
}

export const PageHeader = ({ title, subtitle, children }) => (
  <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
    <div>
      <h1 className="text-2xl font-bold text-navy-900">{title}</h1>
      {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
    </div>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
);

export const StatCard = ({ label, value, icon: Icon, tone = 'bg-navy-50 text-navy-700' }) => (
  <div className="card flex items-center justify-between !p-4">
    <div>
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="text-2xl font-bold text-navy-900">{value}</p>
    </div>
    <span className={`rounded-xl p-2.5 ${tone}`}><Icon size={20} /></span>
  </div>
);

export const StatusBadge = ({ status }) => (
  <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
    <span className="size-2 rounded-full" style={{ background: STATUS_COLORS[status] ?? (status === 'Approved' ? '#059669' : '#dc2626') }} />
    {status}
  </span>
);

export const Progress = ({ value }) => (
  <div className="flex items-center gap-2">
    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
      <div className="h-full rounded-full bg-navy-600" style={{ width: `${value}%` }} />
    </div>
    <span className="w-9 text-right text-xs text-slate-500">{value}%</span>
  </div>
);

export const Empty = ({ text }) => (
  <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">{text}</p>
);

export function Field({ label, error, children }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">{label}</label>
      {cloneElement(children, { id, 'aria-invalid': !!error })}
      {error && <p role="alert" className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export const SearchBar = ({ value, onChange, placeholder = 'Search…' }) => (
  <div className="relative min-w-48 flex-1">
    <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
    <input className="input !pl-9" aria-label={placeholder} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
  </div>
);

export const Select = ({ label, value, onChange, options, all }) => (
  <select className="input !w-auto" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
    {all && <option value="">{all}</option>}
    {options.map((o) => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
  </select>
);

export function Modal({ title, onClose, children, drawer }) {
  const [closing, setClosing] = useState(false);
  const dismiss = () => { setClosing(true); setTimeout(onClose, 150); };
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && dismiss();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className={`fixed inset-0 z-50 flex bg-navy-900/60 transition-opacity ${drawer ? 'justify-end' : 'items-end justify-center sm:items-center sm:p-4'} ${closing ? 'opacity-0' : ''}`} onMouseDown={(e) => e.target === e.currentTarget && dismiss()}>
      <div role="dialog" aria-modal="true" aria-label={title} className={`w-full max-w-lg overflow-y-auto bg-white p-5 shadow-xl ${drawer ? 'drawer-in h-full' : 'pop-in max-h-[92vh] rounded-t-2xl sm:rounded-2xl'}`}>
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 className="text-lg font-bold text-navy-900">{title}</h2>
          <IconButton label="Close" icon={X} onClick={dismiss} />
        </div>
        {children}
      </div>
    </div>
  );
}

export const Confirm = ({ title, message, onConfirm, onClose }) => (
  <Modal title={title} onClose={onClose}>
    <p className="mb-5 text-sm text-slate-600">{message}</p>
    <div className="flex justify-end gap-2">
      <Button variant="secondary" onClick={onClose}>Cancel</Button>
      <Button variant="danger" onClick={() => { onConfirm(); onClose(); }}>Delete</Button>
    </div>
  </Modal>
);

/** Small form state helper with validation on submit. */
export function useForm(initial, validate) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const bind = (name) => ({
    name,
    className: 'input',
    value: values[name] ?? '',
    onChange: (e) => setValues((v) => ({ ...v, [name]: e.target.value })),
  });
  const submit = (onValid) => (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (!Object.keys(found).length) onValid(values);
  };
  return { values, setValues, errors, bind, submit };
}

export const FormActions = ({ onClose, label = 'Save' }) => (
  <div className="flex justify-end gap-2 pt-2">
    <Button variant="secondary" onClick={onClose}>Cancel</Button>
    <Button type="submit">{label}</Button>
  </div>
);
