import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { WEEKDAYS_SHORT, WEEK_MON_FIRST } from "../lib/date.js";

/* ============================== layout ============================== */

export function Screen({ children, className = "" }) {
  return <div className={`px-4 pt-6 pb-6 rise-in ${className}`}>{children}</div>;
}

export function TopBar({ title, subtitle, onBack, trailing }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      {onBack && (
        <button onClick={onBack} aria-label="Back"
          className="w-9 h-9 shrink-0 rounded-full flex items-center justify-center bg-[var(--surface-container-high)] text-[var(--on-surface-variant)] card-tap">
          <ChevronLeft size={19} />
        </button>
      )}
      <div className="flex-1 min-w-0">
        {subtitle && <p className="text-xs font-medium uppercase tracking-wide text-[var(--on-surface-muted)]">{subtitle}</p>}
        <h1 className="text-2xl font-bold tracking-tight text-[var(--on-surface)] truncate">{title}</h1>
      </div>
      {trailing && <div className="flex items-center gap-2 shrink-0">{trailing}</div>}
    </div>
  );
}

export function Card({ children, className = "", onClick, style }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag onClick={onClick} style={style}
      className={`rounded-3xl bg-[var(--surface-container)] border border-[var(--outline-variant)] shadow-sm ${onClick ? "text-left w-full card-tap" : ""} ${className}`}>
      {children}
    </Tag>
  );
}

export function SectionHeader({ title, action }) {
  return (
    <div className="flex items-center justify-between mb-3 mt-1">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--on-surface-variant)]">{title}</h2>
      {action}
    </div>
  );
}

/* ============================== buttons ============================== */

const BTN_BASE = "inline-flex items-center justify-center gap-1.5 font-semibold rounded-2xl transition-transform active:scale-95 disabled:opacity-40 disabled:pointer-events-none";
const BTN_SIZE = { md: "px-4 py-3 text-sm", sm: "px-3 py-2 text-xs", lg: "py-3.5 text-[15px] w-full" };
const BTN_VARIANT = {
  primary: "text-[var(--on-primary)] bg-[var(--primary)]",
  tonal: "text-[var(--on-primary-container)] bg-[var(--primary-container)]",
  outline: "text-[var(--on-surface)] border border-[var(--outline)] bg-transparent",
  ghost: "text-[var(--on-surface-variant)] bg-transparent",
  danger: "text-white bg-[var(--danger)]",
  dangerTonal: "text-[var(--on-danger-container)] bg-[var(--danger-container)]",
};

export function Button({ children, variant = "primary", size = "md", className = "", ...rest }) {
  return (
    <button className={`${BTN_BASE} ${BTN_SIZE[size]} ${BTN_VARIANT[variant]} ${className}`} {...rest}>
      {children}
    </button>
  );
}

export function IconButton({ children, active, className = "", ...rest }) {
  return (
    <button
      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 card-tap ${active ? "bg-[var(--primary-container)] text-[var(--on-primary-container)]" : "bg-[var(--surface-container-high)] text-[var(--on-surface-variant)]"} ${className}`}
      {...rest}>
      {children}
    </button>
  );
}

export function FAB({ onClick, children, label }) {
  return (
    <button onClick={onClick} aria-label={label || "Add"}
      className="fixed z-40 rounded-2xl shadow-lg flex items-center justify-center gap-2 px-5 h-14 font-semibold text-sm text-[var(--on-primary)] bg-[var(--primary)] card-tap"
      style={{ right: "max(1rem, calc((100vw - 28rem)/2 + 1rem))", bottom: "calc(var(--nav-height) + 1.1rem + env(safe-area-inset-bottom))" }}>
      {children}
    </button>
  );
}

/* ============================== toggle / chip / segmented ============================== */

export function Toggle({ checked, onChange, label, description }) {
  const body = (
    <button type="button" onClick={() => onChange(!checked)} role="switch" aria-checked={checked}
      className="w-11 h-6 rounded-full relative shrink-0 transition-colors duration-200"
      style={{ backgroundColor: checked ? "var(--primary)" : "var(--outline)" }}>
      <span className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all duration-200" style={{ left: checked ? "22px" : "2px" }} />
    </button>
  );
  if (!label) return body;
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-[var(--on-surface)]">{label}</p>
        {description && <p className="text-xs text-[var(--on-surface-muted)] mt-0.5">{description}</p>}
      </div>
      {body}
    </div>
  );
}

export function Chip({ active, onClick, children, color }) {
  return (
    <button type="button" onClick={onClick}
      className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors ${active ? "text-white border-transparent" : "border-[var(--outline)] text-[var(--on-surface-variant)] bg-transparent"}`}
      style={active ? { backgroundColor: color || "var(--primary)" } : {}}>
      {children}
    </button>
  );
}

