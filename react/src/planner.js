/* eslint-disable no-undef */
// ذخیره‌گاه «تقویم و کارها» (آزمایشی: localStorage مرورگر) + محاسبات آماری مشترک بخش‌های ابزار پیشرفته
import { useSyncExternalStore } from 'react';
import { todayJ, addDaysJ, parseJ, subjectOf, statusOf, fa } from './core.jsx';
import { ExamPlan } from './examstore.js';

const KEY = 'mentora-planner-v1';
const subs = new Set();
let state = load();
let ver = 0;

function seed() {
  const t = todayJ(), d = (n) => addDaysJ(t, n);
  const c = DB.classes;
  return {
    seq: 100,
    events: [
      { id: 'e1', title: 'آزمون فصل ۳ — ریاضی دهم', type: 'exam', date: d(2), time: '۰۸:۳۰', cid: c[0]?.id, note: 'فصل مشتق · ۴۵ دقیقه' },
      { id: 'e2', title: 'جلسه شورای دبیران', type: 'meeting', date: d(1), time: '۱۰:۰۰', note: 'کتابخانه مدرسه' },
      { id: 'e3', title: 'جلسه رفع اشکال', type: 'session', date: d(3), time: '۱۴:۰۰', cid: c[1]?.id, note: 'تبدیل‌های هندسی' },
      { id: 'e4', title: 'مهلت ثبت نمرات میان‌ترم', type: 'other', date: d(4), time: '', note: '' },
      { id: 'e5', title: 'کوئیز ۲ — آمار', type: 'exam', date: d(6), time: '۰۹:۳۰', cid: c[2]?.id, note: '' },
      { id: 'e6', title: 'جلسه اولیا', type: 'meeting', date: d(9), time: '۱۶:۰۰', note: 'سالن اجتماعات' },
      { id: 'e7', title: 'کلاس جبرانی', type: 'session', date: d(-2), time: '۱۳:۰۰', cid: c[0]?.id, note: '' },
      { id: 'e8', title: 'آزمون تعیین سطح', type: 'exam', date: d(12), time: '۰۸:۰۰', cid: c[1]?.id, note: '' },
    ],
    tasks: [
      { id: 't1', title: 'تصحیح برگه‌های میان‌ترم', pri: 'urgent', status: 'doing', due: d(1), cid: c[0]?.id, note: '', done: 0 },
      { id: 't2', title: 'تماس با والدین حسین محمدی', pri: 'high', status: 'todo', due: d(2), cid: c[0]?.id, note: 'درباره افت نمره', done: 0 },
      { id: 't3', title: 'آماده‌سازی طرح درس جلسه آینده', pri: 'mid', status: 'todo', due: d(3), cid: c[1]?.id, note: '', done: 0 },
      { id: 't4', title: 'بارگذاری نمرات در دفتر مدرسه', pri: 'high', status: 'todo', due: d(-1), cid: null, note: '', done: 0 },
      { id: 't5', title: 'طراحی ۱۰ سؤال برای بانک سؤالات', pri: 'low', status: 'todo', due: d(7), cid: null, note: '', done: 0 },
      { id: 't6', title: 'ارسال گزارش هفتگی به مدیر', pri: 'mid', status: 'done', due: d(-3), cid: null, note: '', done: 1 },
      { id: 't7', title: 'بازبینی تکالیف فصل ۲', pri: 'mid', status: 'doing', due: d(0), cid: c[2]?.id, note: '', done: 0 },
    ],
  };
}
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.events && s.tasks) return s; } catch (e) { /* خالی */ }
  return seed();
}
function commit(next) {
  state = next; ver++;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* حافظه پر */ }
  subs.forEach((f) => f());
}
export const usePlanner = () => { useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb); }, () => ver); return state; };

