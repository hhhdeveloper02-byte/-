/* eslint-disable no-undef */
// کیت مشترک ابزارهای پیشرفته: سرصفحه، تب‌ها، فیلد تاریخ، نمودارهای SVG (خطی، ستونی، دونات، رادار، نقشه حرارتی)
import React, { useId, useMemo, useRef, useState } from 'react';
import { Icon, fa, parseJ, jStr, todayJ, addDaysJ } from './core.jsx';
import { Field } from './ui.jsx';

export const SERIES = ['var(--zr)', 'var(--tx)', '#003d74', 'var(--mu)', '#A8A08B', '#4582bb'];
const DASH = ['', '7 4', '2 4', '10 3 2 3', '', '7 4'];
const MARK = ['circle', 'square', 'diamond', 'tri', 'circle', 'square'];

export function Hero({ icon, kicker, title, sub, children }) {
  return (
    <div className="hero rx-tool-hero">
      <span className="hero-ic"><Icon name={icon} /></span>
      <div><span>{kicker}</span><h1>{title}</h1>{sub ? <small>{sub}</small> : null}</div>
      {children ? <div className="rx-hero-act">{children}</div> : null}
    </div>
  );
}
export const Seg = ({ value, onChange, items, className = '' }) => (
  <div className={`seg rx-seg ${className}`} role="tablist">
    {items.map((t) => (
      <button key={t.v} role="tab" aria-selected={value === t.v} className={value === t.v ? 'on' : ''} onClick={() => onChange(t.v)}>
        {t.icon ? <Icon name={t.icon} /> : null}{t.l}
      </button>
    ))}
  </div>
);
export const Empty = ({ icon = 'inbox', children }) => <div className="rx-empty-b"><Icon name={icon} />{children}</div>;
export const Avatar = ({ name }) => <span className="rx-av">{String(name || '؟')[0]}</span>;

/* فیلد تاریخ شمسی با میان‌بُرهای امروز/فردا/هفته‌ی بعد */
export function DateField({ label = 'تاریخ', value, onChange, error, quick = true }) {
  const set = (n) => onChange(fa(jStr(n)));
  return (
    <Field label={label} error={error}>
      <input dir="ltr" inputMode="numeric" placeholder="۱۴۰۵/۰۸/۲۶" value={value} onChange={(e) => onChange(e.target.value)} />
      {quick ? (
        <div className="rx-quick">
          {[['امروز', 0], ['فردا', 1], ['۳ روز بعد', 3], ['هفته بعد', 7]].map(([l, d]) => <button type="button" key={l} className="chip" onClick={() => set(addDaysJ(todayJ(), d))}>{l}</button>)}
        </div>
      ) : null}
    </Field>
  );
}
export const dateOk = (s) => !s || parseJ(s) != null;

/* ═════ نشانگر نقطه ═════ */
function Mark({ shape, x, y, r = 4, color }) {
  const p = { fill: color, className: 'ch-dot' };
  if (shape === 'square') return <rect {...p} x={x - r} y={y - r} width={r * 2} height={r * 2} rx="1.5" />;
  if (shape === 'diamond') return <path {...p} d={`M${x} ${y - r - 1}L${x + r + 1} ${y}L${x} ${y + r + 1}L${x - r - 1} ${y}Z`} />;
  if (shape === 'tri') return <path {...p} d={`M${x} ${y - r - 1}L${x + r + 1} ${y + r}L${x - r - 1} ${y + r}Z`} />;
  return <circle {...p} cx={x} cy={y} r={r} />;
}

