/* eslint-disable no-undef */
// نمودارهای تعاملی: روند نمرات، توزیع، عملکرد کلاس‌ها، نقشه حرارتی
import React, { useMemo, useState } from 'react';
import { Icon, fa, useStore, statusOf, STATUS_FA } from './core.jsx';
import { Num, ScoreBadge, Select, Field } from './ui.jsx';
import { Modals } from './modals.jsx';
import { Hero, Seg, LineChart, Legend, Columns, HBars, Donut, Heat, SERIES, Empty, Avatar } from './kit.jsx';
import { trendOf, WEEKS, classStats, mean } from './planner.js';

const BINS = [[0, 8, '۰–۸'], [8, 10, '۸–۱۰'], [10, 12, '۱۰–۱۲'], [12, 14, '۱۲–۱۴'], [14, 16, '۱۴–۱۶'], [16, 18, '۱۶–۱۸'], [18, 20.01, '۱۸–۲۰']];
const toneOf = (lo) => (lo >= 16 ? 'g' : lo >= 12 ? 'y' : 'r');
const delta = (vals) => { const v = vals.filter((x) => x != null); return v.length > 1 ? v.at(-1) - v[0] : 0; };
const Dl = ({ d }) => <span className={`rx-diff ${d > 0.05 ? 'up' : d < -0.05 ? 'dn' : ''}`}><Icon name={d > 0.05 ? 'trending-up' : d < -0.05 ? 'trending-down' : 'minus'} />{fa(Math.abs(d).toFixed(1))}</span>;

/* ——— روند ——— */
function Trend() {
  const [mode, setMode] = useState('classes');
  const [cid, setCid] = useState(String(DB.classes[0]?.id));
  const [range, setRange] = useState(8);
  const [off, setOff] = useState(() => new Set());
  const [picked, setPicked] = useState(() => new Set());
  const c = cls(cid) || DB.classes[0];
  const toggle = (n) => setOff((o) => { const x = new Set(o); x.has(n) ? x.delete(n) : x.add(n); return x; });
  const sl = (a) => a.slice(-range);
  const labels = sl(WEEKS);

  const series = useMemo(() => {
    if (mode === 'classes') return DB.classes.map((k, i) => ({ name: k.name, vals: sl(trendOf('c' + k.id, cAvg(k) ?? 12)), hidden: off.has(k.name), dash: ['', '7 4', '2 4'][i % 3] || undefined, w: 2.6 }));
    const sel = c.students.filter((s) => (picked.size ? picked.has(s.id) : c.students.indexOf(s) < 3));
    return [
      { name: 'میانگین کلاس', vals: sl(trendOf('c' + c.id, cAvg(c) ?? 12)), hidden: off.has('میانگین کلاس'), color: 'var(--tx)', dash: '3 4', w: 3 },
      ...sel.map((s) => ({ name: s.name, vals: sl(trendOf('s' + s.id, sAvg(s) ?? 12, 8, 3)), hidden: off.has(s.name) })),
    ];
  }, [mode, cid, range, off, picked]); // eslint-disable-line
  const live = series.filter((s) => !s.hidden);
  const ranked = [...series].map((s) => ({ ...s, d: delta(s.vals) })).sort((a, b) => b.d - a.d);

  return (
    <>
      <div className="card" style={{ '--i': 0 }}>
        <div className="rx-ct-bar">
          <Seg value={mode} onChange={(v) => { setMode(v); setOff(new Set()); }} items={[{ v: 'classes', l: 'کلاس‌ها', icon: 'graduation-cap' }, { v: 'students', l: 'دانش‌آموزان', icon: 'user-round' }]} />
          <div className="rx-seg2 sm">{[4, 8].map((n) => <button key={n} className={range === n ? 'on' : ''} onClick={() => setRange(n)}>{fa(n)} هفته</button>)}</div>
        </div>
        {mode === 'students' ? (
          <>
            <Field label="کلاس"><Select value={cid} onChange={(v) => { setCid(v); setPicked(new Set()); setOff(new Set()); }} options={DB.classes.map((k) => ({ v: String(k.id), l: k.name }))} /></Field>
            <div className="chips">{c.students.map((s, i) => { const on = picked.size ? picked.has(s.id) : i < 3; return <button key={s.id} className={`chip${on ? ' on' : ''}`} onClick={() => setPicked((o) => { const x = new Set(picked.size ? o : c.students.slice(0, 3).map((q) => q.id)); x.has(s.id) ? x.delete(s.id) : x.add(s.id); return x; })}>{s.name}</button>; })}</div>
          </>
        ) : null}
        {live.length ? <LineChart labels={labels} series={series} /> : <Empty icon="eye-off">همه‌ی خطوط پنهان‌اند</Empty>}
        <Legend series={series} onToggle={toggle} />
        <p className="rx-hint"><Icon name="mouse-pointer-click" />نشانگر را روی نمودار حرکت دهید؛ برای پنهان/نمایش خط، روی نام آن بزنید.</p>
      </div>
      <div className="card" style={{ '--i': 1 }}>
        <h3><Icon name="arrow-up-down" />تغییر در {fa(range)} هفته‌ی اخیر</h3>
        {ranked.map((s) => (
          <div key={s.name} className="row"><span className="rt"><span className="it"><Icon name={mode === 'classes' ? 'graduation-cap' : 'user-round'} /></span><span>{s.name}<small>اکنون {fa(+s.vals.at(-1).toFixed(1))}</small></span></span><Dl d={s.d} /></div>
        ))}
      </div>
    </>
  );
}

