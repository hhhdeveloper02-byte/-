/* eslint-disable no-undef */
// جدول‌های قابل ویرایش: ویرایش مستقیم نمرات و اطلاعات دانش‌آموزان داخل خود جدول
// تغییرات اول به‌صورت «پیش‌نویس» جمع می‌شوند (خودکار ذخیره می‌شوند) و با یک دکمه ثبت می‌شوند؛ ثبت نمره قابل بازگردانی است.
// ویرایش اطلاعات دانش‌آموز طبق قانون برنامه به‌صورت درخواست برای تأیید مدیر مدرسه ارسال می‌شود.
import React, { useMemo, useRef, useState } from 'react';
import { Icon, fa, en, useStore, Data, notify, norm, todayJ, jStr } from './core.jsx';
import { DataTable, Num } from './ui.jsx';
import { Hero, Seg, Empty } from './kit.jsx';
import { Notify } from './ui.jsx';
import { Pager, usePager } from './pager.jsx';
import { useAutosave, DraftBar } from './draft.jsx';

const EMPTY = { g: {}, i: {}, x: [] };
const isEmpty = (e) => !Object.keys(e.g).length && !Object.keys(e.i).length && !e.x.length;

/* ——— نمره: متن ← عدد (خالی = بدون نمره، نامعتبر = ok:false) ——— */
const parseScore = (t) => {
  const s = en(String(t ?? '')).trim().replace('/', '.').replace('٫', '.');
  if (s === '') return { ok: true, v: null };
  const n = Number(s);
  if (isNaN(n) || n < 0 || n > 20) return { ok: false, v: null };
  return { ok: true, v: Math.round(n * 100) / 100 };
};
const tone = (p) => (!p.ok ? 'r' : p.v == null ? 'none' : p.v >= 17 ? 'g' : p.v >= 12 ? 'y' : 'r');
const txt = (v) => (v == null ? '' : fa(v));

/* ——— اطلاعات دانش‌آموز ——— */
const FIELDS = [
  { k: 'nid', label: 'کد ملی', ph: '۱۰ رقم', max: 10, get: (s) => s.nid || '', ok: (v) => /^\d{10}$/.test(en(v).trim()), err: 'کد ملی باید ۱۰ رقم باشد' },
  { k: 'phone', label: 'تلفن دانش‌آموز', ph: '۰۹xxxxxxxxx', max: 11, get: (s) => s.phone || '', ok: (v) => /^09\d{9}$/.test(en(v).trim()), err: 'شماره‌ی موبایل معتبر نیست (۰۹xxxxxxxxx)' },
  { k: 'pn', label: 'نام والد', ph: 'نام والد', max: 40, get: (s) => (s.parent ? s.parent.name : ''), ok: (v) => v.trim().length >= 2, err: 'نام والد را وارد کنید', text: true },
  { k: 'pp', label: 'تلفن والد', ph: '۰۹xxxxxxxxx', max: 11, get: (s) => (s.parent ? s.parent.phone : ''), ok: (v) => /^09\d{9}$/.test(en(v).trim()), err: 'شماره‌ی موبایل معتبر نیست (۰۹xxxxxxxxx)' },
];

/* حرکت با صفحه‌کلید: Enter/↓ ردیف بعد، ↑ ردیف قبل، Esc برگشت به مقدار اصلی */
function nav(e, host, r, c, revert) {
  if (e.key === 'Escape') { e.preventDefault(); revert(); return; }
  const d = e.key === 'Enter' ? (e.shiftKey ? -1 : 1) : e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
  if (!d) return;
  e.preventDefault();
  const nx = host.current && host.current.querySelector(`[data-r="${r + d}"][data-c="${c}"]`);
  if (nx) nx.focus(); else e.currentTarget.blur();
}

