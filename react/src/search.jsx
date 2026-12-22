/* eslint-disable no-undef */
// جست‌وجوی سراسری: کلاس‌ها، دانش‌آموزان، نمرات و تکالیف (زیر همان کادر جست‌وجوی هدر)
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon, fa, norm, isTeacher, subjectOf, examDate } from './core.jsx';
import { Modals } from './modals.jsx';

const hl = (text, tokens) => {
  const n = norm(text);
  const hits = [];
  tokens.forEach((t) => { if (!t) return; let i = n.indexOf(t); while (i >= 0) { hits.push([i, i + t.length]); i = n.indexOf(t, i + t.length); } });
  if (!hits.length) return text;
  hits.sort((a, b) => a[0] - b[0]);
  const m = []; hits.forEach((h) => { const l = m[m.length - 1]; if (l && h[0] <= l[1]) l[1] = Math.max(l[1], h[1]); else m.push([...h]); });
  const out = []; let p = 0;
  m.forEach(([a, b], i) => { if (a > p) out.push(text.slice(p, a)); out.push(<mark key={i}>{text.slice(a, b)}</mark>); p = b; });
  if (p < text.length) out.push(text.slice(p));
  return out;
};

const fmtAvg = (v) => (v == null ? '—' : fa(v.toFixed(1)));

export function buildResults(q) {
  const tokens = norm(q).split(/\s+/).filter(Boolean);
  if (!tokens.length) return { tokens, groups: [] };
  const all = (hay) => tokens.every((t) => norm(hay).includes(t));
  const G = { classes: [], students: [], grades: [], homework: [] };
  DB.classes.forEach((c) => {
    if (all(`${c.name} ${c.code} ${subjectOf(c)}`)) G.classes.push({ k: 'c' + c.id, ic: 'graduation-cap', t: c.name, s: `${fa(c.students.length)} دانش‌آموز · کد ${c.code} · میانگین ${fmtAvg(cAvg(c))}`, run: () => { Class.tab = 'overview'; App.go('class', c.id); } });
    c.students.forEach((s) => {
      if (all(`${s.name} ${s.nid} ${s.parent.name} ${c.name}`)) G.students.push({ k: 's' + s.id, ic: 'user-round', t: s.name, s: `${c.name} · میانگین ${fmtAvg(sAvg(s))}`, run: () => App.go('student', s.id) });
      c.exams.forEach((x) => {
        const v = s.grades[x]; if (v == null) return;
        // نمرات: حداقل یک واژه باید با عنوان آزمون یا خود نمره بخورد (تا با جست‌وجوی نام، فهرست پر نشود)
        const own = `${x} ${v} نمره`;
        if (tokens.some((t) => norm(own).includes(t)) && all(`${own} ${s.name} ${c.name}`))
          G.grades.push({ k: `g${s.id}${x}`, ic: 'chart-column', t: `${s.name} — ${fa(v)}`, s: `${x} · ${c.name} · ${examDate(c, x)}`, run: () => { Grades.cid = c.id; App.go('grades', c.id); } });
      });
    });
    c.homework.forEach((h) => { if (all(`${h.title} ${c.name} ${h.due} تکلیف`)) G.homework.push({ k: 'h' + h.id, ic: 'notebook-pen', t: h.title, s: `${c.name} · مهلت ${h.due}`, run: () => { Class.tab = 'homework'; App.go('class', c.id); } }); });
  });
  const L = { classes: 'کلاس‌ها', students: 'دانش‌آموزان', grades: 'نمرات', homework: 'تکالیف' };
  return { tokens, groups: Object.keys(G).filter((k) => G[k].length).map((k) => ({ key: k, label: L[k], total: G[k].length, items: G[k].slice(0, 4) })) };
}

const quick = () => [
  { k: 'q1', ic: 'square-pen', t: 'ثبت نمره', s: 'پنجره‌ی ثبت سریع', run: () => Modals.open('grade', {}) },
  { k: 'q2', ic: 'user-plus', t: 'افزودن دانش‌آموز', s: 'درخواست به مدیر مدرسه', run: () => Modals.open('addStudent', {}) },
  { k: 'q3', ic: 'table-2', t: 'مرور و فیلتر اطلاعات', s: 'جدول‌ها با فیلتر و مرتب‌سازی', run: () => App.go('records') },
  ...DB.classes.slice(0, 3).map((c) => ({ k: 'qc' + c.id, ic: 'graduation-cap', t: c.name, s: 'رفتن به کلاس', run: () => { Class.tab = 'overview'; App.go('class', c.id); } })),
];

export const SearchBus = { close: () => {} };

