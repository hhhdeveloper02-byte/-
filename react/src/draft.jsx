/* eslint-disable no-undef */
// ذخیره‌ی خودکار فرم‌ها: پیش‌نویس در مرورگر نگه‌داری می‌شود و با بازشدن دوباره‌ی فرم قابل بازیابی است
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Icon, fa } from './core.jsx';

const PFX = 'mentora-draft:';
const TTL = 7 * 24 * 3600 * 1000; // پیش‌نویس‌های قدیمی‌تر از یک هفته دور ریخته می‌شوند
export const Drafts = {
  get(k) {
    try {
      const r = JSON.parse(localStorage.getItem(PFX + k));
      if (!r || r.v == null) return null;
      if (Date.now() - r.t > TTL) { localStorage.removeItem(PFX + k); return null; }
      return r;
    } catch (e) { return null; }
  },
  set(k, v) { try { localStorage.setItem(PFX + k, JSON.stringify({ v, t: Date.now() })); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem(PFX + k); } catch (e) { /* ignore */ } },
};

export const ago = (t) => {
  const s = Math.round((Date.now() - t) / 1000);
  if (s < 10) return 'همین الان';
  if (s < 60) return `${fa(s)} ثانیه پیش`;
  const m = Math.round(s / 60); if (m < 60) return `${fa(m)} دقیقه پیش`;
  const h = Math.round(m / 60); if (h < 24) return `${fa(h)} ساعت پیش`;
  return `${fa(Math.round(h / 24))} روز پیش`;
};

/* key: شناسه‌ی یکتای فرم — value: وضعیت فرم — onRestore(v): بازگرداندن مقدار ذخیره‌شده به فرم
   isEmpty(v): اگر درست بود پیش‌نویسی لازم نیست (مثلاً هیچ تغییری ثبت نشده) */
export function useAutosave(key, value, { enabled = true, onRestore, isEmpty, delay = 700 } = {}) {
  const json = useMemo(() => JSON.stringify(value), [value]);
  const jsonRef = useRef(json); jsonRef.current = json;
  const valRef = useRef(value); valRef.current = value;
  const base = useRef(json);
  const muted = useRef(null); // وضعیتی که کاربر صریحاً ثبت/لغو کرده؛ دیگر پیش‌نویس نمی‌شود
  const [found, setFound] = useState(() => (enabled ? Drafts.get(key) : null));
  const [status, setStatus] = useState('idle');
  const [at, setAt] = useState(null);
  const blank = useCallback((v, j) => (isEmpty ? isEmpty(v) : j === base.current), [isEmpty]);

  const write = useCallback(() => {
    if (!enabled) return;
    if (muted.current === jsonRef.current || blank(valRef.current, jsonRef.current)) { Drafts.del(key); setStatus('idle'); setAt(null); return; }
    const ok = Drafts.set(key, valRef.current);
    setStatus(ok ? 'saved' : 'error'); setAt(Date.now());
  }, [enabled, key, blank]);

  // نوشتن با کمی تأخیر پس از هر تغییر (تا زمانی که کاربر پیش‌نویس قبلی را بازیابی/حذف نکرده، چیزی روی آن نوشته نمی‌شود)
  useEffect(() => {
    if (!enabled || found) return undefined;
    if (muted.current === json || blank(value, json)) { if (status !== 'idle') write(); return undefined; }
    setStatus('saving');
    const h = setTimeout(write, delay);
    return () => clearTimeout(h);
  }, [json, enabled, found]); // eslint-disable-line

  // بستن تب / بازگشت: بلافاصله ذخیره شود؛ بسته‌شدن فرم هم پیش‌نویس را نگه می‌دارد
  useEffect(() => {
    if (!enabled) return undefined;
    const flush = () => { if (!found) write(); };
    window.addEventListener('pagehide', flush);
    return () => { window.removeEventListener('pagehide', flush); flush(); };
  }, [enabled, found, write]);

  return {
    status, at, found, enabled,
    restore() { if (found) { onRestore && onRestore(found.v); setFound(null); } },
    discard() { Drafts.del(key); setFound(null); },
    clear() { Drafts.del(key); muted.current = jsonRef.current; base.current = jsonRef.current; setStatus('idle'); setAt(null); setFound(null); },
  };
}

/* نوار وضعیت ذخیره‌ی خودکار (بالای فرم) */
export function DraftBar({ d, className = '' }) {
  const [, tick] = useState(0);
  useEffect(() => { const h = setInterval(() => tick((n) => n + 1), 20000); return () => clearInterval(h); }, []);
  if (!d.enabled) return null;
  if (d.found) {
    return (
      <div className={`rx-draft found ${className}`} role="status">
        <Icon name="history" />
        <span>پیش‌نویس ذخیره‌نشده‌ای از <b>{ago(d.found.t)}</b> پیدا شد.</span>
        <span className="rx-dr-act">
          <button type="button" onClick={d.restore}>بازیابی</button>
          <button type="button" onClick={d.discard}>حذف</button>
        </span>
      </div>
    );
  }
  const M = {
    idle: ['cloud', 'ذخیره‌ی خودکار فعال است'],
    saving: ['loader-circle', 'در حال ذخیره…'],
    saved: ['circle-check', `ذخیره شد · ${d.at ? ago(d.at) : ''}`],
    error: ['cloud-off', 'ذخیره‌ی خودکار ممکن نشد'],
  }[d.status];
  return (
    <div className={`rx-draft ${d.status} ${className}`} role="status" aria-live="polite">
      <Icon name={M[0]} className={d.status === 'saving' ? 'spin' : ''} /><span>{M[1]}</span>
    </div>
  );
}
