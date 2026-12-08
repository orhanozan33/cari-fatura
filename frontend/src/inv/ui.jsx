import { ChevronDown, ChevronLeft, ChevronRight, Info } from "lucide-react";

export const Row = ({ icon: Icon, label, sub, meta, onClick, testId, danger }) => (
  <button onClick={onClick} className="flex min-h-[56px] w-full items-center gap-3 px-4 py-2 text-left transition-colors hover:bg-slate-50" data-testid={testId}>
    <Icon className={danger ? "h-5 w-5 shrink-0 text-red-700" : "h-5 w-5 shrink-0 text-[#1f3a5f]"} />
    <span className="min-w-0 flex-1">
      <span className={danger ? "block text-[15px] font-medium text-red-700" : "block text-[15px] font-medium text-slate-800"}>{label}</span>
      {sub && <span className="block text-xs text-slate-500">{sub}</span>}
    </span>
    {meta}
    {!danger && <ChevronRight className="h-5 w-5 shrink-0 text-slate-400" />}
  </button>
);

export const Toggle = ({ checked, onChange, testId, label }) => (
  <button role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} data-testid={testId} className="flex h-11 w-14 shrink-0 items-center justify-center">
    <span className={checked ? "flex h-7 w-12 items-center rounded-full bg-[#1f3a5f] px-0.5 transition-colors" : "flex h-7 w-12 items-center rounded-full bg-slate-300 px-0.5 transition-colors"}>
      <span className={checked ? "h-6 w-6 translate-x-5 rounded-full bg-white shadow transition-transform" : "h-6 w-6 rounded-full bg-white shadow transition-transform"} />
    </span>
  </button>
);

export const Note = ({ children, testId }) => (
  <p className="flex gap-2 rounded-xl border border-[#bae6fd] bg-[#f0f9ff] p-3 text-[13px] leading-relaxed text-[#075985]" data-testid={testId}>
    <Info className="mt-0.5 h-4 w-4 shrink-0" />
    <span>{children}</span>
  </p>
);

export const cx = (...a) => a.filter(Boolean).join(" ");

const VARIANTS = {
  primary: "bg-[#1f3a5f] text-white hover:bg-[#18304f] active:bg-[#132842] disabled:bg-slate-300 disabled:text-slate-500",
  outline: "border border-[#1f3a5f]/30 bg-white text-[#1f3a5f] hover:bg-[#e8eef6]",
  text: "text-[#1f3a5f] hover:bg-[#e8eef6]",
  danger: "border border-red-200 bg-white text-red-700 hover:bg-red-50",
};

export const Button = ({ variant = "primary", className, children, ...p }) => (
  <button
    className={cx(
      "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[10px] px-5 text-[15px] font-semibold transition-[background-color,transform,color] duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1f3a5f]/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:active:scale-100",
      VARIANTS[variant],
      className
    )}
    {...p}
  >
    {children}
  </button>
);

const TONES = {
  success: "bg-[#f0fdf4] text-[#166534] border-[#bbf7d0]",
  warning: "bg-[#fffbeb] text-[#92400e] border-[#fde68a]",
  info: "bg-[#f0f9ff] text-[#075985] border-[#bae6fd]",
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
  primary: "bg-[#e8eef6] text-[#1f3a5f] border-[#c9d6e8]",
};

export const Badge = ({ tone = "neutral", children, ...p }) => (
  <span className={cx("inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold", TONES[tone])} {...p}>
    {children}
  </span>
);

export const STATUS = {
  paid: { label: "Ödendi", tone: "success" },
  pending: { label: "Beklemede", tone: "warning" },
  cancelled: { label: "İptal", tone: "neutral" },
};
export const TYPE = {
  carili: { label: "Carili", tone: "primary" },
  pesin: { label: "Peşin", tone: "neutral" },
};

export const Card = ({ className, children, ...p }) => (
  <div className={cx("rounded-2xl border border-slate-200 bg-white", className)} {...p}>
    {children}
  </div>
);

export const inputCls =
  "h-12 w-full rounded-[10px] border border-slate-300 bg-white px-3.5 text-[15px] text-slate-900 placeholder:text-slate-400 transition-[border-color,box-shadow] focus:border-[#1f3a5f] focus:outline-none focus:ring-2 focus:ring-[#1f3a5f]/20";

export const Field = ({ label, error, id, children }) => (
  <label className="block" htmlFor={id}>
    <span className="mb-1.5 block text-[13px] font-medium text-slate-600">{label}</span>
    {children}
    {error && (
      <span className="mt-1.5 block text-[13px] text-red-700" data-testid={`${id}-error`}>
        {error}
      </span>
    )}
  </label>
);

export const Select = ({ id, value, onChange, options, ...p }) => (
  <div className="relative">
    <select id={id} data-testid={id} value={value} onChange={(e) => onChange(e.target.value)} className={cx(inputCls, "appearance-none pr-10")} {...p}>
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
  </div>
);

export const PageHeader = ({ title, subtitle, action }) => (
  <div className="flex items-end justify-between gap-3 px-5 pb-4 pt-7">
    <div className="min-w-0">
      <h1 className="text-[26px] font-bold leading-tight tracking-tight text-slate-900">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
    </div>
    {action}
  </div>
);

export const Chips = ({ options, value, onChange, testId }) => (
  <div className="flex gap-2 overflow-x-auto px-5 pb-4" role="tablist" data-testid={testId}>
    {options.map((o) => (
      <button
        key={o.value}
        role="tab"
        aria-selected={value === o.value}
        data-testid={`${testId}-${o.value}`}
        onClick={() => onChange(o.value)}
        className={cx(
          "h-10 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors",
          value === o.value ? "border-[#1f3a5f] bg-[#1f3a5f] text-white" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
        )}
      >
        {o.label}
      </button>
    ))}
  </div>
);

export const Empty = ({ icon: Icon, title, text, testId }) => (
  <div className="mx-5 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center" data-testid={testId}>
    <Icon className="mx-auto h-8 w-8 text-slate-400" />
    <p className="mt-3 font-semibold text-slate-800">{title}</p>
    <p className="mt-1 text-sm text-slate-500">{text}</p>
  </div>
);

export const Sheet = ({ title, onClose, children, footer, testId }) => (
  <div className="absolute inset-0 z-40 flex flex-col bg-[#f8fafc] animate-sheet" data-testid={testId}>
    <div className="flex h-14 shrink-0 items-center gap-1 border-b border-slate-200 bg-white px-2">
      <button
        onClick={onClose}
        aria-label="Geri"
        data-testid="sheet-back-button"
        className="flex h-11 w-11 items-center justify-center rounded-full text-slate-700 transition-colors hover:bg-slate-100"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <h2 className="truncate text-[17px] font-semibold text-slate-900">{title}</h2>
    </div>
    <div className="flex-1 overflow-y-auto">{children}</div>
    {footer && <div className="shrink-0 border-t border-slate-200 bg-white px-5 pb-5 pt-3">{footer}</div>}
  </div>
);

export const Section = ({ title, children, testId }) => (
  <section className="px-5 pb-6" data-testid={testId}>
    <h3 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</h3>
    <Card className="divide-y divide-slate-100 overflow-hidden">{children}</Card>
  </section>
);

export const initials = (name) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toLocaleUpperCase("tr-TR");
