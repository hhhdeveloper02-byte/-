/* eslint-disable no-undef */
// هسته: آیکون، ذخیره‌گاه واکنش‌گرا، تاریخ شمسی و انتخابگرهای داده.
// DB و توابع کمکی (fa, tone, sAvg, …) از اسکریپت‌های قبلی برنامه خوانده می‌شوند تا داده‌ها و ظاهر یکی بماند.
import React, { useSyncExternalStore } from 'react';

/* ——— آیکون Lucide (همان کتابخانه‌ی داخلی پروژه) ——— */
const pascal = (n) => n.split('-').map((p) => p[0].toUpperCase() + p.slice(1)).join('');
const camel = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k.replace(/-(\w)/g, (_, c) => c.toUpperCase()), v]));
export function Icon({ name, className = '', ...rest }) {
  const node = window.lucide && window.lucide.icons && window.lucide.icons[pascal(name)];
  if (!node) return <span className="lucide" />;
  const [, attrs, kids] = node;
  const { width, height, ...a } = camel(attrs);
  return (
    <svg {...a} className={'lucide ' + className} aria-hidden="true" {...rest}>
      {kids.map(([t, p], i) => React.createElement(t, { key: i, ...camel(p) }))}
    </svg>
  );
}

/* ——— ذخیره‌گاه ساده: هر تغییر داده → notify() → همه‌ی کامپوننت‌ها بدون بارگذاری مجدد بازرسم می‌شوند ——— */
let ver = 0;
const subs = new Set();
export const notify = () => { ver++; subs.forEach((f) => f()); };
export const useStore = () => useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb); }, () => ver);

/* ——— متن فارسی ——— */
export const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
export const en = (s) => String(s).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
export const norm = (s) => String(s ?? '')
  .replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[ۀة]/g, 'ه').replace(/[‌‏]/g, ' ')
  .replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
  .toLowerCase();
export const toLatin = (s) => norm(s).replace(/\s/g, '');

/* ——— تاریخ شمسی (رشته‌ی ۱۴۰۵/۰۸/۱۰ ↔ عدد قابل مقایسه) ——— */
export const parseJ = (s) => {
  const m = toLatin(s || '').match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/);
  return m ? +m[1] * 10000 + +m[2] * 100 + +m[3] : null;
};
const pad = (n) => String(n).padStart(2, '0');
export const jStr = (n) => (n == null ? '—' : fa(`${Math.floor(n / 10000)}/${pad(Math.floor(n / 100) % 100)}/${pad(n % 100)}`));
export const todayJ = () => {
  const p = new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date());
  const g = (t) => +p.find((x) => x.type === t).value;
  return g('year') * 10000 + g('month') * 100 + g('day');
};
export const addDaysJ = (n, days) => {
  let y = Math.floor(n / 10000), m = Math.floor(n / 100) % 100, d = (n % 100) + days;
  const len = (mm) => (mm <= 6 ? 31 : mm <= 11 ? 30 : 29);
  while (d > len(m)) { d -= len(m); m++; if (m > 12) { m = 1; y++; } }
  while (d < 1) { m--; if (m < 1) { m = 12; y--; } d += len(m); }
  return y * 10000 + m * 100 + d;
};
const hash = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);

/* ——— انتخابگرهای داده (بر پایه‌ی همان DB آزمایشی) ——— */
export const subjectOf = (c) => c.subject || String(c.name).split(' ')[0];
export const statusOf = (v) => (v == null ? 'n' : v >= 17 ? 'g' : v >= 12 ? 'y' : 'r');
export const STATUS_FA = { g: 'بالا', y: 'متوسط', r: 'پایین', n: 'بدون نمره' };
export const examDate = (c, title) => {
  if (c.examDates && c.examDates[title]) return c.examDates[title];
  const e = (c.examList || []).find((x) => x.title === title);
  if (e && parseJ(e.date)) return e.date;
  const h = String(title).startsWith('تکلیف: ') && c.homework.find((x) => 'تکلیف: ' + x.title === title);
  if (h && parseJ(h.due)) return h.due;
  // نمونه‌ی آزمایشی: تاریخ ثابت و پایدار برای هر عنوان
  return fa(`1405/08/${pad(2 + (Math.abs(hash(title + c.id)) % 22))}`);
};
export const gradeRows = () => {
  const out = [];
  DB.classes.forEach((c) => {
    const mean = {};
    c.exams.forEach((x) => { mean[x] = avg(c.students.map((s) => s.grades[x])); });
    c.students.forEach((s) => c.exams.forEach((x) => {
      const v = s.grades[x];
      if (v == null) return;
      const d = examDate(c, x);
      out.push({ id: `${c.id}:${s.id}:${x}`, c, s, exam: x, v, date: d, dn: parseJ(d), subject: subjectOf(c), st: statusOf(v), diff: mean[x] == null ? 0 : v - mean[x] });
    }));
  });
  return out;
};
export const hwRows = () => {
  const out = [];
  DB.classes.forEach((c) => c.homework.forEach((h) => c.students.forEach((s) => {
    const sub = h.subs[s.id];
    const st = !sub ? 'miss' : sub.ok ? 'done' : 'wait';
    out.push({ id: `${c.id}:${h.id}:${s.id}`, c, h, s, st, v: sub && sub.ai != null ? sub.ai : null, due: h.due, dn: parseJ(h.due), subject: subjectOf(c) });
  })));
  return out;
};
export const HW_FA = { done: 'تأیید شده', wait: 'در انتظار بررسی', miss: 'تحویل نشده' };
export const studentRows = () => DB.classes.flatMap((c) => c.students.map((s) => {
  const a = sAvg(s);
  const trend = c.exams.map((x) => s.grades[x]).filter((v) => v != null);
  return {
    id: `${c.id}:${s.id}`, c, s, avg: a, st: statusOf(a), subject: subjectOf(c), trend,
    hw: c.homework.filter((h) => h.subs[s.id]).length, hwTotal: c.homework.length,
    abs: c.attLog.filter((l) => l.absent.includes(s.id)).length,
  };
}));

/* ——— تغییر داده (آزمایشی، فقط در حافظه) ——— */
export const Data = {
  setGrade(c, s, exam, v, date) {
    Grades.set(c, s, exam, v);
    c.examDates = c.examDates || {};
    if (date && parseJ(date)) c.examDates[exam] = date;
    notify();
  },
  delGrade(c, s, exam) { delete s.grades[exam]; notify(); },
  addNotice(t, extra = {}) {
    DB.notices.unshift({ t, d: 'همین الان', read: false, ...extra });
    if (DB.notices.length > 12) DB.notices.length = 12;
    try { App.bell(); } catch (e) { /* خارج از پنل دبیر */ }
    notify();
  },
};

export const isTeacher = () => { const r = localStorage.getItem('mentora-role'); return !r || r === 'teacher'; };
export const goto = (v, p, opt) => App.go(v, p, opt);

