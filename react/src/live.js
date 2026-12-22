/* eslint-disable no-undef */
// اعلان‌های زنده‌ی آزمایشی: رویدادهای ساختگی (تحویل تکلیف، یادآوری کلاس و مهلت نمره) برای نمایش رفتار زنده‌ی پنل.
// در نسخه‌ی واقعی با WebSocket / SSE از بک‌اند جایگزین می‌شود.
import { Data, notify, isTeacher } from './core.jsx';
import { Notify } from './ui.jsx';
import { Modals } from './modals.jsx';

const go = (tab, cid) => () => { Class.tab = tab; App.go('class', cid); };
const makers = [
  // یک دانش‌آموز تکلیف را تحویل می‌دهد → آمار داشبورد زنده تغییر می‌کند
  () => {
    const pool = DB.classes.flatMap((c) => c.homework.flatMap((h) => c.students.filter((s) => !h.subs[s.id]).map((s) => ({ c, h, s }))));
    if (!pool.length) return null;
    const { c, h, s } = pool[Math.floor(Math.random() * pool.length)];
    h.subs[s.id] = { ai: null, ok: false };
    const msg = `${s.name} تکلیف «${h.title}» را تحویل داد`;
    Data.addNotice(msg, { ic: 'notebook-pen', go: go('homework', c.id) });
    return { type: 'info', title: 'تکلیف جدید', msg, action: { label: 'بررسی', run: go('homework', c.id) } };
  },
  // یادآوری کلاس بعدی
  () => {
    const s = DB.schedule[Math.floor(Math.random() * DB.schedule.length)];
    if (!s || !cls(s.c)) return null;
    const msg = `کلاس ${cls(s.c).name} ساعت ${s.t} شروع می‌شود (${s.topic})`;
    Data.addNotice('یادآوری: ' + msg, { ic: 'alarm-clock', go: go('overview', s.c) });
    return { type: 'reminder', msg, action: { label: 'باز کردن کلاس', run: go('overview', s.c) } };
  },
  // یادآوری نمره‌های ثبت‌نشده
  () => {
    const x = DB.classes.map((c) => ({ c, e: c.exams.at(-1), n: c.students.filter((s) => c.exams.length && s.grades[c.exams.at(-1)] == null).length })).filter((o) => o.n);
    if (!x.length) return null;
    const o = x[Math.floor(Math.random() * x.length)];
    const msg = `نمره «${o.e}» برای ${fa(o.n)} دانش‌آموز ${o.c.name} هنوز ثبت نشده است`;
    Data.addNotice('یادآوری: ' + msg, { ic: 'triangle-alert', go: () => { Grades.cid = o.c.id; App.go('grades', o.c.id); } });
    return { type: 'reminder', msg, action: { label: 'ثبت نمره', run: () => Modals.open('grade', { cid: o.c.id }) } };
  },
];

let n = 0, k = 0, timer = null;
const MAX = 6;
const tick = () => {
  timer = null;
  if (n >= MAX) return;
  const ready = isTeacher() && !document.hidden && !$('#app').hidden && Auth.user() && !Modals.any();
  if (ready) {
    for (let i = 0; i < makers.length; i++) {
      const t = makers[k++ % makers.length]();
      if (t) { Notify.push({ ...t, dur: 6000 }); n++; break; }
    }
  }
  schedule(ready ? 55000 : 15000);
};
const schedule = (ms) => { timer = setTimeout(tick, ms); };
export const Live = { start() { if (!timer) schedule(22000); }, count: () => n };
