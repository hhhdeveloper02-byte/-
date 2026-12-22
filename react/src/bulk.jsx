/* eslint-disable no-undef */
// عملیات گروهی: انتخاب چند دانش‌آموز (حتی از چند کلاس) و اجرای یک عملیات روی همه — با پیش‌نمایش و بازگردانی
import React, { useMemo, useState } from 'react';
import { Icon, fa, en, useStore, studentRows, notify, STATUS_FA, norm, todayJ, jStr, parseJ, Data } from './core.jsx';
import { Modal, Field, Select, ScoreBadge, Notify, Num } from './ui.jsx';
import { Hero, Avatar, Empty, DateField, dateOk } from './kit.jsx';
import { Planner, PRI } from './planner.js';

const todayAtt = () => (typeof todayStr === 'function' ? todayStr() : '');
const stKey = (r) => r.id;
const ST = [{ v: 'all', l: 'همه' }, { v: 'g', l: 'بالا' }, { v: 'y', l: 'متوسط' }, { v: 'r', l: 'پایین' }, { v: 'n', l: 'بدون نمره' }];

const ACTIONS = [
  { k: 'grade', icon: 'square-pen', l: 'ثبت نمره' },
  { k: 'att', icon: 'calendar-check', l: 'حضور و غیاب' },
  { k: 'msg', icon: 'send', l: 'پیام به والدین' },
  { k: 'note', icon: 'notebook-pen', l: 'یادداشت' },
  { k: 'hw', icon: 'clipboard-check', l: 'تأیید تکلیف' },
  { k: 'task', icon: 'list-checks', l: 'افزودن به کارها' },
  { k: 'csv', icon: 'download', l: 'خروجی Excel' },
];

/* ——— اجرای عملیات: هر کدام تابع بازگردانی برمی‌گرداند ——— */
const run = {
  grade(rows, f) {
    const prev = []; let changed = 0, skipped = 0;
    const added = new Set();
    rows.forEach(({ c, s }) => {
      const old = s.grades[f.exam];
      let v;
      if (f.mode === 'set') v = f.value;
      else { if (old == null) { skipped++; return; } v = Math.max(0, Math.min(20, Math.round((old + f.value) * 4) / 4)); }
      prev.push({ c, s, old, had: Object.prototype.hasOwnProperty.call(s.grades, f.exam), exams: c.exams.includes(f.exam) });
      Data.setGrade(c, s, f.exam, v, f.date);
      changed++;
    });
    return {
      msg: `نمره «${f.exam}» برای ${fa(changed)} نفر ثبت شد${skipped ? ` (${fa(skipped)} نفر بدون نمره قبلی رد شدند)` : ''}`,
      undo() { prev.forEach((p) => { if (p.had) p.s.grades[f.exam] = p.old; else delete p.s.grades[f.exam]; if (!p.exams) { const i = p.c.exams.indexOf(f.exam); const used = p.c.students.some((x) => x.grades[f.exam] != null); if (i > -1 && !used) p.c.exams.splice(i, 1); } }); notify(); },
    };
  },
  att(rows, f) {
    const d = todayAtt(), snap = new Map();
    const byC = new Map(); rows.forEach(({ c, s }) => { if (!byC.has(c)) byC.set(c, []); byC.get(c).push(s.id); });
    byC.forEach((ids, c) => {
      let e = c.attLog.find((l) => l.date === d);
      snap.set(c, e ? { had: true, absent: [...e.absent] } : { had: false });
      if (!e) { e = { date: d, absent: [] }; c.attLog.unshift(e); }
      if (f.state === 'absent') ids.forEach((id) => { if (!e.absent.includes(id)) e.absent.push(id); });
      else e.absent = e.absent.filter((id) => !ids.includes(id));
    });
    notify();
    return {
      msg: `${fa(rows.length)} نفر ${f.state === 'absent' ? 'غایب' : 'حاضر'} ثبت شد`,
      undo() { snap.forEach((sn, c) => { const i = c.attLog.findIndex((l) => l.date === d); if (!sn.had) { if (i > -1) c.attLog.splice(i, 1); } else if (i > -1) c.attLog[i].absent = sn.absent; }); notify(); },
    };
  },
  msg(rows, f) {
    const made = rows.map(({ s }) => { const m = { f: 'me', t: f.text.replace(/\{نام\}/g, s.name), d: 'اکنون' }; Comm.th('p' + s.id).push(m); return { s, m }; });
    notify();
    return { msg: `پیام برای والدین ${fa(made.length)} دانش‌آموز ارسال شد`, undo() { made.forEach(({ s, m }) => { const a = Comm.th('p' + s.id), i = a.indexOf(m); if (i > -1) a.splice(i, 1); }); notify(); } };
  },
  note(rows, f) {
    const made = rows.map(({ s }) => { const n = { d: todayAtt(), t: f.text }; s.notes.unshift(n); return { s, n }; });
    notify();
    return { msg: `یادداشت برای ${fa(made.length)} دانش‌آموز ثبت شد`, undo() { made.forEach(({ s, n }) => { const i = s.notes.indexOf(n); if (i > -1) s.notes.splice(i, 1); }); notify(); } };
  },
  hw(rows, f) {
    const prev = [];
    rows.forEach(({ c, s }) => { const h = c.homework.find((x) => x.title === f.title); if (!h) return; prev.push({ h, s, old: h.subs[s.id] }); h.subs[s.id] = { ai: h.subs[s.id]?.ai ?? null, ok: true }; });
    notify();
    return { msg: `تکلیف «${f.title}» برای ${fa(prev.length)} نفر تأیید شد`, undo() { prev.forEach((p) => { if (p.old) p.h.subs[p.s.id] = p.old; else delete p.h.subs[p.s.id]; }); notify(); } };
  },
  task(rows, f) {
    const ids = rows.map(({ s, c }) => Planner.addTask({ title: `${f.title} — ${s.name}`, pri: f.pri, due: parseJ(f.due), cid: c.id }));
    return { msg: `${fa(ids.length)} کار پیگیری ساخته شد`, undo() { ids.forEach((id) => Planner.delTask(id)); } };
  },
};