export const TYPES = {
  exam: { l: 'امتحان', icon: 'file-pen-line' },
  session: { l: 'جلسه', icon: 'presentation' },
  meeting: { l: 'نشست', icon: 'users' },
  hw: { l: 'تکلیف', icon: 'notebook-pen' },
  task: { l: 'کار', icon: 'square-check-big' },
  other: { l: 'سایر', icon: 'bookmark' },
};
export const PRI = {
  urgent: { l: 'فوری', icon: 'flame', w: 0 },
  high: { l: 'زیاد', icon: 'chevrons-up', w: 1 },
  mid: { l: 'متوسط', icon: 'equal', w: 2 },
  low: { l: 'کم', icon: 'chevron-down', w: 3 },
};
export const STATUS = { todo: { l: 'انجام نشده', icon: 'circle' }, doing: { l: 'در حال انجام', icon: 'loader' }, done: { l: 'انجام شد', icon: 'circle-check-big' } };

export const Planner = {
  get: () => state,
  addEvent(e) { commit({ ...state, seq: state.seq + 1, events: [...state.events, { ...e, id: 'e' + (state.seq + 1) }] }); },
  setEvent(id, p) { commit({ ...state, events: state.events.map((e) => (e.id === id ? { ...e, ...p } : e)) }); },
  delEvent(id) { commit({ ...state, events: state.events.filter((e) => e.id !== id) }); },
  addTask(t) { const id = 't' + (state.seq + 1); commit({ ...state, seq: state.seq + 1, tasks: [{ status: 'todo', pri: 'mid', due: null, cid: null, note: '', done: 0, ...t, id }, ...state.tasks] }); return id; },
  setTask(id, p) {
    commit({ ...state, tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...p, ...(p.status ? { done: p.status === 'done' ? 1 : 0 } : {}) } : t)) });
  },
  delTask(id) { commit({ ...state, tasks: state.tasks.filter((t) => t.id !== id) }); },
  clearDone() { commit({ ...state, tasks: state.tasks.filter((t) => t.status !== 'done') }); },
  reset() { commit(seed()); },
};

/* همه‌ی رویدادها: دستی + امتحان‌ها و مهلت تکلیف‌های کلاس‌ها + مهلت کارها */
export function allEvents(st = state) {
  const out = st.events.map((e) => ({ ...e, own: true }));
  ExamPlan.all().forEach((x) => { const c = cls(x.cid); out.push({ id: 'ep' + x.id, title: `${x.title}${c ? ' — ' + c.name : ''}`, type: 'exam', date: x.date, time: x.time || '', cid: x.cid, ro: true, note: 'برنامه امتحانی' + (x.by ? ' · ' + x.by : '') }); });
  DB.classes.forEach((c) => {
    (c.examList || []).forEach((x) => { const d = parseJ(x.date); if (d) out.push({ id: `x${c.id}:${x.id}`, title: `${x.title} — ${c.name}`, type: 'exam', date: d, time: '', cid: c.id, ro: true }); });
    (c.homework || []).forEach((h) => { const d = parseJ(h.due); if (d) out.push({ id: `h${c.id}:${h.id}`, title: `مهلت تکلیف: ${h.title}`, type: 'hw', date: d, time: '', cid: c.id, ro: true, note: c.name }); });
  });
  st.tasks.forEach((t) => { if (t.due && t.status !== 'done') out.push({ id: 'k' + t.id, title: t.title, type: 'task', date: t.due, time: '', cid: t.cid, ro: true, taskId: t.id, note: PRI[t.pri].l }); });
  return out;
}

/* ═════ تقویم شمسی ═════ */
export const MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
export const WEEK = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];
const LEAP = [1, 5, 9, 13, 17, 22, 26, 30];
export const isLeap = (y) => LEAP.includes(y % 33);
export const monthLen = (y, m) => (m <= 6 ? 31 : m <= 11 ? 30 : isLeap(y) ? 30 : 29);
const dayNum = (y, m, d) => { let n = 0; for (let k = 1; k < y; k++) n += isLeap(k) ? 366 : 365; for (let k = 1; k < m; k++) n += monthLen(y, k); return n + d; };
export const ymd = (n) => [Math.floor(n / 10000), Math.floor(n / 100) % 100, n % 100];
export const mk = (y, m, d) => y * 10000 + m * 100 + d;
/* روز هفته (۰=شنبه) نسبت به امروز */
export function weekday(n) {
  const t = todayJ(), [ty, tm, td] = ymd(t), [y, m, d] = ymd(n);
  const todayIdx = (new Date().getDay() + 1) % 7;
  return (((todayIdx + dayNum(y, m, d) - dayNum(ty, tm, td)) % 7) + 7) % 7;
}