function GradeSheet({ c, ed, setEd, q, exams, pager }) {
  const host = useRef(null);
  const [sort, setSort] = useState({ key: 'name', dir: 'asc' });
  const cur = (s, x) => { const k = `${s.id}|${x}`; return k in ed.g ? ed.g[k] : txt(s.grades[x]); };
  const val = (s, x) => parseScore(cur(s, x));
  const set = (s, x, t) => setEd((o) => {
    const k = `${s.id}|${x}`, g = { ...o.g };
    if (t === txt(s.grades[x])) delete g[k]; else g[k] = t;
    return { ...o, g };
  });
  const rowAvg = (s) => avgOf(exams.map((x) => val(s, x)).filter((p) => p.ok).map((p) => p.v));
  const rows = c.students.filter((s) => !q || norm(s.name).includes(norm(q))).map((s) => ({ id: s.id, s, a: rowAvg(s) }));

  const cols = [
    { key: 'no', label: '#', render: (r) => fa(r.__n) },
    { key: 'name', label: 'دانش‌آموز', sort: (r) => r.s.name, render: (r) => <button className="rx-lnk" onClick={() => App.go('student', r.s.id)}>{r.s.name}</button> },
    ...exams.map((x) => ({
      key: 'e:' + x, label: <>{x}{c.exams.includes(x) ? null : <em className="rx-new">جدید</em>}</>, sort: (r) => val(r.s, x).v, first: 'desc',
      render: (r) => {
        const p = val(r.s, x), k = `${r.s.id}|${x}`, dirty = k in ed.g;
        return (
          <input className={`sc-in gr t-${tone(p)} rx-ed${dirty ? ' dirty' : ''}${p.ok ? '' : ' bad'}`} value={cur(r.s, x)} data-r={r.__r} data-c={'e:' + x} dir="ltr" inputMode="decimal"
            placeholder="—" aria-label={`${x} — ${r.s.name}`} aria-invalid={!p.ok} title={p.ok ? (dirty ? 'تغییر ثبت‌نشده' : 'برای ویرایش بنویسید') : 'نمره باید بین ۰ تا ۲۰ باشد'}
            onFocus={(e) => e.target.select()} onChange={(e) => set(r.s, x, e.target.value)}
            onBlur={() => { const pp = val(r.s, x); if (pp.ok) set(r.s, x, txt(pp.v)); }}
            onKeyDown={(e) => nav(e, host, r.__r, 'e:' + x, () => set(r.s, x, txt(r.s.grades[x])))} />
        );
      },
    })),
    { key: 'avg', label: 'میانگین', sort: (r) => r.a, first: 'desc', render: (r) => <span className={`sc gr t-${r.a == null ? 'none' : r.a >= 17 ? 'g' : r.a >= 12 ? 'y' : 'r'}`}>{r.a == null ? '—' : fa(+r.a.toFixed(1))}</span> },
  ];
  // ردیف‌ها بعد از مرتب‌سازی شماره‌گذاری می‌شوند؛ DataTable خودش مرتب و صفحه‌بندی می‌کند
  const foot = (
    <tr className="rx-foot"><td /><td><b>میانگین کلاس</b></td>
      {exams.map((x) => <td key={x}><b><Num value={avgOf(c.students.map((s) => val(s, x)).filter((p) => p.ok).map((p) => p.v))} dec={1} /></b></td>)}
      <td><b><Num value={avgOf(rows.map((r) => r.a))} dec={1} /></b></td></tr>
  );
  return (
    <div ref={host}>
      <DataTable className="rx-sheet" cols={cols} rows={rows} sort={sort} onSort={setSort} pager={pager} numbered empty="دانش‌آموزی پیدا نشد" foot={rows.length ? foot : null} />
    </div>
  );
}
const avgOf = (a) => { a = a.filter((x) => x != null && !isNaN(x)); return a.length ? a.reduce((s, x) => s + x, 0) / a.length : null; };