/* ═════ نمودار خطی تعاملی ═════ ( قدیمی‌ترین نقطه سمت راست؛ RTL ) */
export function LineChart({ labels, series, yMin = 0, yMax = 20, height = 250, onPoint, unit = '' }) {
  const W = 420, H = height, pl = 10, pr = 30, pt = 16, pb = 34, n = labels.length;
  const [hi, setHi] = useState(null);
  const ref = useRef(null);
  const X = (i) => (n === 1 ? (W - pr + pl) / 2 : W - pr - i * ((W - pr - pl) / (n - 1)));
  const Y = (v) => pt + (H - pt - pb) * (1 - (v - yMin) / (yMax - yMin));
  const step = (yMax - yMin) / 4;
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    let best = 0, bd = 1e9; for (let i = 0; i < n; i++) { const d = Math.abs(X(i) - x); if (d < bd) { bd = d; best = i; } }
    setHi(best);
  };
  const live = series.filter((s) => !s.hidden);
  return (
    <div className="rx-chart" onMouseLeave={() => setHi(null)}>
      <svg ref={ref} className="pg-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="نمودار خطی" onPointerMove={move} onPointerDown={move} onPointerLeave={() => setHi(null)}>
        {[0, 1, 2, 3, 4].map((k) => { const v = yMin + k * step; return <g key={k}><line className="ch-grid" x1={pl} x2={W - pr} y1={Y(v)} y2={Y(v)} /><text className="ch-t" x={W - 6} y={Y(v) + 3} textAnchor="end">{fa(Math.round(v * 10) / 10)}</text></g>; })}
        {labels.map((l, i) => (n <= 8 || i % 2 === 0) ? <text key={i} className="ch-t" x={X(i)} y={H - pb + 15} textAnchor="middle">{l.length > 9 ? l.slice(0, 8) + '…' : l}</text> : null)}
        {hi != null ? <line className="rx-cross" x1={X(hi)} x2={X(hi)} y1={pt} y2={H - pb} /> : null}
        {live.map((s, si) => {
          const k = series.indexOf(s);
          let d = '', pen = false;
          s.vals.forEach((v, i) => { if (v == null) { pen = false; return; } d += `${pen ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)} `; pen = true; });
          return (
            <g key={s.name} className="rx-line" style={{ '--d': si * 90 + 'ms' }}>
              <path className="ch-ln rx-draw" pathLength="1" d={d} style={{ stroke: s.color || SERIES[k % 6], strokeWidth: s.w || 2.4, strokeDasharray: s.dash ?? undefined }} />
              {s.vals.map((v, i) => v != null ? (
                <g key={i} onClick={() => onPoint && onPoint(s, i)} style={{ cursor: onPoint ? 'pointer' : 'default' }}>
                  <Mark shape={MARK[k % 6]} x={X(i)} y={Y(v)} r={hi === i ? 5.4 : 3.6} color={s.color || SERIES[k % 6]} />
                </g>) : null)}
            </g>
          );
        })}
      </svg>
      {hi != null ? (
        <div className="rx-tip" style={{ insetInlineStart: `calc(${((W - X(hi)) / W) * 100}% )`, transform: `translateX(${X(hi) < W / 2 ? '-8%' : '-92%'})` }}>
          <b>{labels[hi]}</b>
          {live.filter((s) => s.vals[hi] != null).sort((a, b) => b.vals[hi] - a.vals[hi]).map((s) => (
            <span key={s.name}><i style={{ background: s.color || SERIES[series.indexOf(s) % 6] }} />{s.name}<em>{fa(+s.vals[hi].toFixed(1))}{unit}</em></span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function Legend({ series, onToggle }) {
  return (
    <div className="rx-legend">
      {series.map((s, k) => (
        <button key={s.name} className={s.hidden ? 'off' : ''} onClick={() => onToggle && onToggle(s.name)} aria-pressed={!s.hidden}>
          <svg width="26" height="10" viewBox="0 0 26 10"><line x1="1" x2="25" y1="5" y2="5" stroke={s.color || SERIES[k % 6]} strokeWidth="2.4" strokeDasharray={s.dash ?? undefined} strokeLinecap="round" /><Mark shape={MARK[k % 6]} x={13} y={5} r={3} color={s.color || SERIES[k % 6]} /></svg>
          {s.name}
        </button>
      ))}
    </div>
  );
}

/* ═════ ستون‌های عمودی (توزیع) ═════ */
export function Columns({ data, height = 190, onPick, active }) {
  const W = 420, H = height, pl = 8, pr = 8, pt = 22, pb = 34;
  const max = Math.max(1, ...data.map((d) => d.value));
  const bw = (W - pl - pr) / data.length;
  const [hi, setHi] = useState(null);
  return (
    <div className="rx-chart">
      <svg className="pg-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="نمودار ستونی" onMouseLeave={() => setHi(null)}>
        <line className="ch-grid" x1={pl} x2={W - pr} y1={H - pb} y2={H - pb} />
        {data.map((d, i) => {
          const h = ((H - pt - pb) * d.value) / max, x = W - pr - (i + 1) * bw + bw * 0.14, w = bw * 0.72;
          return (
            <g key={d.label} onMouseEnter={() => setHi(i)} onClick={() => onPick && onPick(d, i)} style={{ cursor: onPick ? 'pointer' : 'default' }}>
              <rect x={x - 2} y={pt - 8} width={w + 4} height={H - pt - pb + 8} fill="transparent" />
              <rect className={`rx-col ${d.tone || ''}${active === d.label ? ' on' : ''}${hi === i ? ' hi' : ''}`} x={x} y={H - pb - h} width={w} height={Math.max(h, d.value ? 2 : 0)} rx="5" style={{ '--d': i * 40 + 'ms' }} />
              <text className="ch-t rx-ct" x={x + w / 2} y={H - pb - h - 6} textAnchor="middle">{d.value ? fa(d.value) : ''}</text>
              <text className="ch-t" x={x + w / 2} y={H - pb + 14} textAnchor="middle">{d.label}</text>
            </g>
          );
        })}
      </svg>
      {hi != null && data[hi].hint ? <div className="rx-tip fix"><b>{data[hi].label}</b><span>{data[hi].hint}</span></div> : null}
    </div>
  );
}

/* ═════ نوار افقی ═════ */
export function HBars({ items, max = 20, fmt = (v) => fa(v.toFixed(1)), onPick }) {
  return (
    <div className="rx-hbars">
      {items.map((it, i) => (
        <button key={it.label} className="rx-hb" onClick={() => onPick && onPick(it)} disabled={!onPick}>
          <span className="rx-hb-l">{it.label}{it.sub ? <small>{it.sub}</small> : null}</span>
          <span className="rx-hb-t"><i className={`rx-bar ${it.tone || ''}`} style={{ width: `${Math.max(2, ((it.value ?? 0) / max) * 100)}%`, animationDelay: i * 60 + 'ms', background: it.color }} /></span>
          <b>{it.value == null ? '—' : fmt(it.value)}</b>
        </button>
      ))}
    </div>
  );
}

/* ═════ دونات ═════ */
export function Donut({ parts, center, sub, size = 150 }) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const R = 52, C = 2 * Math.PI * R;
  let acc = 0;
  const [hi, setHi] = useState(null);
  return (
    <div className="rx-donut">
      <svg viewBox="0 0 140 140" width={size} height={size} role="img" aria-label="نمودار دونات">
        <circle cx="70" cy="70" r={R} fill="none" stroke="var(--s2)" strokeWidth="16" />
        {parts.map((p, i) => {
          const len = (p.value / total) * C, off = -acc * (C / total); acc += p.value;
          return <circle key={p.label} className={`rx-seg-c ${p.tone}${hi === i ? ' hi' : ''}`} cx="70" cy="70" r={R} fill="none" strokeWidth={hi === i ? 19 : 16} strokeDasharray={`${Math.max(0, len - 2)} ${C - Math.max(0, len - 2)}`} strokeDashoffset={off} transform="rotate(-90 70 70)" onMouseEnter={() => setHi(i)} onMouseLeave={() => setHi(null)} style={{ '--d': i * 120 + 'ms' }} />;
        })}
        <text x="70" y="68" textAnchor="middle" className="rx-d-n">{hi != null ? fa(parts[hi].value) : center}</text>
        <text x="70" y="86" textAnchor="middle" className="ch-t">{hi != null ? parts[hi].label : sub}</text>
      </svg>
      <ul>{parts.map((p, i) => <li key={p.label} onMouseEnter={() => setHi(i)} onMouseLeave={() => setHi(null)}><i className={p.tone} />{p.label}<b>{fa(p.value)}</b><small>{fa(Math.round((100 * p.value) / total))}٪</small></li>)}</ul>
    </div>
  );
}

/* ═════ رادار ═════ */
export function Radar({ axes, series, size = 300 }) {
  const cx = 150, cy = 150, R = 105, n = axes.length;
  const P = (i, v) => { const a = (Math.PI * 2 * i) / n; return [cx - Math.sin(a) * R * v, cy - Math.cos(a) * R * v]; };
  const path = (vals) => vals.map((v, i) => P(i, Math.max(0.02, v)).map((x) => x.toFixed(1)).join(',')).join(' ');
  return (
    <svg className="rx-radar" viewBox="0 0 300 300" width="100%" style={{ maxWidth: size }} role="img" aria-label="نمودار رادار">
      {[0.25, 0.5, 0.75, 1].map((k) => <polygon key={k} className="ch-grid" fill="none" points={axes.map((_, i) => P(i, k).join(',')).join(' ')} />)}
      {axes.map((a, i) => { const [x, y] = P(i, 1.2); const [lx, ly] = P(i, 1); return <g key={a}><line className="ch-grid" x1={cx} y1={cy} x2={lx} y2={ly} /><text className="ch-t" x={x} y={y + 3} textAnchor="middle" style={{ fontSize: 10 }}>{a}</text></g>; })}
      {series.map((s, k) => (
        <g key={s.name} className="rx-rad-s" style={{ '--d': k * 100 + 'ms' }}>
          <polygon points={path(s.vals)} fill={s.color || SERIES[k % 6]} fillOpacity=".14" stroke={s.color || SERIES[k % 6]} strokeWidth="2.2" strokeDasharray={s.dash ?? DASH[k % 6]} strokeLinejoin="round" />
          {s.vals.map((v, i) => { const [x, y] = P(i, Math.max(0.02, v)); return <Mark key={i} shape={MARK[k % 6]} x={x} y={y} r={3} color={s.color || SERIES[k % 6]} />; })}
        </g>
      ))}
    </svg>
  );
}

/* ═════ نقشه حرارتی: ردیف‌ها × ستون‌ها ═════ */
export function Heat({ rows, cols, get, onCell, cellTip }) {
  const id = useId();
  return (
    <div className="rx-heat" role="table" aria-label="نقشه حرارتی نمرات" id={id}>
      <table>
        <thead><tr><th />{cols.map((c) => <th key={c}><span>{c}</span></th>)}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key}>
              <th scope="row"><button className="rx-lnk" onClick={() => r.onClick && r.onClick()}>{r.label}</button></th>
              {cols.map((c) => {
                const v = get(r, c);
                const t = v == null ? 'n' : v >= 17 ? 'g' : v >= 12 ? 'y' : 'r';
                return <td key={c}><button className={`rx-hc ${t}`} title={cellTip ? cellTip(r, c, v) : ''} onClick={() => onCell && onCell(r, c, v)} disabled={v == null}>{v == null ? '—' : fa(v)}</button></td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ═════ حلقه‌ی پیشرفت ═════ */
export function Ring({ value, label, size = 86 }) {
  const R = 36, C = 2 * Math.PI * R;
  return (
    <svg viewBox="0 0 90 90" width={size} height={size} className="rx-ring" role="img" aria-label={label}>
      <circle cx="45" cy="45" r={R} fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="9" />
      <circle cx="45" cy="45" r={R} fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${(C * value) / 100} ${C}`} transform="rotate(-90 45 45)" style={{ transition: 'stroke-dasharray .7s var(--rx-ease)' }} />
      <text x="45" y="50" textAnchor="middle" className="rx-ring-n">{fa(Math.round(value))}٪</text>
    </svg>
  );
}

export const useMemoList = useMemo;