/* ═════ آمار ═════ */
export const mean = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : null);
export const median = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
export const sd = (a) => { if (a.length < 2) return 0; const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
export const hash = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
const rnd = (seed) => { let x = Math.abs(seed) % 2147483647 || 1; return () => { x = (x * 48271) % 2147483647; return x / 2147483647; }; };
const clamp = (v) => Math.max(0, Math.min(20, Math.round(v * 10) / 10));

export const WEEKS = ['هفته ۱', 'هفته ۲', 'هفته ۳', 'هفته ۴', 'هفته ۵', 'هفته ۶', 'هفته ۷', 'هفته ۸'];
/* روند هفتگی نمونه: داده‌ی ساختگی پایدار که به میانگین واقعی می‌رسد (در نسخه‌ی واقعی از API) */
export function trendOf(key, end, n = 8, amp = 1.6) {
  const r = rnd(hash(key)); const out = [];
  const start = (end ?? 12) + (r() - 0.5) * 4;
  for (let i = 0; i < n; i++) { const p = i / (n - 1); out.push(clamp(start + (end - start) * p + (r() - 0.5) * amp * (1 - p * 0.4))); }
  out[n - 1] = clamp(end ?? 12);
  return out;
}

export function classStats(c) {
  const sc = c.students.map((s) => s.sAvg ?? sAvg(s)).filter((v) => v != null);
  const all = c.students.flatMap((s) => Object.values(s.grades)).filter((v) => v != null);
  const hw = hwStats(c);
  const dist = { g: 0, y: 0, r: 0, n: 0 };
  c.students.forEach((s) => { dist[statusOf(sAvg(s))]++; });
  return {
    c, n: c.students.length, mean: mean(sc), median: median(sc), sd: sd(sc), max: sc.length ? Math.max(...sc) : null, min: sc.length ? Math.min(...sc) : null,
    pass: sc.length ? (100 * sc.filter((v) => v >= 10).length) / sc.length : null,
    top: sc.length ? (100 * sc.filter((v) => v >= 17).length) / sc.length : null,
    att: attPct(c), hw: hw.total ? (100 * hw.done) / hw.total : null, hwDone: hw.done, hwTotal: hw.total, pend: hwPending(c), dist, all, sc,
  };
}
/* اندازه‌ی اثر (d کوهن) و تقریب p برای مقایسه‌ی میانگین دو کلاس */
export function compare2(a, b) {
  if (a.length < 2 || b.length < 2) return null;
  const ma = mean(a), mb = mean(b), va = sd(a) ** 2, vb = sd(b) ** 2;
  const se = Math.sqrt(va / a.length + vb / b.length) || 1e-9;
  const t = (ma - mb) / se;
  const sp = Math.sqrt(((a.length - 1) * va + (b.length - 1) * vb) / (a.length + b.length - 2)) || 1e-9;
  const d = (ma - mb) / sp;
  const erf = (x) => { const s = Math.sign(x); x = Math.abs(x); const t1 = 1 / (1 + 0.3275911 * x); return s * (1 - (((((1.061405429 * t1 - 1.453152027) * t1) + 1.421413741) * t1 - 0.284496736) * t1 + 0.254829592) * t1 * Math.exp(-x * x)); };
  const p = 2 * (1 - 0.5 * (1 + erf(Math.abs(t) / Math.SQRT2)));
  return { t, d, p, diff: ma - mb };
}
export const effectLabel = (d) => { const a = Math.abs(d); return a < 0.2 ? 'ناچیز' : a < 0.5 ? 'کوچک' : a < 0.8 ? 'متوسط' : 'بزرگ'; };
export { subjectOf, fa };
