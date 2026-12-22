/* eslint-disable no-undef */
// مقایسه آماری کلاس‌ها: جدول شاخص‌ها، رادار، پراکندگی نمرات، آزمون معناداری اختلاف
import React, { useMemo, useState } from 'react';
import { Icon, fa, useStore } from './core.jsx';
import { Notify } from './ui.jsx';
import { Hero, Seg, Radar, Legend, SERIES, Empty } from './kit.jsx';
import { classStats, compare2, effectLabel } from './planner.js';

const f1 = (v) => (v == null ? '—' : fa(v.toFixed(1)));
const pc = (v) => (v == null ? '—' : fa(Math.round(v)) + '٪');
const METRICS = [
  { k: 'n', l: 'تعداد دانش‌آموز', f: (v) => fa(v), best: null, icon: 'users' },
  { k: 'mean', l: 'میانگین', f: f1, best: 'max', icon: 'chart-no-axes-column' },
  { k: 'median', l: 'میانه', f: f1, best: 'max', icon: 'align-vertical-justify-center' },
  { k: 'sd', l: 'انحراف معیار', f: f1, best: 'min', icon: 'move-horizontal', hint: 'کمتر = کلاس همگن‌تر' },
  { k: 'max', l: 'بالاترین میانگین', f: f1, best: 'max', icon: 'arrow-up-to-line' },
  { k: 'min', l: 'پایین‌ترین میانگین', f: f1, best: 'max', icon: 'arrow-down-to-line' },
  { k: 'pass', l: 'درصد قبولی (≥۱۰)', f: pc, best: 'max', icon: 'badge-check' },
  { k: 'top', l: 'درصد نمره بالای ۱۷', f: pc, best: 'max', icon: 'award' },
  { k: 'att', l: 'حضور', f: pc, best: 'max', icon: 'calendar-check' },
  { k: 'hw', l: 'تحویل تکلیف', f: pc, best: 'max', icon: 'notebook-pen' },
  { k: 'pend', l: 'تکلیف در انتظار', f: (v) => fa(v), best: 'min', icon: 'hourglass' },
];