function InfoSheet({ c, ed, setEd, q, pager }) {
  const host = useRef(null);
  const [sort, setSort] = useState({ key: 'name', dir: 'asc' });
  const cur = (s, f) => { const k = `${s.id}|${f.k}`; return k in ed.i ? ed.i[k] : f.get(s); };
  const set = (s, f, t) => setEd((o) => {
    const k = `${s.id}|${f.k}`, i = { ...o.i };
    if (t === f.get(s)) delete i[k]; else i[k] = t;
    return { ...o, i };
  });
  const rows = c.students.filter((s) => !q || norm(s.name).includes(norm(q))).map((s) => ({ id: s.id, s, wait: Perm.has('se:' + s.id) }));
  const cols = [
    { key: 'no', label: '#', render: (r) => fa(r.__n) },
    { key: 'name', label: 'دانش‌آموز', sort: (r) => r.s.name, render: (r) => <button className="rx-lnk" onClick={() => App.go('student', r.s.id)}>{r.s.name}</button> },
    ...FIELDS.map((f) => ({
      key: f.k, label: f.label, sort: (r) => cur(r.s, f),
      render: (r) => {
        const k = `${r.s.id}|${f.k}`, v = cur(r.s, f), dirty = k in ed.i, bad = dirty && !f.ok(v);
        return (
          <input className={`rx-ed rx-ed-t${dirty ? ' dirty' : ''}${bad ? ' bad' : ''}`} value={f.text ? v : fa(v)} data-r={r.__r} data-c={f.k} dir={f.text ? 'rtl' : 'ltr'} inputMode={f.text ? 'text' : 'numeric'}
            maxLength={f.max} placeholder={f.ph} readOnly={r.wait} aria-label={`${f.label} — ${r.s.name}`} aria-invalid={bad}
            title={r.wait ? 'درخواست ویرایش این دانش‌آموز در انتظار تأیید مدیر است' : bad ? f.err : ''}
            onFocus={(e) => e.target.select()} onChange={(e) => set(r.s, f, f.text ? e.target.value : en(e.target.value))}
            onKeyDown={(e) => nav(e, host, r.__r, f.k, () => set(r.s, f, f.get(r.s)))} />
        );
      },
    })),
    { key: 'st', label: 'وضعیت', render: (r) => (r.wait ? <span className="badge y">در انتظار تأیید</span> : Object.keys(ed.i).some((k) => k.startsWith(r.s.id + '|')) ? <span className="badge r">ثبت‌نشده</span> : <span className="mu">—</span>) },
  ];
  return <div ref={host}><DataTable className="rx-sheet rx-sheet-info" cols={cols} rows={rows} sort={sort} onSort={setSort} pager={pager} numbered empty="دانش‌آموزی پیدا نشد" /></div>;
}