/* ——— پنجره‌ی هر عملیات ——— */
function ActModal({ kind, rows, close, onDone }) {
  const meta = ACTIONS.find((a) => a.k === kind);
  const exams = useMemo(() => [...new Set(rows.flatMap((r) => r.c.exams))], [rows]);
  const hws = useMemo(() => [...new Set(rows.flatMap((r) => r.c.homework.map((h) => h.title)))], [rows]);
  const [f, setF] = useState({ exam: exams.at(-1) || 'کوئیز ۲', mode: 'set', value: '', date: fa(jStr(todayJ())), state: 'absent', text: 'سلام، درباره‌ی وضعیت تحصیلی {نام} لازم است با شما هماهنگ شوم.', title: hws[0] || '', pri: 'mid', due: '' });
  const [err, setErr] = useState({});
  const set = (k, v) => setF((o) => ({ ...o, [k]: v }));
  const names = rows.slice(0, 4).map((r) => r.s.name.split(' ')[0]).join('، ');
  const num = parseFloat(en(String(f.value)).replace('٫', '.'));

  const submit = () => {
    const e = {};
    if (kind === 'grade') {
      if (!f.exam.trim()) e.exam = 'عنوان آزمون را وارد کنید';
      if (isNaN(num) || (f.mode === 'set' && (num < 0 || num > 20)) || (f.mode === 'add' && Math.abs(num) > 20)) e.value = f.mode === 'set' ? 'نمره باید بین ۰ تا ۲۰ باشد' : 'عدد معتبر وارد کنید (مثل +۱ یا −۲)';
      if (!dateOk(f.date)) e.date = 'تاریخ را مثل ۱۴۰۵/۰۸/۱۰ بنویسید';
    }
    if ((kind === 'msg' || kind === 'note') && !f.text.trim()) e.text = 'متن را وارد کنید';
    if (kind === 'hw' && !f.title) e.title = 'تکلیفی برای انتخاب نیست';
    if (kind === 'task') { if (!f.title.trim()) e.title = 'عنوان کار را وارد کنید'; if (!dateOk(f.due)) e.due = 'تاریخ نامعتبر است'; }
    setErr(e);
    if (Object.keys(e).length) return;
    const res = run[kind](rows, { ...f, value: num, exam: f.exam.trim() });
    onDone(kind, res);
    close();
  };

  return (
    <Modal title={meta.l} icon={meta.icon} onClose={close}
      foot={<><button className="btn o" onClick={close}>انصراف</button><button className="btn" onClick={submit}><Icon name="check" />اعمال روی {fa(rows.length)} نفر</button></>}>
      <div className="rx-note"><Icon name="users" /><span>{names}{rows.length > 4 ? ` و ${fa(rows.length - 4)} نفر دیگر` : ''}</span></div>

      {kind === 'grade' ? <>
        <Field label="آزمون" error={err.exam}><input list="rx-bx" value={f.exam} onChange={(e) => set('exam', e.target.value)} /><datalist id="rx-bx">{exams.map((x) => <option key={x} value={x} />)}</datalist></Field>
        <div className="rx-seg2">
          <button className={f.mode === 'set' ? 'on' : ''} onClick={() => set('mode', 'set')}><Icon name="equal" />نمره یکسان</button>
          <button className={f.mode === 'add' ? 'on' : ''} onClick={() => set('mode', 'add')}><Icon name="arrow-up-down" />افزایش / کاهش</button>
        </div>
        <Field label={f.mode === 'set' ? 'نمره (۰ تا ۲۰)' : 'تغییر نمره‌ی فعلی (مثل ۱ یا ‎−۰٫۵)'} error={err.value} hint={f.mode === 'add' ? 'فقط روی کسانی اعمال می‌شود که برای این آزمون نمره دارند؛ نتیجه بین ۰ تا ۲۰ می‌ماند.' : null}>
          <input inputMode="decimal" value={f.value} onChange={(e) => set('value', e.target.value)} placeholder={f.mode === 'set' ? '۱۵' : '+۱'} dir="ltr" />
        </Field>
        <DateField label="تاریخ آزمون" value={f.date} onChange={(v) => set('date', v)} error={err.date} quick={false} />
      </> : null}

      {kind === 'att' ? <div className="rx-seg2">
        <button className={f.state === 'absent' ? 'on' : ''} onClick={() => set('state', 'absent')}><Icon name="user-x" />ثبت غیبت امروز</button>
        <button className={f.state === 'present' ? 'on' : ''} onClick={() => set('state', 'present')}><Icon name="user-check" />ثبت حضور امروز</button>
      </div> : null}

      {kind === 'msg' || kind === 'note' ? <>
        <Field label={kind === 'msg' ? 'متن پیام' : 'متن یادداشت'} error={err.text} hint={kind === 'msg' ? 'با «{نام}» نام هر دانش‌آموز جایگزین می‌شود.' : null}>
          <textarea className="f-in" rows={4} value={f.text} onChange={(e) => set('text', e.target.value)} />
        </Field>
        {kind === 'msg' ? <div className="rx-quick">{['{نام} امروز در کلاس فعال بود. دست‌مریزاد.', 'لطفاً تکلیف {نام} را پیگیری کنید.', 'نمره‌ی اخیر {نام} نیاز به توجه دارد؛ ممنون می‌شوم تماس بگیرید.'].map((t) => <button key={t} className="chip" onClick={() => set('text', t)}>{t.slice(0, 26)}…</button>)}</div> : null}
      </> : null}

      {kind === 'hw' ? <Field label="تکلیف" error={err.title}><Select value={f.title} onChange={(v) => set('title', v)} options={hws.length ? hws : ['—']} /></Field> : null}

      {kind === 'task' ? <>
        <Field label="عنوان کار" error={err.title}><input value={f.title} onChange={(e) => set('title', e.target.value)} placeholder="مثلاً: پیگیری وضعیت درسی" /></Field>
        <Field label="اولویت"><Select value={f.pri} onChange={(v) => set('pri', v)} options={Object.entries(PRI).map(([v, p]) => ({ v, l: p.l }))} /></Field>
        <DateField label="مهلت (اختیاری)" value={f.due} onChange={(v) => set('due', v)} error={err.due} />
      </> : null}
    </Modal>
  );
}