/* ——— توزیع ——— */
function Dist() {
  const [cid, setCid] = useState('all');
  const [bin, setBin] = useState(null);
  const classes = cid === 'all' ? DB.classes : [cls(cid)];
  const studs = classes.flatMap((k) => k.students.map((s) => ({ k, s, a: sAvg(s) }))).filter((x) => x.a != null);
  const data = BINS.map(([lo, hi, l]) => ({ label: l, lo, hi, value: studs.filter((x) => x.a >= lo && x.a < hi).length, tone: toneOf(lo), hint: `${fa(studs.filter((x) => x.a >= lo && x.a < hi).length)} دانش‌آموز` }));
  const inBin = bin ? studs.filter((x) => x.a >= bin.lo && x.a < bin.hi) : [];
  const dist = { g: 0, y: 0, r: 0 }; studs.forEach((x) => { dist[statusOf(x.a)]++; });
  const m = mean(studs.map((x) => x.a));
  return (
    <>
      <div className="card">
        <Field label="کلاس"><Select value={cid} onChange={(v) => { setCid(v); setBin(null); }} options={[{ v: 'all', l: 'همه کلاس‌ها' }, ...DB.classes.map((k) => ({ v: String(k.id), l: k.name }))]} /></Field>
        <h3><Icon name="chart-column" />توزیع میانگین دانش‌آموزان</h3>
        <Columns data={data} active={bin?.label} onPick={(d) => setBin(bin?.label === d.label ? null : d)} />
        <p className="rx-hint"><Icon name="mouse-pointer-click" />روی هر ستون بزنید تا اسامی همان بازه را ببینید. میانگین: <b>{m == null ? '—' : fa(m.toFixed(1))}</b></p>
      </div>
      {bin ? (
        <div className="card rx-enter">
          <h3><Icon name="list" />بازه‌ی {bin.label} <span className="badge">{fa(inBin.length)} نفر</span></h3>
          {inBin.length ? inBin.map(({ k, s, a }) => <button key={s.id} className="row" style={{ width: '100%' }} onClick={() => App.go('student', s.id)}><span className="rt"><Avatar name={s.name} /><span>{s.name}<small>{k.name}</small></span></span><ScoreBadge v={+a.toFixed(1)} /></button>) : <Empty icon="user-round-x">دانش‌آموزی در این بازه نیست</Empty>}
        </div>
      ) : null}
      <div className="card">
        <h3><Icon name="chart-pie" />سطح عملکرد</h3>
        <Donut size={150} center={fa(studs.length)} sub="دانش‌آموز" parts={[{ label: 'بالا (۱۷+)', value: dist.g, tone: 'g' }, { label: 'متوسط', value: dist.y, tone: 'y' }, { label: 'پایین (زیر ۱۲)', value: dist.r, tone: 'r' }]} />
      </div>
    </>
  );
}

/* ——— کلاس‌ها ——— */
function Classes() {
  const S = DB.classes.map((k) => classStats(k));
  const [metric, setMetric] = useState('mean');
  const M = {
    mean: { l: 'میانگین نمره', max: 20, get: (s) => s.mean, f: (v) => fa(v.toFixed(1)) },
    pass: { l: 'درصد قبولی', max: 100, get: (s) => s.pass, f: (v) => fa(Math.round(v)) + '٪' },
    att: { l: 'حضور', max: 100, get: (s) => s.att, f: (v) => fa(Math.round(v)) + '٪' },
    hw: { l: 'تحویل تکلیف', max: 100, get: (s) => s.hw, f: (v) => fa(Math.round(v)) + '٪' },
  }[metric];
  const items = S.map((s) => ({ label: s.c.name, sub: `${fa(s.n)} دانش‌آموز`, value: M.get(s), c: s.c })).sort((a, b) => (b.value ?? -1) - (a.value ?? -1));
  const tot = { g: 0, y: 0, r: 0 }; S.forEach((s) => { tot.g += s.dist.g; tot.y += s.dist.y; tot.r += s.dist.r; });
  return (
    <>
      <div className="card">
        <Seg value={metric} onChange={setMetric} items={[{ v: 'mean', l: 'میانگین' }, { v: 'pass', l: 'قبولی' }, { v: 'att', l: 'حضور' }, { v: 'hw', l: 'تکلیف' }]} />
        <h3><Icon name="chart-bar" />{M.l} به تفکیک کلاس</h3>
        <HBars items={items} max={M.max} fmt={M.f} onPick={(it) => { Class.tab = 'overview'; App.go('class', it.c.id); }} />
      </div>
      <div className="card">
        <h3><Icon name="chart-pie" />سطح عملکرد همه کلاس‌ها</h3>
        <Donut center={fa(tot.g + tot.y + tot.r)} sub="دانش‌آموز" parts={[{ label: 'بالا (۱۷+)', value: tot.g, tone: 'g' }, { label: 'متوسط', value: tot.y, tone: 'y' }, { label: 'پایین (زیر ۱۲)', value: tot.r, tone: 'r' }]} />
      </div>
    </>
  );
}