function SheetBody({ c }) {
  useStore();
  const [ed, setEd] = useState(EMPTY);
  const [tab, setTab] = useState('g');
  const [q, setQ] = useState('');
  const [adding, setAdding] = useState(null);
  const d = useAutosave('sheet:' + c.id, ed, { isEmpty, onRestore: (v) => setEd({ g: v.g || {}, i: v.i || {}, x: v.x || [] }) });
  const exams = useMemo(() => [...c.exams, ...ed.x.filter((x) => !c.exams.includes(x))], [c.exams.length, ed.x, c]); // eslint-disable-line
  const total = c.students.filter((s) => !q || norm(s.name).includes(norm(q))).length;
  const pager = usePager(total, c.id + tab + q);

  // فقط تغییرهای هنوز معتبرِ مربوط به دانش‌آموزان و آزمون‌های موجود شمارش می‌شوند (پیش‌نویس بازیابی‌شده ممکن است کهنه باشد)
  const sids = new Set(c.students.map((s) => String(s.id)));
  const gKeys = Object.keys(ed.g).filter((k) => sids.has(k.split('|')[0]) && exams.includes(k.split('|').slice(1).join('|')));
  const iKeys = Object.keys(ed.i).filter((k) => sids.has(k.split('|')[0]));
  const nG = gKeys.length, nI = new Set(iKeys.map((k) => k.split('|')[0])).size;
  const pending = nG + nI;

  const addExam = () => {
    const t = (adding || '').trim();
    if (!t) return;
    if (exams.includes(t)) { Notify.push({ type: 'error', msg: 'آزمونی با این عنوان قبلاً وجود دارد' }); return; }
    setEd((o) => ({ ...o, x: [...o.x, t] })); setAdding(null); setTab('g');
    Notify.push({ type: 'info', msg: `ستون «${t}» اضافه شد؛ نمره‌ها را در جدول بنویسید` });
  };

  const commitGrades = () => {
    const list = []; let bad = 0;
    gKeys.forEach((k) => {
      const [sid, ...r] = k.split('|'), x = r.join('|'), s = c.students.find((z) => String(z.id) === sid), p = parseScore(ed.g[k]);
      if (!p.ok) { bad++; return; }
      const old = s.grades[x] ?? null;
      if (p.v !== old) list.push({ s, x, old, v: p.v, isNew: !c.exams.includes(x) });
    });
    if (bad) { Notify.push({ type: 'error', msg: `${fa(bad)} نمره‌ی نامعتبر دارید؛ نمره باید بین ۰ تا ۲۰ باشد` }); return null; }
    return list;
  };
  const save = () => {
    // — نمره‌ها
    const gl = commitGrades();
    if (gl === null) { setTab('g'); return; }
    // — اطلاعات (درخواست)
    const byS = {};
    iKeys.forEach((k) => { const [sid, f] = k.split('|'); (byS[sid] = byS[sid] || {})[f] = ed.i[k]; });
    const reqs = []; let badI = 0;
    Object.entries(byS).forEach(([sid, ch]) => {
      const s = c.students.find((z) => String(z.id) === sid);
      const m = { nid: s.nid, phone: s.phone, pn: s.parent.name, pp: s.parent.phone, ...ch };
      const bad = FIELDS.some((f) => !f.ok(m[f.k] ?? ''));
      if (bad) { badI++; return; }
      reqs.push({ s, ch: { nid: en(m.nid).trim(), phone: en(m.phone).trim(), pn: m.pn.trim(), pp: en(m.pp).trim() } });
    });
    if (badI) { Notify.push({ type: 'error', msg: `اطلاعات ${fa(badI)} دانش‌آموز معتبر نیست؛ خانه‌های قرمز را اصلاح کنید` }); setTab('i'); return; }

    // اعمال نمره‌ها با امکان بازگردانی
    const doneG = [];
    gl.forEach(({ s, x, old, v, isNew }) => {
      if (v == null) Data.delGrade(c, s, x); else Data.setGrade(c, s, x, v, isNew ? fa(jStr(todayJ())) : undefined);
      doneG.push({ s, x, old, isNew });
    });
    let sent = 0;
    reqs.forEach(({ s, ch }) => { if (Perm.editStudent(c, s, ch)) { sent++; setEd((o) => { const i = { ...o.i }; Object.keys(i).filter((k) => k.startsWith(s.id + '|')).forEach((k) => delete i[k]); return { ...o, i }; }); } });

    // پاک‌سازی پیش‌نویس نمره‌ها (آنچه ثبت شد) و ستون‌های جدیدِ ثبت‌شده
    setEd((o) => ({ ...o, g: {}, x: o.x.filter((x) => !c.exams.includes(x) && !doneG.some((z) => z.x === x)) }));
    if (!sent && !doneG.length) { Notify.push({ type: 'info', msg: 'تغییری برای ثبت وجود ندارد' }); return; }
    if (doneG.length) {
      const undo = () => {
        doneG.forEach(({ s, x, old }) => { if (old == null) delete s.grades[x]; else s.grades[x] = old; });
        doneG.filter((z) => z.isNew).forEach(({ x }) => { if (!c.students.some((s) => s.grades[x] != null)) { const i = c.exams.indexOf(x); if (i > -1) c.exams.splice(i, 1); } });
        notify(); Notify.push({ type: 'info', msg: 'تغییرات نمره‌ها بازگردانی شد' });
      };
      Notify.push({ type: 'success', msg: `${fa(doneG.length)} نمره در ${c.name} ثبت شد${sent ? ` · ${fa(sent)} درخواست برای مدیر ارسال شد` : ''}`, dur: 8000, action: { label: 'بازگردانی', run: undo } });
    }
  };
  const discard = () => { setEd(EMPTY); d.clear(); Notify.push({ type: 'info', msg: 'تغییرات ثبت‌نشده کنار گذاشته شد' }); };

  return (
    <>
      <div className="rx-sheet-top" style={{ '--i': 2 }}>
        <Seg value={tab} onChange={setTab} items={[{ v: 'g', icon: 'chart-column', l: 'نمرات' }, { v: 'i', icon: 'contact', l: 'اطلاعات دانش‌آموزان' }]} />
      </div>
      <div className="card rx-filters" style={{ '--i': 3 }}>
        <div className="rx-f-top">
          <label className="rx-f-search"><Icon name="search" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجوی دانش‌آموز…" />{q ? <button onClick={() => setQ('')} aria-label="پاک کردن"><Icon name="x" /></button> : null}</label>
          {tab === 'g' ? <button className="btn o" onClick={() => setAdding(adding == null ? '' : null)}><Icon name="plus" />آزمون جدید</button> : null}
        </div>
        {adding != null ? (
          <form className="rx-addx" onSubmit={(e) => { e.preventDefault(); addExam(); }}>
            <input autoFocus value={adding} onChange={(e) => setAdding(e.target.value)} placeholder="عنوان آزمون، مثلاً کوئیز ۳" />
            <button className="btn sm" type="submit"><Icon name="check" />افزودن ستون</button>
          </form>
        ) : null}
        <div className="rx-f-foot"><span className="mu"><Icon name="mouse-pointer-click" style={{ width: 13, height: 13, verticalAlign: -2, marginInlineEnd: 4 }} />
          {tab === 'g' ? 'روی هر نمره بنویسید · Enter یا ↓ برای ردیف بعد · Esc برای برگشت' : 'ویرایش اطلاعات پس از تأیید مدیر مدرسه اعمال می‌شود'}</span><DraftBar d={d} /></div>
      </div>

      <div style={{ '--i': 4 }}>
        {tab === 'g'
          ? <GradeSheet c={c} ed={ed} setEd={setEd} q={q} exams={exams} pager={pager} />
          : <InfoSheet c={c} ed={ed} setEd={setEd} q={q} pager={pager} />}
        <Pager pager={pager} label="دانش‌آموز" />
      </div>

      <div className={`rx-selbar rx-savebar${pending ? ' show' : ''}`} aria-hidden={!pending}>
        <div className="rx-sb-top">
          <b><Num value={pending} /> <span>تغییر ثبت‌نشده</span></b>
          <span className="rx-sb-cls">{nG ? <em>نمره {fa(nG)}</em> : null}{nI ? <em>اطلاعات {fa(nI)} نفر</em> : null}</span>
        </div>
        <div className="rx-sv-act">
          <button className="rx-sv-b main" onClick={save} tabIndex={pending ? 0 : -1}><Icon name="check" />ثبت همه‌ی تغییرات</button>
          <button className="rx-sv-b" onClick={discard} tabIndex={pending ? 0 : -1}><Icon name="undo-2" />لغو تغییرات</button>
        </div>
      </div>
    </>
  );
}

export function SheetPage() {
  useStore();
  const withStu = DB.classes.filter((c) => c.students.length);
  const [cid, setCid] = useState(() => (withStu[0] ? withStu[0].id : null));
  const c = DB.classes.find((x) => x.id === cid) || withStu[0];
  return (
    <div className="rx-stagger rx-sheetpage">
      <Hero icon="table-properties" kicker="ابزار پیشرفته" title="جدول‌های قابل ویرایش" sub="نمره‌ها و اطلاعات دانش‌آموزان را مستقیم داخل جدول ویرایش کنید" />
      {c ? (
        <>
          <div className="chips rx-scope" style={{ '--i': 1 }} role="tablist" aria-label="کلاس">
            {withStu.map((x) => <button key={x.id} className={`chip${x.id === c.id ? ' on' : ''}`} onClick={() => setCid(x.id)}>{x.name}</button>)}
          </div>
          <SheetBody key={c.id} c={c} />
        </>
      ) : <div className="card"><Empty icon="table-2">ابتدا باید کلاسی با دانش‌آموز وجود داشته باشد</Empty></div>}
    </div>
  );
}