export function GlobalSearch() {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const [rect, setRect] = useState(null);
  const box = useRef(null);
  const inp = useRef(null);
  const noop = App.defQ;

  const usable = () => isTeacher() && inp.current && (!inp.current.oninput || inp.current.oninput === noop);
  const place = () => { const l = inp.current && inp.current.closest('.search'); if (l) { const r = l.getBoundingClientRect(); setRect({ top: r.bottom + 8, right: r.right, width: r.width }); } };

  useEffect(() => {
    inp.current = document.getElementById('q');
    const el = inp.current; if (!el) return undefined;
    const onIn = () => { if (!usable()) return setOpen(false); setQ(el.value); setIdx(0); place(); setOpen(true); };
    const onFocus = () => { if (!usable()) return; setQ(el.value); place(); setOpen(true); };
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); el.blur(); } };
    const onDoc = (e) => { if (!box.current?.contains(e.target) && !el.closest('.search')?.contains(e.target)) setOpen(false); };
    const hot = (e) => {
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) {
        if (!usable() || $('#app').hidden) return; e.preventDefault(); el.focus(); el.select();
      }
    };
    el.addEventListener('input', onIn); el.addEventListener('focus', onFocus); el.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDoc); document.addEventListener('keydown', hot); window.addEventListener('resize', place);
    el.placeholder = 'جستجو در کلاس‌ها، دانش‌آموزان، نمرات…';
    SearchBus.close = () => { setOpen(false); setQ(''); if (el) el.placeholder = 'جستجو در کلاس‌ها، دانش‌آموزان، نمرات…'; };
    return () => { el.removeEventListener('input', onIn); el.removeEventListener('focus', onFocus); el.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', hot); window.removeEventListener('resize', place); };
  }, []);

  const res = useMemo(() => (open ? buildResults(q) : { tokens: [], groups: [] }), [q, open]);
  const flat = useMemo(() => (res.tokens.length ? res.groups.flatMap((g) => g.items) : quick()), [res, open]);

  useEffect(() => {
    if (!open) return undefined;
    const el = inp.current;
    const kd = (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => (i + 1) % Math.max(flat.length, 1)); }
      if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => (i - 1 + flat.length) % Math.max(flat.length, 1)); }
      if (e.key === 'Enter' && flat[idx]) { e.preventDefault(); pick(flat[idx]); }
    };
    el.addEventListener('keydown', kd);
    return () => el.removeEventListener('keydown', kd);
  }, [open, flat, idx]);

  const pick = (it) => { setOpen(false); inp.current.value = ''; setQ(''); inp.current.blur(); it.run(); };
  if (!open || !rect) return null;
  let n = -1;
  return createPortal(
    <div className="rx-search" ref={box} style={{ top: rect.top, left: Math.max(8, rect.right - Math.min(Math.max(rect.width, 380), window.innerWidth - 16)), width: Math.min(Math.max(rect.width, 380), window.innerWidth - 16) }} role="listbox">
      {!res.tokens.length ? (
        <>
          <div className="rx-s-g"><Icon name="zap" />دسترسی سریع</div>
          {quick().map((it) => { n++; const i = n; return <Row key={it.k} it={it} on={i === idx} hover={() => setIdx(i)} pick={pick} tokens={[]} />; })}
          <div className="rx-s-foot"><kbd>/</kbd> یا <kbd>Ctrl K</kbd> برای جست‌وجو · <kbd>↑</kbd><kbd>↓</kbd> حرکت · <kbd>Enter</kbd> باز کردن</div>
        </>
      ) : !res.groups.length ? (
        <div className="rx-s-empty"><Icon name="search-x" /><b>نتیجه‌ای پیدا نشد</b><span>نام دانش‌آموز، کلاس، آزمون یا یک نمره را امتحان کنید.</span></div>
      ) : res.groups.map((g) => (
        <div key={g.key}>
          <div className="rx-s-g">{g.label}<em>{fa(g.total)}</em></div>
          {g.items.map((it) => { n++; const i = n; return <Row key={it.k} it={it} on={i === idx} hover={() => setIdx(i)} pick={pick} tokens={res.tokens} />; })}
          {g.total > g.items.length ? <div className="rx-s-more">و {fa(g.total - g.items.length)} مورد دیگر — عبارت را دقیق‌تر کنید</div> : null}
        </div>
      ))}
    </div>, document.body);
}
const Row = ({ it, on, hover, pick, tokens }) => (
  <button className={`rx-s-i${on ? ' on' : ''}`} role="option" aria-selected={on} onMouseEnter={hover} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(it)}>
    <span className="it"><Icon name={it.ic} /></span>
    <span className="rx-s-t"><b>{hl(it.t, tokens)}</b><small>{hl(it.s, tokens)}</small></span>
    <Icon name="corner-down-left" className="rx-s-go" />
  </button>
);
