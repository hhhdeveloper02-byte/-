/* eslint-disable no-undef */
// بند ۲۵ — سطح دسترسی پویا: امکانات پنل دبیر متناسب با سطح دسترسی او نمایش داده می‌شود.
// سطح را مدیر مدرسه تعیین می‌کند (از مسیر «درخواست ← تأیید مدیر» در js/perm.js)؛ پیش‌فرض: دسترسی کامل.
// «پیش‌نمایش سطح» فقط برای دیدن ظاهر پنل در هر سطح است و در همان نشست مرورگر می‌ماند؛ دسترسی واقعی را تغییر نمی‌دهد.
import React, { useState } from 'react';
import { Icon, fa, notify, useStore } from './core.jsx';
import { Hero } from './kit.jsx';
import { Modal, Field, Select, Notify } from './ui.jsx';

/* هر امکان: کمینه‌ی سطح لازم (۰ پایه، ۱ استاندارد، ۲ کامل) */
export const FEATURES = {
  calendar: { icon: 'calendar-days', l: 'تقویم تعاملی', d: 'امتحان، جلسه و مهلت تکالیف', min: 0 },
  tasks: { icon: 'list-checks', l: 'مدیریت کارها', d: 'اولویت، مهلت و پیگیری', min: 0 },
  files: { icon: 'folder-up', l: 'مرکز فایل‌ها', d: 'بارگذاری و پیش‌نمایش', min: 0 },
  sheet: { icon: 'table-properties', l: 'جدول قابل ویرایش', d: 'ویرایش مستقیم نمرات', min: 1 },
  bank: { icon: 'library', l: 'بانک سؤالات', d: 'سؤال، ورود گروهی، ساخت آزمون', min: 1 },
  charts: { icon: 'chart-spline', l: 'نمودارهای تعاملی', d: 'روند و توزیع نمرات', min: 1 },
  bulk: { icon: 'users-round', l: 'عملیات گروهی', d: 'چند دانش‌آموز، یک اقدام', min: 2 },
  compare: { icon: 'scale', l: 'مقایسه کلاس‌ها', d: 'آمار و آزمون معناداری', min: 2 },
  builder: { icon: 'file-sliders', l: 'گزارش‌ساز پویا', d: 'گزارش اختصاصی و خروجی', min: 2 },
};
export const LEVELS = [
  { id: 'basic', l: 'دبیر پایه', icon: 'user-round', d: 'برنامه‌ریزی و فایل‌ها' },
  { id: 'standard', l: 'دبیر استاندارد', icon: 'user-round-check', d: 'نمرات، بانک سؤال و نمودار' },
  { id: 'full', l: 'دسترسی کامل', icon: 'shield-check', d: 'همه‌ی ابزارهای پیشرفته' },
];
const IDS = LEVELS.map((l) => l.id);
const KEY = () => 'mentora-access:' + (DB.teacher && DB.teacher.nid);
const PREV = 'mentora-access-preview';

export const Access = {
  real() { try { const v = localStorage.getItem(KEY()); return IDS.includes(v) ? v : 'full'; } catch (e) { return 'full'; } },
  preview() { try { const v = sessionStorage.getItem(PREV); return IDS.includes(v) ? v : null; } catch (e) { return null; } },
  level() { return this.preview() || this.real(); },
  rank() { return IDS.indexOf(this.level()); },
  can(v) { const f = FEATURES[v]; return !f || this.rank() >= f.min; },
  count(levelId) { return Object.values(FEATURES).filter((f) => IDS.indexOf(levelId) >= f.min).length; },
  setPreview(v) {
    try { if (v && v !== this.real()) sessionStorage.setItem(PREV, v); else sessionStorage.removeItem(PREV); } catch (e) { /* حافظه در دسترس نیست */ }
    notify();
  },
};

const lvl = (id) => LEVELS.find((l) => l.id === id) || LEVELS[2];
const needLevel = (f) => LEVELS[FEATURES[f].min];

/* ——— پنجره‌ی درخواست دسترسی ——— */
function RequestModal({ focus, close }) {
  const real = IDS.indexOf(Access.real());
  const up = LEVELS.filter((_, i) => i > real);
  const want = focus ? needLevel(focus).id : up[0] && up[0].id;
  const [to, setTo] = useState(want || '');
  const [why, setWhy] = useState('');
  const send = () => {
    if (!to) return;
    const l = lvl(to);
    const label = `ارتقای سطح دسترسی به «${l.l}»` + (focus ? ` (برای ${FEATURES[focus].l})` : '');
    if (typeof Perm !== 'undefined' && Perm.ask('access', { level: to, why: why.trim(), feature: focus || '' }, label, 'ac:' + to)) {
      Notify.push({ type: 'success', msg: 'درخواست ارتقای دسترسی برای مدیر مدرسه ارسال شد' });
      notify();
      close();
    }
  };
  return (
    <Modal title="درخواست ارتقای دسترسی" icon="key-round" onClose={close}
      foot={<><button className="btn o" onClick={close}>انصراف</button><button className="btn" onClick={send} disabled={!to}><Icon name="send" />ارسال به مدیر</button></>}>
      <p className="mu" style={{ marginTop: 0 }}>تغییر سطح دسترسی را فقط مدیر مدرسه می‌تواند تأیید کند؛ پس از تأیید، امکانات جدید خودکار نمایش داده می‌شوند.</p>
      <Field label="سطح مورد نیاز">
        <Select value={to} onChange={setTo} options={up.map((l) => ({ v: l.id, l: `${l.l} — ${l.d}` }))} />
      </Field>
      <Field label="دلیل درخواست (اختیاری)"><textarea className="f-in" rows={3} value={why} onChange={(e) => setWhy(e.target.value)} placeholder="مثلاً: برای ثبت گروهی نمرات امتحان میان‌ترم" /></Field>
    </Modal>
  );
}