/* ——— نقشه حرارتی ——— */
function HeatTab() {
  const [cid, setCid] = useState(String(DB.classes[0]?.id));
  const c = cls(cid) || DB.classes[0];
  if (!c) return <Empty>کلاسی وجود ندارد</Empty>;
  const cols = [...c.exams, 'میانگین'];
  const rows = c.students.map((s) => ({ key: s.id, label: s.name, s, onClick: () => App.go('student', s.id) }));
  return (
    <div className="card">
      <Field label="کلاس"><Select value={cid} onChange={setCid} options={DB.classes.map((k) => ({ v: String(k.id), l: k.name }))} /></Field>
      <h3><Icon name="grid-3x3" />نقشه نمرات {c.name}</h3>
      <Heat rows={rows} cols={cols} get={(r, col) => (col === 'میانگین' ? (sAvg(r.s) == null ? null : +sAvg(r.s).toFixed(1)) : r.s.grades[col] ?? null)}
        cellTip={(r, col, v) => `${r.label} · ${col}: ${v}`}
        onCell={(r, col) => col !== 'میانگین' && Modals.open('grade', { cid: c.id, sid: r.s.id, exam: col })} />
      <div className="rx-legend static"><span><i className="rx-hc g" />۱۷ و بالاتر</span><span><i className="rx-hc y" />۱۲ تا ۱۷</span><span><i className="rx-hc r" />زیر ۱۲</span></div>
      <p className="rx-hint"><Icon name="mouse-pointer-click" />روی هر خانه بزنید تا نمره را ویرایش کنید.</p>
    </div>
  );
}

export function ChartsPage() {
  useStore();
  const [tab, setTab] = useState('trend');
  const S = DB.classes.map((k) => classStats(k));
  const all = DB.classes.flatMap((k) => k.students);
  const a = mean(all.map(sAvg).filter((v) => v != null));
  const best = [...S].filter((s) => s.mean != null).sort((x, y) => y.mean - x.mean)[0];
  const weak = all.filter((s) => sAvg(s) != null && sAvg(s) < 12).length;
  const tr = DB.classes.map((k) => delta(trendOf('c' + k.id, cAvg(k) ?? 12)));
  const growth = tr.length ? mean(tr) : 0;
  const T = { trend: Trend, dist: Dist, classes: Classes, heat: HeatTab }[tab];
  return (
    <div className="rx-stagger">
      <Hero icon="chart-spline" kicker="ابزار پیشرفته" title="نمودارهای تعاملی" sub="تغییرات نمرات و عملکرد کلاس‌ها را ببینید و بکاوید" />
      <div className="kpis rx-kpis" style={{ '--i': 1 }}>
        <div className="kpi"><b><Num value={a ?? 0} dec={1} /></b><span>میانگین کل</span></div>
        <div className="kpi"><b className="rx-kb">{best ? best.c.name.split(' ')[0] : '—'}</b><span>بهترین کلاس</span></div>
        <div className="kpi"><b><Num value={weak} /></b><span>نیازمند توجه</span></div>
        <div className="kpi"><b dir="ltr">{growth >= 0 ? '+' : '−'}{fa(Math.abs(growth).toFixed(1))}</b><span>رشد ۸ هفته</span></div>
      </div>
      <Seg value={tab} onChange={setTab} items={[{ v: 'trend', l: 'روند نمرات', icon: 'chart-line' }, { v: 'dist', l: 'توزیع', icon: 'chart-column' }, { v: 'classes', l: 'کلاس‌ها', icon: 'chart-bar' }, { v: 'heat', l: 'نقشه حرارتی', icon: 'grid-3x3' }]} />
      <div key={tab} className="rx-enter"><T /></div>
    </div>
  );
}
void SERIES; void STATUS_FA;
