/* eslint-disable no-undef */
// کامپوننت‌های مشترک: اعلان، پنجره، فرم، منو، جدول، فیلتر، عدد متحرک
import React, { useEffect, useLayoutEffect, useRef, useState, useCallback, useMemo, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { Icon, fa, norm } from './core.jsx';

/* ═════════ اعلان‌های زنده (Toast) ═════════ */
let toasts = [];
const tsubs = new Set();
let tid = 0;
const emit = () => tsubs.forEach((f) => f());
const META = {
  success: { icon: 'check', title: 'انجام شد' },
  error: { icon: 'triangle-alert', title: 'خطا' },
  reminder: { icon: 'bell-ring', title: 'یادآوری' },
  info: { icon: 'info', title: 'اطلاع' },
};
export const Notify = {
  push({ type = 'info', title, msg, dur = 3600, action }) {
    // پیام تکراری پشت‌سرهم دوباره ساخته نمی‌شود
    const dup = toasts.find((t) => t.msg === msg && t.type === type);
    if (dup) { dup.n = (dup.n || 1) + 1; dup.k = ++tid; emit(); return dup.id; }
    const t = { id: ++tid, k: tid, type, title: title || META[type].title, msg, dur, action };
    toasts = [...toasts, t].slice(-4);
    emit();
    return t.id;
  },
  close(id) { toasts = toasts.filter((t) => t.id !== id); emit(); },
};
const ERR = /خطا|معتبر نیست|نامعتبر|را وارد کنید|قبلاً|پر است|تشخیص داده نشد|پشتیبانی نمی|نشده است|نمره‌ای ثبت نشده|ابتدا|هنوز|ندارد/;
const REM = /یادآوری|مهلت/;
const OK = /شد|ثبت|ذخیره|ارسال|ساخته|دریافت|انتخاب|پوسته|وارد شد|پاک|حذف|لغو|ویرایش/;
export const classify = (m) => (ERR.test(m) ? 'error' : REM.test(m) ? 'reminder' : OK.test(m) ? 'success' : 'info');

function ToastItem({ t }) {
  const [paused, setPaused] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const left = useRef(t.dur);
  const start = useRef(0);
  const close = useCallback(() => { setLeaving(true); setTimeout(() => Notify.close(t.id), 180); }, [t.id]);
  useEffect(() => {
    left.current = t.dur; setLeaving(false);
  }, [t.k, t.dur]);
  useEffect(() => {
    if (paused || !t.dur) return undefined;
    start.current = Date.now();
    const h = setTimeout(close, left.current);
    return () => { clearTimeout(h); left.current -= Date.now() - start.current; };
  }, [paused, t.k, t.dur, close]);
  const m = META[t.type];
  return (
    <div className={`rx-toast ${t.type}${leaving ? ' out' : ''}`} role={t.type === 'error' ? 'alert' : 'status'}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <span className="rx-t-ic"><Icon name={m.icon} /></span>
      <div className="rx-t-b">
        <b>{t.title}{t.n > 1 ? <em>{fa(t.n)}</em> : null}</b>
        <span>{t.msg}</span>
        {t.action ? <button className="rx-t-act" onClick={() => { t.action.run(); close(); }}>{t.action.label}</button> : null}
      </div>
      <button className="rx-t-x" onClick={close} aria-label="بستن"><Icon name="x" /></button>
      {t.dur ? <i className="rx-t-bar" key={t.k} style={{ animationDuration: t.dur + 'ms', animationPlayState: paused ? 'paused' : 'running' }} /> : null}
    </div>
  );
}
export function ToastHost() {
  const list = useSyncExternalStore((cb) => { tsubs.add(cb); return () => tsubs.delete(cb); }, () => toasts);
  return createPortal(<div className="rx-toasts" aria-live="polite">{list.map((t) => <ToastItem key={t.id} t={t} />)}</div>, document.body);
}

/* ═════════ پنجره ═════════ */
export function Modal({ title, icon, onClose, children, foot, wide }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  const close = useCallback(() => { setOn(false); setTimeout(onClose, 160); }, [onClose]);
  useEffect(() => {
    const r = requestAnimationFrame(() => setOn(true));
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const first = ref.current && ref.current.querySelector('input:not([disabled]),select,textarea');
    const f = setTimeout(() => first && first.focus({ preventScroll: true }), 120);
    const kd = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); close(); }
      if (e.key === 'Tab' && ref.current) {
        const els = [...ref.current.querySelectorAll('button,input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter((x) => !x.disabled && x.offsetParent);
        if (!els.length) return;
        const a = els[0], z = els[els.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    };
    document.addEventListener('keydown', kd, true);
    return () => { cancelAnimationFrame(r); clearTimeout(f); document.body.style.overflow = prev; document.removeEventListener('keydown', kd, true); };
  }, [close]);
  return createPortal(
    <div className={`rx-bg${on ? ' on' : ''}`} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className={`rx-modal${wide ? ' wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <div className="rx-m-h">
          <b>{icon ? <Icon name={icon} /> : null}{title}</b>
          <button className="ic" onClick={close} aria-label="بستن"><Icon name="x" /></button>
        </div>
        <div className="rx-m-b">{children}</div>
        {foot ? <div className="rx-m-f">{foot}</div> : null}
      </div>
    </div>, document.body);
}

/* ═════════ فرم ═════════ */
export function Field({ label, error, hint, children, className = '' }) {
  return (
    <div className={`field rx-field ${error ? 'err' : ''} ${className}`}>
      {label ? <label>{label}</label> : null}
      {children}
      {error ? <span className="fe"><Icon name="circle-alert" />{error}</span> : hint ? <span className="fh">{hint}</span> : null}
    </div>
  );
}
export const Select = ({ value, onChange, options, ...r }) => (
  <select value={value} onChange={(e) => onChange(e.target.value)} {...r}>
    {options.map((o) => <option key={o.v ?? o} value={o.v ?? o}>{o.l ?? o}</option>)}
  </select>
);

/* ═════════ منوی بازشو ═════════ */
export function ActionMenu({ items, label = 'گزینه‌ها', icon = 'ellipsis', className = '', children }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const btn = useRef(null), box = useRef(null);
  const toggle = (e) => {
    e.stopPropagation();
    if (open) return setOpen(false);
    const r = btn.current.getBoundingClientRect();
    setPos({ top: r.bottom + 6, right: Math.max(8, window.innerWidth - r.right), up: r.bottom + 230 > window.innerHeight, bottom: window.innerHeight - r.top + 6 });
    setOpen(true);
  };
  useEffect(() => {
    if (!open) return undefined;
    const off = (e) => { if (!box.current?.contains(e.target) && !btn.current?.contains(e.target)) setOpen(false); };
    const kd = (e) => {
      if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const els = [...box.current.querySelectorAll('button')], i = els.indexOf(document.activeElement);
        els[(i + (e.key === 'ArrowDown' ? 1 : -1) + els.length) % els.length].focus();
      }
    };
    const sc = () => setOpen(false);
    document.addEventListener('mousedown', off); document.addEventListener('keydown', kd); window.addEventListener('scroll', sc, true); window.addEventListener('resize', sc);
    setTimeout(() => box.current?.querySelector('button')?.focus(), 30);
    return () => { document.removeEventListener('mousedown', off); document.removeEventListener('keydown', kd); window.removeEventListener('scroll', sc, true); window.removeEventListener('resize', sc); };
  }, [open]);
  return (
    <>
      <button ref={btn} className={`ic sm rx-more ${className}`} onClick={toggle} aria-label={label} aria-haspopup="menu" aria-expanded={open}>
        {children || <Icon name={icon} />}
      </button>
      {open ? createPortal(
        <div ref={box} role="menu" className={`rx-menu${pos.up ? ' up' : ''}`} style={{ insetInlineEnd: 'auto', right: pos.right, top: pos.up ? 'auto' : pos.top, bottom: pos.up ? pos.bottom : 'auto' }}>
          {items.map((it, i) => it === '-' ? <hr key={i} /> : (
            <button key={i} role="menuitem" className={it.danger ? 'dg' : ''} onClick={(e) => { e.stopPropagation(); setOpen(false); it.run(); }}>
              {it.icon ? <Icon name={it.icon} /> : null}{it.label}
            </button>
          ))}
        </div>, document.body) : null}
    </>
  );
}

/* ═════════ عدد متحرک ═════════ */
const reduce = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export function Num({ value, dec = 0, suffix = '' }) {
  const [shown, setShown] = useState(value ?? 0);
  const [flash, setFlash] = useState(0);
  const prev = useRef(value);
  useEffect(() => {
    const from = prev.current ?? 0, to = value ?? 0;
    if (from === to || reduce()) { setShown(to); prev.current = value; return undefined; }
    setFlash((f) => f + 1);
    let raf; const t0 = performance.now(), D = 650;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3);
      setShown(from + (to - from) * e);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step); prev.current = value;
    return () => cancelAnimationFrame(raf);
  }, [value]);
  if (value == null) return <span>—</span>;
  return <span key={flash} className={flash ? 'rx-flash' : ''}>{fa(Number(shown).toFixed(dec))}{suffix}</span>;
}

/* ═════════ جدول هوشمند (مرتب‌سازی) ═════════ */
const cmp = (a, b) => {
  if (a == null && b == null) return 0;
  if (a == null) return 1; if (b == null) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), 'fa');
};
export function sortRows(rows, cols, sort) {
  const col = cols.find((c) => c.key === sort.key);
  if (!col || !col.sort) return rows;
  const dir = sort.dir === 'desc' ? -1 : 1;
  // مقدارهای خالی همیشه آخر می‌مانند
  return [...rows].sort((x, y) => {
    const a = col.sort(x), b = col.sort(y);
    if (a == null || b == null) return cmp(a, b);
    return cmp(a, b) * dir || cmp(x.__i ?? 0, y.__i ?? 0);
  });
}
export function DataTable({ cols, rows, sort, onSort, rowKey = (r) => r.id, onRow, empty = 'موردی پیدا نشد', foot, className = '', pager, numbered }) {
  // مرتب‌سازی روی همه‌ی ردیف‌ها، سپس برش صفحه (pager از usePager)
  const body = useMemo(() => {
    const all = sortRows(rows.map((r, i) => (r.__i === i ? r : Object.assign(r, { __i: i }))), cols, sort);
    const page = pager ? pager.slice(all) : all;
    if (numbered) page.forEach((r, i) => { r.__r = i; r.__n = (pager ? pager.from : 0) + i + 1; });
    return page;
  }, [rows, cols, sort, pager, numbered]);
  const th = (c) => {
    const on = sort.key === c.key;
    return (
      <th key={c.key} className={c.cls || ''} aria-sort={on ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
        {c.sort ? (
          <button className={`rx-th${on ? ' on' : ''}`} onClick={() => onSort({ key: c.key, dir: on && sort.dir === 'desc' ? 'asc' : on ? 'desc' : c.first || 'asc' })}>
            {c.label}<Icon name={on ? (sort.dir === 'asc' ? 'arrow-up' : 'arrow-down') : 'arrow-up-down'} />
          </button>
        ) : c.label}
      </th>
    );
  };
  return (
    <div className={`tbl rx-tbl ${className}`}>
      <table>
        <thead><tr>{cols.map(th)}</tr></thead>
        <tbody key={sort.key + sort.dir + (pager ? pager.page : '') + body.length}>
          {body.map((r, i) => (
            <tr key={rowKey(r)} className={onRow ? 'rx-clk' : ''} style={{ '--i': Math.min(i, 14) }} onClick={onRow ? () => onRow(r) : undefined}>
              {cols.map((c) => <td key={c.key} className={c.cls || ''}>{c.render(r)}</td>)}
            </tr>
          ))}
          {!body.length ? <tr><td colSpan={cols.length} className="rx-empty"><Icon name="search-x" />{empty}</td></tr> : null}
          {foot}
        </tbody>
      </table>
    </div>
  );
}
export const ScoreBadge = ({ v, onClick, title }) => {
  const t = v == null ? 'none' : 't-' + (v >= 17 ? 'g' : v >= 12 ? 'y' : 'r');
  const Tag = onClick ? 'button' : 'span';
  return <Tag className={`sc gr ${t}${onClick ? ' rx-sc-b' : ''}`} onClick={onClick} title={title}>{v == null ? '—' : fa(v)}</Tag>;
};

/* ═════════ نوار فیلتر پیشرفته ═════════ */
// def: [{type:'search'|'select'|'chips'|'date', key, label, options, ph}]
export function FilterBar({ def, value, onChange, total, shown, sortOptions, sort, onSort, extra }) {
  const [open, setOpen] = useState(false);
  const set = (k, v) => onChange({ ...value, [k]: v });
  const active = def.filter((d) => d.type !== 'search').filter((d) => (d.type === 'date' ? value[d.key + 'From'] || value[d.key + 'To'] : d.type === 'chips' ? value[d.key] && value[d.key] !== 'all' : value[d.key] && value[d.key] !== 'all')).length;
  const clear = () => onChange(Object.fromEntries(def.flatMap((d) => (d.type === 'date' ? [[d.key + 'From', ''], [d.key + 'To', '']] : [[d.key, d.type === 'search' ? '' : 'all']]))));
  const search = def.find((d) => d.type === 'search');
  return (
    <div className="card rx-filters">
      <div className="rx-f-top">
        {search ? (
          <label className="rx-f-search"><Icon name="search" />
            <input value={value[search.key]} onChange={(e) => set(search.key, e.target.value)} placeholder={search.ph || 'جستجو…'} />
            {value[search.key] ? <button onClick={() => set(search.key, '')} aria-label="پاک کردن"><Icon name="x" /></button> : null}
          </label>
        ) : null}
        <button className={`btn o rx-f-tg${open ? ' on' : ''}`} onClick={() => setOpen(!open)} aria-expanded={open}>
          <Icon name="list-filter" />فیلترها{active ? <em>{fa(active)}</em> : null}
        </button>
      </div>
      <div className={`rx-f-body${open ? ' open' : ''}`}><div>
        <div className="rx-f-grid">
          {def.filter((d) => d.type === 'select').map((d) => (
            <Field key={d.key} label={d.label}><Select value={value[d.key]} onChange={(v) => set(d.key, v)} options={d.options} /></Field>
          ))}
          {def.filter((d) => d.type === 'date').map((d) => (
            <React.Fragment key={d.key}>
              <Field label={`${d.label} — از`}><input inputMode="numeric" placeholder="۱۴۰۵/۰۸/۰۱" value={value[d.key + 'From']} onChange={(e) => set(d.key + 'From', e.target.value)} dir="ltr" /></Field>
              <Field label={`${d.label} — تا`}><input inputMode="numeric" placeholder="۱۴۰۵/۰۸/۳۰" value={value[d.key + 'To']} onChange={(e) => set(d.key + 'To', e.target.value)} dir="ltr" /></Field>
            </React.Fragment>
          ))}
        </div>
        {def.filter((d) => d.type === 'chips').map((d) => (
          <div key={d.key} className="rx-f-chips"><span className="mu">{d.label}</span>
            <div className="chips">{d.options.map((o) => <button key={o.v} className={`chip${(value[d.key] || 'all') === o.v ? ' on' : ''}`} onClick={() => set(d.key, o.v)}>{o.l}</button>)}</div>
          </div>
        ))}
      </div></div>
      <div className="rx-f-foot">
        <span className="mu">{fa(shown)} مورد از {fa(total)}{extra}</span>
        <span className="rx-f-act">
          {sortOptions ? (
            <label className="rx-f-sort"><Icon name="arrow-up-down" />
              <select value={sort.key} onChange={(e) => onSort({ key: e.target.value, dir: sortOptions.find((s) => s.v === e.target.value)?.first || 'asc' })} aria-label="مرتب‌سازی بر اساس">
                {sortOptions.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
              </select>
              <button onClick={() => onSort({ ...sort, dir: sort.dir === 'asc' ? 'desc' : 'asc' })} aria-label="جهت مرتب‌سازی"><Icon name={sort.dir === 'asc' ? 'arrow-up' : 'arrow-down'} /></button>
            </label>
          ) : null}
          {active || (search && value[search.key]) ? <button className="link rx-clr" onClick={clear}><Icon name="eraser" />پاک‌کردن فیلترها</button> : null}
        </span>
      </div>
    </div>
  );
}
export const emptyFilter = (def) => Object.fromEntries(def.flatMap((d) => (d.type === 'date' ? [[d.key + 'From', ''], [d.key + 'To', '']] : [[d.key, d.type === 'search' ? '' : 'all']])));
export { norm };