export function SegmentedControl({ options, value, onChange, color }) {
  return (
    <div className="flex gap-1.5 p-1 rounded-2xl bg-[var(--surface-container-high)]">
      {options.map(opt => (
        <button key={opt.value} onClick={() => onChange(opt.value)}
          className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-colors ${value === opt.value ? "text-white" : "text-[var(--on-surface-variant)]"}`}
          style={value === opt.value ? { backgroundColor: color || "var(--primary)" } : {}}>
          {opt.label}
        </button>
      ))}
    </div>
  );
}

/* ============================== form controls ============================== */

export function Field({ label, error, children, className = "" }) {
  return (
    <div className={className}>
      {label && <label className="text-xs font-medium uppercase tracking-wide mb-2 block text-[var(--on-surface-muted)]">{label}</label>}
      {children}
      {error && <p className="text-[var(--danger)] text-xs mt-1.5">{error}</p>}
    </div>
  );
}

const inputCls = "w-full px-3.5 py-2.5 rounded-xl text-sm outline-none border bg-[var(--surface-container-high)] border-[var(--outline)] text-[var(--on-surface)] placeholder-[var(--on-surface-muted)]";

export function TextInput(props) {
  return <input {...props} className={`${inputCls} ${props.className || ""}`} />;
}

export function TextArea(props) {
  return <textarea {...props} className={`${inputCls} resize-none ${props.className || ""}`} />;
}

export function Select({ children, ...rest }) {
  return <select {...rest} className={`${inputCls} ${rest.className || ""}`}>{children}</select>;
}

export function WeekdayPicker({ value, onChange, color }) {
  function toggle(d) {
    onChange(value.includes(d) ? value.filter(x => x !== d) : [...value, d].sort());
  }
  return (
    <div className="flex gap-1.5">
      {WEEK_MON_FIRST.map(d => (
        <button key={d} type="button" onClick={() => toggle(d)}
          className={`w-9 h-9 rounded-full text-xs font-semibold border transition-colors ${value.includes(d) ? "text-white border-transparent" : "border-[var(--outline)] text-[var(--on-surface-variant)]"}`}
          style={value.includes(d) ? { backgroundColor: color || "var(--primary)" } : {}}>
          {WEEKDAYS_SHORT[d]}
        </button>
      ))}
    </div>
  );
}

/* ============================== overlays ============================== */

export function Sheet({ open, onClose, title, children }) {
  return (
    <>
      <div onClick={onClose} aria-hidden
        className={`fixed inset-0 z-40 transition-opacity duration-300 ${open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        style={{ background: "var(--scrim)" }} />
      <div style={{ maxHeight: "88vh" }}
        className={`fixed left-0 right-0 bottom-0 mx-auto max-w-md rounded-t-3xl z-50 overflow-y-auto bg-[var(--surface)] transition-transform duration-300 ease-out ${open ? "translate-y-0" : "translate-y-full"}`}>
        <div className="sticky top-0 flex items-center justify-between px-5 pt-5 pb-3 bg-[var(--surface)]">
          <h2 className="text-lg font-semibold text-[var(--on-surface)]">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="w-8 h-8 rounded-full flex items-center justify-center bg-[var(--surface-container-high)] text-[var(--on-surface-variant)]">
            <X size={16} />
          </button>
        </div>
        <div className="px-5 pb-8 pt-1">{open && children}</div>
      </div>
    </>
  );
}

export function ConfirmDialog({ open, title, body, confirmLabel, onCancel, onConfirm, danger }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center px-6">
      <div onClick={onCancel} className="absolute inset-0" style={{ background: "var(--scrim)" }} />
      <div className="relative w-full max-w-xs rounded-3xl p-5 bg-[var(--surface)] scale-in">
        <p className="font-semibold text-base mb-1 text-[var(--on-surface)]">{title}</p>
        <p className="text-sm mb-4 text-[var(--on-surface-variant)]">{body}</p>
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={onCancel}>Cancel</Button>
          <Button variant={danger ? "danger" : "primary"} className="flex-1" onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}

/* ============================== misc ============================== */

export function EmptyState({ icon, title, body, action }) {
  return (
    <div className="text-center py-14 px-6">
      <div className="text-4xl mb-3">{icon}</div>
      <p className="font-semibold text-base mb-1 text-[var(--on-surface)]">{title}</p>
      <p className="text-sm text-[var(--on-surface-muted)]">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ProgressRing({ pct, size = 64, stroke = 7, color = "var(--primary)", trackColor = "var(--outline-variant)", children }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const offset = c - (c * Math.min(Math.max(pct, 0), 100)) / 100;
  return (
    <div style={{ width: size, height: size }} className="relative shrink-0">
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} fill="none" stroke={trackColor} />
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} fill="none" stroke={color}
          strokeLinecap="round" strokeDasharray={c} strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset .7s cubic-bezier(.22,1,.36,1)" }} />
      </svg>
      {children && <div className="absolute inset-0 flex items-center justify-center">{children}</div>}
    </div>
  );
}

export function ProgressBar({ pct, color = "var(--primary)", trackClass = "" }) {
  return (
    <div className={`h-2 rounded-full overflow-hidden bg-[var(--surface-container-high)] ${trackClass}`}>
      <div className="h-full rounded-full" style={{ width: `${Math.min(Math.max(pct, 0), 100)}%`, backgroundColor: color, transition: "width .6s ease" }} />
    </div>
  );
}

export function StatTile({ label, value, suffix, icon }) {
  return (
    <Card className="p-3.5">
      <p className="text-xs font-medium mb-1 flex items-center gap-1 text-[var(--on-surface-muted)]">{icon}{label}</p>
      <p className="text-2xl font-bold text-[var(--on-surface)]">{value}{suffix && <span className="text-sm font-medium ml-1">{suffix}</span>}</p>
    </Card>
  );
}

export function MonthNav({ label, onPrev, onNext }) {
  return (
    <div className="flex items-center justify-between mb-3">
      <button onClick={onPrev} className="text-[var(--on-surface-variant)] w-7 h-7 flex items-center justify-center"><ChevronLeft size={18} /></button>
      <p className="text-sm font-semibold text-[var(--on-surface)]">{label}</p>
      <button onClick={onNext} className="text-[var(--on-surface-variant)] w-7 h-7 flex items-center justify-center"><ChevronRight size={18} /></button>
    </div>
  );
}

export function DayNav({ label, onPrev, onNext, onToday, isToday }) {
  return (
    <div className="flex items-center gap-2 mb-5">
      <button onClick={onPrev} aria-label="Previous day" className="w-9 h-9 rounded-full flex items-center justify-center bg-[var(--surface-container-high)] text-[var(--on-surface-variant)] card-tap"><ChevronLeft size={17} /></button>
      <button onClick={onToday} className="flex-1 text-center py-2 rounded-2xl bg-[var(--surface-container-high)]">
        <span className="text-sm font-semibold text-[var(--on-surface)]">{label}</span>
        {!isToday && <span className="block text-[10px] font-medium text-[var(--primary)] mt-0.5">Tap for today</span>}
      </button>
      <button onClick={onNext} aria-label="Next day" className="w-9 h-9 rounded-full flex items-center justify-center bg-[var(--surface-container-high)] text-[var(--on-surface-variant)] card-tap"><ChevronRight size={17} /></button>
    </div>
  );
}

export function useDelayedFlag(active, ms = 900) {
  const [flag, setFlag] = useState(false);
  const timerRef = useRef(null);
  useEffect(() => {
    if (active) { timerRef.current = setTimeout(() => setFlag(true), ms); }
    else { clearTimeout(timerRef.current); setFlag(false); }
    return () => clearTimeout(timerRef.current);
  }, [active, ms]);
  return flag;
}
