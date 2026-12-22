/* eslint-disable no-undef */
// بند ۲۶ — داشبورد شخصی‌سازی‌شده: دبیر چیدمان کارت‌ها و بخش‌های صفحه‌ی خانه را تنظیم می‌کند
// (جابه‌جایی با کشیدن یا دکمه‌ها، پنهان/نمایش، عرض نیم‌ردیف/تمام‌ردیف، چیدمان‌های آماده).
// چیدمان برای هر دبیر در مرورگر ذخیره می‌شود (نسخه‌ی واقعی ← بک‌اند).
import React, { useLayoutEffect, useRef, useState } from 'react';
import { Icon } from './core.jsx';
import { Notify } from './ui.jsx';

export const WIDGETS = [
  { id: 'stats', l: 'آمار و شاخص‌ها', icon: 'chart-no-axes-column', size: 'full' },
  { id: 'actions', l: 'دسترسی سریع', icon: 'zap', size: 'full' },
  { id: 'tools', l: 'ابزارهای پیشرفته', icon: 'wand-sparkles', size: 'full' },
  { id: 'schedule', l: 'برنامه تدریس امروز', icon: 'calendar-clock', size: 'half' },
  { id: 'exams', l: 'برنامه امتحانی', icon: 'calendar-range', size: 'half' },
  { id: 'classes', l: 'کلاس‌های من', icon: 'graduation-cap', size: 'half' },
  { id: 'next', l: 'کارها و رویدادهای پیش‌رو', icon: 'list-checks', size: 'half' },
  { id: 'grades', l: 'خلاصه نمرات', icon: 'chart-column', size: 'half' },
  { id: 'homework', l: 'تکالیف در انتظار بررسی', icon: 'notebook-pen', size: 'half' },
  { id: 'notices', l: 'آخرین اعلان‌ها', icon: 'bell', size: 'half' },
  { id: 'questions', l: 'سؤالات چالشی دانش‌آموزان', icon: 'circle-help', size: 'half' },
];
const IDS = WIDGETS.map((w) => w.id);
const DEF_SIZE = Object.fromEntries(WIDGETS.map((w) => [w.id, w.size]));

export const PRESETS = [
  { id: 'default', l: 'پیش‌فرض', icon: 'layout-dashboard', order: IDS, hidden: [], size: {} },
  { id: 'grades', l: 'تمرکز بر نمرات', icon: 'chart-column', order: ['stats', 'grades', 'homework', 'classes', 'actions', 'notices'], hidden: ['tools', 'schedule', 'next', 'questions'], size: { grades: 'full' } },
  { id: 'plan', l: 'برنامه‌ریزی روز', icon: 'calendar-clock', order: ['schedule', 'next', 'actions', 'notices', 'homework'], hidden: ['stats', 'tools', 'classes', 'grades', 'questions'], size: { actions: 'full' } },
];

const KEY = () => 'mentora-dash:' + (DB.teacher && DB.teacher.nid);

/* هر چیدمانی (حتی قدیمی/خراب) به حالت معتبر برمی‌گردد؛ ویجت تازه اضافه‌شده خودکار آخر فهرست می‌آید */
export function normalize(l) {
  const order = (Array.isArray(l && l.order) ? l.order : []).filter((id, i, a) => IDS.includes(id) && a.indexOf(id) === i);
  IDS.forEach((id) => { if (!order.includes(id)) order.push(id); });
  const hidden = (Array.isArray(l && l.hidden) ? l.hidden : []).filter((id) => IDS.includes(id));
  const size = {};
  Object.entries((l && l.size) || {}).forEach(([k, v]) => { if (IDS.includes(k) && (v === 'half' || v === 'full') && v !== DEF_SIZE[k]) size[k] = v; });
  return { order, hidden, size };
}
export const loadLayout = () => { try { return normalize(JSON.parse(localStorage.getItem(KEY()))); } catch (e) { return normalize(null); } };
export const saveLayout = (l) => { try { localStorage.setItem(KEY(), JSON.stringify(l)); } catch (e) { /* حافظه پر است */ } };
export const fromPreset = (id) => { const p = PRESETS.find((x) => x.id === id) || PRESETS[0]; return normalize({ order: p.order, hidden: p.hidden, size: p.size }); };
export const isDefault = (l) => JSON.stringify(l) === JSON.stringify(fromPreset('default'));
export const sizeOf = (l, id) => l.size[id] || DEF_SIZE[id];

/* ——— درخواست ورود مستقیم به حالت ویرایش (از منو/خدمات) ——— */
let wantEdit = false;
export const Dash = { askEdit() { wantEdit = true; }, takeEdit() { const w = wantEdit; wantEdit = false; return w; } };