function Strip({ stats, idx }) {
  const W = 420, H = 28 + stats.length * 40, pl = 8, pr = 8;
  const X = (v) => W - pr - (v / 20) * (W - pl - pr);
  return (
    <svg className="pg-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="پراکندگی نمرات کلاس‌ها">
      {[0, 5, 10, 15, 20].map((v) => <g key={v}><line className="ch-grid" x1={X(v)} x2={X(v)} y1="6" y2={H - 20} /><text className="ch-t" x={X(v)} y={H - 6} textAnchor="middle">{fa(v)}</text></g>)}
      {stats.map((s, r) => {
        const y = 26 + r * 40, col = SERIES[idx[r] % 6];
        return (
          <g key={s.c.id}>
            <line x1={X(s.max ?? 0)} x2={X(s.min ?? 0)} y1={y} y2={y} stroke={col} strokeOpacity=".35" strokeWidth="9" strokeLinecap="round" />
            {s.sc.map((v, i) => <circle key={i} cx={X(v)} cy={y} r="4.2" fill={col} stroke="var(--s)" strokeWidth="1.5"><title>{fa(v.toFixed(1))}</title></circle>)}
            {s.mean != null ? <path d={`M${X(s.mean)} ${y - 15}l5 -6h-10z`} fill="var(--tx)"><title>{`میانگین ${fa(s.mean.toFixed(1))}`}</title></path> : null}
            <text className="ch-t" x={W - pr} y={y - 14} textAnchor="end" style={{ fontSize: 10, fontWeight: 700, fill: 'var(--tx)' }}>{s.c.name}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function ComparePage() {
  useStore();
  const [ids, setIds] = useState(() => DB.classes.slice(0, Math.min(3, DB.classes.length)).map((c) => c.id));
  const [a, setA] = useState(0);
  const [b, setB] = useState(1);
  const toggle = (id) => setIds((o) => { if (o.includes(id)) return o.length > 2 ? o.filter((x) => x !== id) : (Notify.push({ type: 'info', msg: 'حداقل دو کلاس برای مقایسه لازم است' }), o); return o.length >= 4 ? (Notify.push({ type: 'info', msg: 'حداکثر چهار کلاس را می‌توان مقایسه کرد' }), o) : [...o, id]; });
  const stats = useMemo(() => DB.classes.filter((c) => ids.includes(c.id)).map(classStats), [ids, DB.classes.length]); // eslint-disable-line
  const idx = stats.map((s) => DB.classes.indexOf(s.c));
  const ai = Math.min(a, stats.length - 1), bi = Math.min(b === ai ? (ai + 1) % stats.length : b, stats.length - 1);
  const A = stats[ai], B = stats[bi];
  const t = A && B && A !== B ? compare2(A.sc, B.sc) : null;

  const bestOf = (m) => { if (!m.best) return null; const vals = stats.map((s) => s[m.k]).filter((v) => v != null); if (!vals.length) return null; const t0 = m.best === 'max' ? Math.max(...vals) : Math.min(...vals); return vals.every((v) => v === t0) ? null : t0; };
  const series = stats.map((s, i) => ({ name: s.c.name, color: SERIES[idx[i] % 6], vals: [(s.mean ?? 0) / 20, (s.pass ?? 0) / 100, (s.att ?? 0) / 100, (s.hw ?? 0) / 100, (s.top ?? 0) / 100] }));

  const csv = () => {
    download('mentora-compare.csv', [['شاخص', ...stats.map((s) => s.c.name)], ...METRICS.map((m) => [m.l, ...stats.map((s) => (s[m.k] == null ? '' : +(+s[m.k]).toFixed(2)))])].map((r) => r.join(',')).join('\n'));
    Notify.push({ type: 'success', msg: 'جدول مقایسه دریافت شد' });
  };
  if (DB.classes.length < 2) return <div className="rx-stagger"><Hero icon="scale" kicker="ابزار پیشرفته" title="مقایسه کلاس‌ها" /><Empty icon="graduation-cap">برای مقایسه حداقل دو کلاس لازم است.</Empty></div>;

  return (
    <div className="rx-stagger">
      <Hero icon="scale" kicker="ابزار پیشرفته" title="مقایسه کلاس‌ها" sub="شاخص‌های آماری چند کلاس را کنار هم ببینید">
        <button className="btn o" onClick={csv}><Icon name="download" />Excel</button>
      </Hero>

      <div className="card" style={{ '--i': 1 }}>
        <h3><Icon name="list-checks" />کلاس‌های مقایسه <span className="mu">(۲ تا ۴)</span></h3>
        <div className="chips rx-cmp-chips">
          {DB.classes.map((c) => { const on = ids.includes(c.id); const k = DB.classes.indexOf(c); return <button key={c.id} className={`chip${on ? ' on' : ''}`} onClick={() => toggle(c.id)}>{on ? <i className="rx-sw" style={{ background: SERIES[k % 6] }} /> : null}{c.name}</button>; })}
        </div>
      </div>

      <div className="card" style={{ '--i': 2 }}>
        <h3><Icon name="table-properties" />جدول شاخص‌ها</h3>
        <div className="tbl rx-tbl rx-cmp">
          <table>
            <thead><tr><th>شاخص</th>{stats.map((s, i) => <th key={s.c.id}><span className="rx-th-c"><i style={{ background: SERIES[idx[i] % 6] }} />{s.c.name}</span></th>)}</tr></thead>
            <tbody>
              {METRICS.map((m) => { const best = bestOf(m); return (
                <tr key={m.k}>
                  <td className="rx-m-l"><Icon name={m.icon} />{m.l}{m.hint ? <small>{m.hint}</small> : null}</td>
                  {stats.map((s) => { const v = s[m.k]; const on = best != null && v === best; return <td key={s.c.id} className={on ? 'rx-best' : ''}>{on ? <Icon name="crown" /> : null}{m.f(v)}</td>; })}
                </tr>); })}
            </tbody>
          </table>
        </div>
        <p className="rx-hint"><Icon name="crown" />بهترین مقدار هر شاخص مشخص شده است.</p>
      </div>

      <div className="card" style={{ '--i': 3 }}>
        <h3><Icon name="radar" />نمای کلی عملکرد</h3>
        <Radar axes={['میانگین', 'قبولی', 'حضور', 'تکلیف', 'نمره بالا']} series={series} />
        <Legend series={series.map((s) => ({ ...s }))} />
      </div>

      <div className="card" style={{ '--i': 4 }}>
        <h3><Icon name="scatter-chart" />پراکندگی میانگین دانش‌آموزان</h3>
        <Strip stats={stats} idx={idx} />
        <p className="rx-hint"><Icon name="info" />هر نقطه یک دانش‌آموز است؛ مثلث تیره میانگین کلاس را نشان می‌دهد.</p>
      </div>

      <div className="card" style={{ '--i': 5 }}>
        <h3><Icon name="sigma" />آیا اختلاف دو کلاس معنادار است؟</h3>
        <div className="rx-pair">
          <select value={ai} onChange={(e) => setA(+e.target.value)} aria-label="کلاس اول">{stats.map((s, i) => <option key={s.c.id} value={i}>{s.c.name}</option>)}</select>
          <Icon name="arrow-left-right" />
          <select value={bi} onChange={(e) => setB(+e.target.value)} aria-label="کلاس دوم">{stats.map((s, i) => <option key={s.c.id} value={i}>{s.c.name}</option>)}</select>
        </div>
        {t ? (
          <div className="rx-enter">
            <div className="rx-tst">
              <div><b>{fa(Math.abs(t.diff).toFixed(2))}</b><span>اختلاف میانگین</span></div>
              <div><b dir="ltr">{fa(t.t.toFixed(2))}</b><span>آماره‌ی t</span></div>
              <div><b dir="ltr">{t.p < 0.001 ? '<۰٫۰۰۱' : fa(t.p.toFixed(3))}</b><span>مقدار p (تقریبی)</span></div>
              <div><b>{effectLabel(t.d)}</b><span>اندازه اثر (d={fa(Math.abs(t.d).toFixed(2))})</span></div>
            </div>
            <div className={`rx-verdict ${t.p < 0.05 ? 'sig' : ''}`}>
              <Icon name={t.p < 0.05 ? 'circle-check-big' : 'circle-help'} />
              <span>{t.p < 0.05
                ? `میانگین «${(t.diff > 0 ? A : B).c.name}» به‌طور معنادار بالاتر از «${(t.diff > 0 ? B : A).c.name}» است.`
                : 'اختلاف دو کلاس از نظر آماری معنادار نیست؛ ممکن است ناشی از تصادف یا تعداد کم دانش‌آموز باشد.'}</span>
            </div>
            <p className="rx-hint"><Icon name="info" />آزمون t ولچ؛ با تعداد کم دانش‌آموز فقط یک راهنمای تقریبی است.</p>
          </div>
        ) : <Empty icon="scale">دو کلاس متفاوت انتخاب کنید</Empty>}
      </div>
    </div>
  );
}