/* ——— صفحه‌ی «سطح دسترسی من» ——— */
export function AccessPage({ focus }) {
  useStore();
  const [req, setReq] = useState(null); // null | { focus }
  const real = Access.real(), prev = Access.preview(), cur = Access.level();
  const ri = IDS.indexOf(cur);
  const mine = typeof Perm !== 'undefined' ? Perm.mine().filter((r) => r.kind === 'access').slice(-3).reverse() : [];
  const pending = mine.find((r) => r.st === 'pending');
  const canUp = IDS.indexOf(real) < IDS.length - 1;
  const total = Object.keys(FEATURES).length;

  return (
    <div className="rx-stagger ac-page">
      <Hero icon="shield-check" kicker="حساب کاربری" title="سطح دسترسی من" sub={`${lvl(cur).l} · ${fa(Access.count(cur))} از ${fa(total)} ابزار پیشرفته فعال`}>
        {canUp ? <button className="btn o" onClick={() => setReq({})} disabled={!!pending}><Icon name="key-round" />{pending ? 'درخواست در انتظار' : 'درخواست ارتقا'}</button> : null}
      </Hero>

      {prev ? (
        <div className="ac-prev" role="status" style={{ '--i': 1 }}>
          <Icon name="eye" />
          <span>پنل در حال نمایش با سطح <b>{lvl(prev).l}</b> است (فقط پیش‌نمایش؛ دسترسی واقعی شما <b>{lvl(real).l}</b> است).</span>
          <button className="btn o" onClick={() => Access.setPreview(null)}><Icon name="undo-2" />پایان پیش‌نمایش</button>
        </div>
      ) : null}

      <div className="card ac-ladder-c" style={{ '--i': 2 }}>
        <h3><Icon name="sliders-horizontal" />سطح‌ها<small className="mu" style={{ marginInlineStart: 'auto' }}>برای دیدن پنل با هر سطح، آن را بزنید</small></h3>
        <div className="ac-ladder" role="tablist" aria-label="سطح دسترسی">
          {LEVELS.map((l, i) => (
            <button key={l.id} role="tab" aria-selected={cur === l.id} className={`ac-step${i <= ri ? ' reach' : ''}${cur === l.id ? ' on' : ''}`} onClick={() => Access.setPreview(l.id)}>
              <span className="ac-node"><Icon name={i <= ri ? l.icon : 'lock'} /></span>
              <b>{l.l}</b>
              <small>{l.d}</small>
              <em className="ac-cnt">{fa(Access.count(l.id))} ابزار</em>
              {real === l.id ? <span className="ac-me"><Icon name="badge-check" />سطح شما</span> : prev === l.id ? <span className="ac-me pv"><Icon name="eye" />پیش‌نمایش</span> : null}
            </button>
          ))}
        </div>
      </div>

      <div className="sec" style={{ '--i': 3 }}><h2>امکانات پنل</h2><span className="mu">{fa(Access.count(cur))} فعال · {fa(total - Access.count(cur))} قفل</span></div>
      <div className="ac-grid" style={{ '--i': 3 }}>
        {Object.entries(FEATURES).map(([v, f]) => {
          const ok = Access.can(v);
          return (
            <div key={v} className={`ac-feat${ok ? '' : ' lock'}${focus === v ? ' focus' : ''}`}>
              <span className="ac-fic"><Icon name={f.icon} /></span>
              <span className="ac-ftx"><b>{f.l}</b><small>{f.d}</small></span>
              <span className={`ac-pill${ok ? ' ok' : ''}`}><Icon name={ok ? 'circle-check' : 'lock'} />{ok ? 'فعال' : `از سطح «${needLevel(v).l}»`}</span>
              {ok
                ? <button className="btn o" onClick={() => App.go(v)}><Icon name="arrow-left" />باز کردن</button>
                : canUp ? <button className="btn o" disabled={!!pending} onClick={() => setReq({ focus: v })}><Icon name="key-round" />{pending ? 'درخواست در انتظار' : 'درخواست دسترسی'}</button> : null}
            </div>
          );
        })}
      </div>

      {mine.length ? (
        <div className="card" style={{ '--i': 4 }}>
          <h3><Icon name="inbox" />درخواست‌های دسترسی من</h3>
          {mine.map((r) => (
            <div className="row" key={r.id}>
              <span>{r.label}<small>{r.at}{r.st === 'rejected' && r.note ? ' · دلیل: ' + r.note : ''}</small></span>
              <span className={`badge ${r.st === 'pending' ? 'y' : r.st === 'approved' ? 'g' : 'r'}`}>{r.st === 'pending' ? 'در انتظار تأیید مدیر' : r.st === 'approved' ? 'تأیید شد' : 'رد شد'}</span>
            </div>
          ))}
        </div>
      ) : null}

      {req ? <RequestModal focus={req.focus} close={() => setReq(null)} /> : null}
    </div>
  );
}

/* نوار هشدار بالای پنل هنگام پیش‌نمایش (روی همه‌ی صفحه‌ها) */
export function PreviewStrip() {
  useStore();
  const p = Access.preview();
  if (!p || !isT() || App.cur === 'access') return null; // در صفحه‌ی «سطح دسترسی» همان نوار داخل صفحه کافی است
  return (
    <div className="ac-strip" role="status">
      <Icon name="eye" /><span>پیش‌نمایش سطح «{lvl(p).l}»</span>
      <button onClick={() => Access.setPreview(null)}>پایان</button>
    </div>
  );
}
const isT = () => { const r = localStorage.getItem('mentora-role'); return !r || r === 'teacher'; };
