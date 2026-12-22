/* eslint-disable no-undef */
// صفحه‌بندی: هوک وضعیت + نوار صفحه‌بندی (مدیریت فهرست‌های بزرگ دانش‌آموزان)
import React, { useEffect, useMemo, useState } from 'react';
import { Icon, fa } from './core.jsx';

const SIZES = [10, 25, 50, 100];
const KEY = 'mentora-pgsize';
const loadSize = () => { try { const n = +localStorage.getItem(KEY); return SIZES.includes(n) ? n : 10; } catch (e) { return 10; } };

/* total: تعداد کل ردیف‌های فیلترشده — resetKey: با تغییر آن (فیلتر، جست‌وجو، مرتب‌سازی) به صفحه‌ی اول برمی‌گردد */
export function usePager(total, resetKey = '') {
  const [size, setSizeS] = useState(loadSize);
  const [page, setPage] = useState(1);
  useEffect(() => { setPage(1); }, [resetKey, size]);
  const pages = Math.max(1, Math.ceil(total / size));
  const p = Math.min(page, pages);
  const setSize = (n) => { setSizeS(n); try { localStorage.setItem(KEY, String(n)); } catch (e) { /* حالت خصوصی */ } };
  return useMemo(() => ({
    page: p, pages, size, total, setPage, setSize,
    from: total ? (p - 1) * size : 0, to: Math.min(total, p * size),
    slice: (rows) => rows.slice((p - 1) * size, p * size),
  }), [p, pages, size, total]);
}

/* شماره‌ی صفحه‌ها با «…» برای فهرست‌های بلند: ۱ … ۴ ۵ ۶ … ۱۲ */
const windowOf = (p, n) => {
  if (n <= 7) return Array.from({ length: n }, (_, i) => i + 1);
  const s = new Set([1, 2, n - 1, n, p - 1, p, p + 1]);
  const L = [...s].filter((x) => x >= 1 && x <= n).sort((a, b) => a - b);
  const out = []; L.forEach((x, i) => { if (i && x - L[i - 1] > 1) out.push('…' + x); out.push(x); });
  return out;
};

export function Pager({ pager, label = 'مورد', sizes = SIZES }) {
  const { page, pages, size, total, from, to, setPage, setSize } = pager;
  const [jump, setJump] = useState('');
  if (!total) return null;
  const go = (n) => setPage(Math.max(1, Math.min(pages, n)));
  const submit = (e) => {
    e.preventDefault();
    const n = parseInt(String(jump).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)), 10);
    if (!isNaN(n)) go(n); setJump('');
  };
  return (
    <nav className="rx-pager" aria-label="صفحه‌بندی">
      <span className="rx-pg-info">{fa(from + 1)}–{fa(to)} از {fa(total)} {label}</span>
      {pages > 1 ? (
        <div className="rx-pg-btns">
          <button className="rx-pg-b" onClick={() => go(1)} disabled={page === 1} aria-label="صفحه‌ی اول"><Icon name="chevrons-right" /></button>
          <button className="rx-pg-b" onClick={() => go(page - 1)} disabled={page === 1} aria-label="صفحه‌ی قبل"><Icon name="chevron-right" /></button>
          {windowOf(page, pages).map((x) => (typeof x === 'string'
            ? <span key={x} className="rx-pg-dots">…</span>
            : <button key={x} className={`rx-pg-b n${x === page ? ' on' : ''}`} onClick={() => go(x)} aria-current={x === page ? 'page' : undefined} aria-label={`صفحه‌ی ${fa(x)}`}>{fa(x)}</button>))}
          <button className="rx-pg-b" onClick={() => go(page + 1)} disabled={page === pages} aria-label="صفحه‌ی بعد"><Icon name="chevron-left" /></button>
          <button className="rx-pg-b" onClick={() => go(pages)} disabled={page === pages} aria-label="صفحه‌ی آخر"><Icon name="chevrons-left" /></button>
        </div>
      ) : <span />}
      <div className="rx-pg-end">
        {pages > 5 ? (
          <form onSubmit={submit} className="rx-pg-jump"><input value={jump} onChange={(e) => setJump(e.target.value)} inputMode="numeric" placeholder="برو به" aria-label="رفتن به صفحه" /></form>
        ) : null}
        {total > sizes[0] ? (
          <label className="rx-pg-size"><select value={size} onChange={(e) => setSize(+e.target.value)} aria-label="تعداد در هر صفحه">
            {sizes.map((n) => <option key={n} value={n}>{fa(n)} در صفحه</option>)}
          </select></label>
        ) : null}
      </div>
    </nav>
  );
}