export function Bulk() {
  useStore();
  const rows = studentRows();
  const [cls_, setCls] = useState('all');
  const [q, setQ] = useState('');
  const [st, setSt] = useState('all');
  const [sel, setSel] = useState(() => new Set());
  const [act, setAct] = useState(null);
  const [hist, setHist] = useState([]);

  const shown = rows.filter((r) => (cls_ === 'all' || String(r.c.id) === cls_) && (st === 'all' || r.st === st) && (!q || norm(r.s.name).includes(norm(q))));
  const picked = rows.filter((r) => sel.has(stKey(r)));
  const allOn = shown.length > 0 && shown.every((r) => sel.has(stKey(r)));
  const toggle = (r) => setSel((o) => { const n = new Set(o); n.has(stKey(r)) ? n.delete(stKey(r)) : n.add(stKey(r)); return n; });
  const pickMany = (L, on) => setSel((o) => { const n = new Set(o); L.forEach((r) => (on ? n.add(stKey(r)) : n.delete(stKey(r)))); return n; });

  const csv = () => {
    download('mentora-selected.csv', [['دانش‌آموز', 'کلاس', 'میانگین', 'وضعیت', 'غیبت'], ...picked.map((r) => [r.s.name, r.c.name, r.avg == null ? '' : r.avg.toFixed(1), STATUS_FA[r.st], r.abs])].map((x) => x.join(',')).join('\n'));
    Notify.push({ type: 'success', msg: `فایل ${fa(picked.length)} دانش‌آموز دریافت شد` });
  };
  const open = (k) => { if (!picked.length) return Notify.push({ type: 'error', msg: 'ابتدا دانش‌آموزان را انتخاب کنید' }); if (k === 'csv') return csv(); setAct(k); };
  const done = (k, res) => {
    const id = Math.random();
    setHist((h) => [{ id, k, msg: res.msg, undo: res.undo, used: false, t: new Date() }, ...h].slice(0, 6));
    Notify.push({ type: 'success', msg: res.msg, dur: 7000, action: { label: 'بازگردانی', run: () => undo(id, res.undo) } });
    setSel(new Set());
  };
  const undo = (id, fn) => { fn(); setHist((h) => h.map((x) => (x.id === id ? { ...x, used: true } : x))); Notify.push({ type: 'info', msg: 'عملیات بازگردانی شد' }); };

  const classes = DB.classes;
  const selByClass = classes.map((c) => ({ c, n: picked.filter((r) => r.c.id === c.id).length })).filter((x) => x.n);

  return (
    <div className="rx-stagger rx-bulk">
      <Hero icon="users-round" kicker="ابزار پیشرفته" title="عملیات گروهی" sub="چند دانش‌آموز را انتخاب کنید و یک کار را یک‌جا روی همه انجام دهید" />

      <div className="chips rx-scope" style={{ '--i': 1 }}>
        <button className={`chip${cls_ === 'all' ? ' on' : ''}`} onClick={() => setCls('all')}><Icon name="layout-grid" />همه کلاس‌ها</button>
        {classes.map((c) => <button key={c.id} className={`chip${cls_ === String(c.id) ? ' on' : ''}`} onClick={() => setCls(String(c.id))}>{c.name}</button>)}
      </div>

      <div className="card rx-filters" style={{ '--i': 2 }}>
        <div className="rx-f-top">
          <label className="rx-f-search"><Icon name="search" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجوی نام دانش‌آموز…" />{q ? <button onClick={() => setQ('')} aria-label="پاک کردن"><Icon name="x" /></button> : null}</label>
        </div>
        <div className="rx-f-chips" style={{ marginTop: 10 }}>
          <div className="chips">{ST.map((o) => <button key={o.v} className={`chip${st === o.v ? ' on' : ''}`} onClick={() => setSt(o.v)}>{o.l}</button>)}</div>
        </div>
        <div className="rx-f-foot">
          <button className="rx-check-all" onClick={() => pickMany(shown, !allOn)}><span className={`rx-cb${allOn ? ' on' : shown.some((r) => sel.has(stKey(r))) ? ' part' : ''}`}><Icon name={allOn ? 'check' : 'minus'} /></span>{allOn ? 'لغو انتخاب همه' : 'انتخاب همه'} ({fa(shown.length)})</button>
          <span className="rx-f-act">
            <button className="link rx-clr" onClick={() => pickMany(shown.filter((r) => r.st === 'r'), true)}><Icon name="trending-down" />انتخاب نمره‌های پایین</button>
            {sel.size ? <button className="link rx-clr" onClick={() => setSel(new Set())}><Icon name="eraser" />پاک کردن انتخاب</button> : null}
          </span>
        </div>
      </div>

      <div className="card rx-list" style={{ '--i': 3 }}>
        {shown.map((r, i) => {
          const on = sel.has(stKey(r));
          return (
            <div key={r.id} className={`rx-srow${on ? ' on' : ''}`} style={{ '--i': Math.min(i, 12) }} onClick={() => toggle(r)} role="checkbox" aria-checked={on} tabIndex={0} onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(r); } }}>
              <span className={`rx-cb${on ? ' on' : ''}`}><Icon name="check" /></span>
              <Avatar name={r.s.name} />
              <span className="rx-s-nm"><b>{r.s.name}</b><small>{r.c.name}</small></span>
              <span className="rx-s-meta">
                <span title="غیبت"><Icon name="user-x" />{fa(r.abs)}</span>
                <span title="تکلیف"><Icon name="notebook-pen" />{fa(r.hw)}/{fa(r.hwTotal)}</span>
              </span>
              {r.avg != null ? <ScoreBadge v={+r.avg.toFixed(1)} /> : <span className="sc gr none">—</span>}
              <button className="ic sm rx-go" onClick={(e) => { e.stopPropagation(); App.go('student', r.s.id); }} aria-label="پرونده"><Icon name="chevron-left" /></button>
            </div>
          );
        })}
        {!shown.length ? <Empty icon="search-x">دانش‌آموزی با این فیلتر پیدا نشد</Empty> : null}
      </div>

      {hist.length ? (
        <div className="card rx-hist" style={{ '--i': 4 }}>
          <h3><Icon name="history" />عملیات اخیر</h3>
          {hist.map((h) => (
            <div key={h.id} className="row">
              <span className="rt"><span className="it"><Icon name={ACTIONS.find((a) => a.k === h.k).icon} /></span><span>{h.msg}<small>{h.t.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}</small></span></span>
              <button className="btn o sm" disabled={h.used} onClick={() => undo(h.id, h.undo)}><Icon name="undo-2" />{h.used ? 'بازگردانی شد' : 'بازگردانی'}</button>
            </div>
          ))}
        </div>
      ) : null}

      <div className={`rx-selbar${picked.length ? ' show' : ''}`} aria-hidden={!picked.length}>
        <div className="rx-sb-top">
          <b><Num value={picked.length} /> <span>انتخاب شده</span></b>
          <span className="rx-sb-cls">{selByClass.map((x) => <em key={x.c.id}>{x.c.name.split(' ')[0]} {fa(x.n)}</em>)}</span>
          <button className="ic sm" onClick={() => setSel(new Set())} aria-label="لغو انتخاب" tabIndex={picked.length ? 0 : -1}><Icon name="x" /></button>
        </div>
        <div className="rx-sb-act">{ACTIONS.map((a) => <button key={a.k} onClick={() => open(a.k)} tabIndex={picked.length ? 0 : -1}><Icon name={a.icon} /><span>{a.l}</span></button>)}</div>
      </div>

      {act ? <ActModal kind={act} rows={picked} close={() => setAct(null)} onDone={done} /> : null}
    </div>
  );
}