/* ——— انیمیشن نرم جابه‌جایی (FLIP) ——— */
function useFlip(ref, key) {
  const prev = useRef(new Map());
  useLayoutEffect(() => {
    const host = ref.current; if (!host) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const next = new Map();
    host.querySelectorAll(':scope > [data-w]').forEach((el) => {
      const r = el.getBoundingClientRect(); next.set(el.dataset.w, r);
      const o = prev.current.get(el.dataset.w);
      if (o && !reduce && (Math.abs(o.left - r.left) > 1 || Math.abs(o.top - r.top) > 1) && el.animate) {
        el.animate([{ transform: `translate(${o.left - r.left}px,${o.top - r.top}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
    });
    prev.current = next;
  }, [key]); // eslint-disable-line
}

/* ——— نوار ابزار حالت شخصی‌سازی ——— */
export function DashBar({ layout, onChange, onDone, onCancel }) {
  const ps = PRESETS.map((p) => ({ ...p, on: JSON.stringify(fromPreset(p.id)) === JSON.stringify(layout) }));
  return (
    <div className="dz-bar" role="region" aria-label="شخصی‌سازی داشبورد">
      <div className="dz-bar-t">
        <span className="dz-bar-ic"><Icon name="layout-dashboard" /></span>
        <div><b>شخصی‌سازی داشبورد</b><small>بخش‌ها را بکشید یا با دکمه‌ها جابه‌جا، پنهان یا تغییر عرض دهید.</small></div>
      </div>
      <div className="dz-presets" role="group" aria-label="چیدمان‌های آماده">
        {ps.map((p) => <button key={p.id} className={`chip${p.on ? ' on' : ''}`} onClick={() => onChange(fromPreset(p.id))}><Icon name={p.icon} />{p.l}</button>)}
      </div>
      <div className="dz-bar-a">
        <button className="btn o" onClick={onCancel}><Icon name="rotate-ccw" />لغو تغییرات</button>
        <button className="btn" onClick={onDone}><Icon name="check" />پایان و ذخیره</button>
      </div>
    </div>
  );
}

/* ——— شبکه‌ی ویجت‌ها ——— */
export function DashGrid({ layout, items, edit, onChange }) {
  const ref = useRef(null);
  const [drag, setDrag] = useState(null);
  const [over, setOver] = useState(null);
  const shown = layout.order.filter((id) => items[id] && !layout.hidden.includes(id));
  useFlip(ref, shown.join() + '|' + shown.map((id) => sizeOf(layout, id)).join() + edit);

  const move = (id, d) => {
    const i = shown.indexOf(id), j = i + d; if (j < 0 || j >= shown.length) return;
    const a = layout.order.indexOf(id), b = layout.order.indexOf(shown[j]);
    const order = [...layout.order]; order.splice(a, 1); order.splice(b, 0, id);
    onChange({ ...layout, order });
  };
  const drop = (to) => {
    if (!drag || drag === to) return;
    const order = layout.order.filter((x) => x !== drag);
    const ti = order.indexOf(to), fromBefore = layout.order.indexOf(drag) < layout.order.indexOf(to);
    order.splice(fromBefore ? ti + 1 : ti, 0, drag);
    onChange({ ...layout, order });
  };
  const hide = (id) => onChange({ ...layout, hidden: [...layout.hidden, id] });
  const show = (id) => onChange({ ...layout, hidden: layout.hidden.filter((x) => x !== id), order: [...layout.order.filter((x) => x !== id), id] });
  const resize = (id) => onChange({ ...layout, size: { ...layout.size, [id]: sizeOf(layout, id) === 'full' ? 'half' : 'full' } });
  const tray = layout.order.filter((id) => items[id] && layout.hidden.includes(id));

  return (
    <>
      <div ref={ref} className={`dz-grid${edit ? ' edit' : ''}`}>
        {shown.map((id, i) => {
          const it = items[id], sz = sizeOf(layout, id);
          return (
            <section key={id} data-w={id} aria-label={it.l}
              className={`dz-cell sz-${sz}${drag === id ? ' drag' : ''}${over === id && drag !== id ? ' over' : ''}`} style={{ '--i': i }}
              draggable={edit}
              onDragStart={edit ? (e) => { setDrag(id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', id); } : undefined}
              onDragEnd={() => { setDrag(null); setOver(null); }}
              onDragOver={edit ? (e) => { e.preventDefault(); if (over !== id) setOver(id); } : undefined}
              onDrop={edit ? (e) => { e.preventDefault(); drop(id); setDrag(null); setOver(null); } : undefined}>
              {edit ? (
                <div className="dz-head">
                  <span className="dz-grip" aria-hidden="true"><Icon name="grip-vertical" /></span>
                  <b><Icon name={it.icon} />{it.l}</b>
                  <span className="dz-ctl">
                    <button onClick={() => move(id, -1)} disabled={i === 0} aria-label={`بالاتر: ${it.l}`} title="بالاتر"><Icon name="arrow-up" /></button>
                    <button onClick={() => move(id, 1)} disabled={i === shown.length - 1} aria-label={`پایین‌تر: ${it.l}`} title="پایین‌تر"><Icon name="arrow-down" /></button>
                    <button onClick={() => resize(id)} aria-label={`تغییر عرض: ${it.l}`} title={sz === 'full' ? 'نیم‌ردیف' : 'تمام‌ردیف'}><Icon name={sz === 'full' ? 'columns-2' : 'rectangle-horizontal'} /></button>
                    <button className="x" onClick={() => hide(id)} aria-label={`پنهان کردن: ${it.l}`} title="پنهان"><Icon name="eye-off" /></button>
                  </span>
                </div>
              ) : null}
              <div className="dz-body" inert={edit || undefined}>{it.node}</div>
            </section>
          );
        })}
      </div>
      {edit ? (
        <div className="dz-tray">
          <h3><Icon name="eye-off" />بخش‌های پنهان<span className="badge">{tray.length.toLocaleString('fa')}</span></h3>
          {tray.length ? (
            <div className="dz-tray-l">
              {tray.map((id) => <button key={id} className="chip" onClick={() => show(id)}><Icon name="plus" />{items[id].l}</button>)}
            </div>
          ) : <p className="mu">همه‌ی بخش‌ها نمایش داده می‌شوند.</p>}
        </div>
      ) : null}
    </>
  );
}

export const notifySaved = () => Notify.push({ type: 'success', msg: 'چیدمان داشبورد ذخیره شد' });
