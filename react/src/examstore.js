/* eslint-disable no-undef */
// برنامه امتحانی مدرسه: همهٔ دبیران امتحان‌هایشان را اینجا ثبت می‌کنند تا امتحان‌های یک کلاس در یک روز روی هم نیفتد.
// (آزمایشی: localStorage مرورگر — در نسخهٔ واقعی این فهرست مشترک بین دبیران باید روی بک‌اند باشد.)
import { useSyncExternalStore } from 'react';
import { todayJ, addDaysJ } from './core.jsx';

const KEY = 'mentora-examplan-v1';
const subs = new Set();
let ver = 0;
let state = load();

// نمونه: امتحان‌هایی که «دبیران دیگر» ثبت کرده‌اند، تا تداخل‌ها در عمل دیده شود
function seed() {
  // امتحان نمونه هیچ‌وقت جمعه نمی‌افتد (جمعه تعطیل است)
  const t = todayJ(), c = DB.classes;
  const d = (n) => { while (new Date(Date.now() + n * 864e5).getDay() === 5) n++; return addDaysJ(t, n); };
  const o = (id, i, n, title, time, by, kind = 'normal') => ({ id, cid: c[i] && c[i].id, date: d(n), title, time, by, kind, nid: 'other' });
  return {
    seq: 10,
    items: [
      o('x1', 0, 4, 'فیزیک — فصل ۲', '۰۹:۳۰', 'آقای کریمی'),
      o('x2', 1, 3, 'ادبیات — میان‌ترم', '۰۸:۰۰', 'خانم رضایی', 'term'),
      o('x3', 2, 5, 'زبان انگلیسی — کوئیز', '۱۰:۳۰', 'خانم نوری'),
      o('x4', 0, 8, 'شیمی — فصل ۱', '۰۸:۳۰', 'آقای صادقی'),
      o('x5', 1, 6, 'فیزیک — فصل ۳', '۰۹:۰۰', 'آقای کریمی'),
    ].filter((x) => x.cid),
  };
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    // داده‌های قدیمی نوع نداشتند: «ترم / میان‌ترم» در عنوان = ترم، بقیه = عادی
    if (s && Array.isArray(s.items)) return { ...s, items: s.items.map((e) => (e.kind ? e : { ...e, kind: /ترم/.test(e.title || '') ? 'term' : 'normal' })) };
  } catch (e) { /* خالی */ }
  return seed();
}
function commit(next) {
  state = next; ver++;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* حافظه پر */ }
  subs.forEach((f) => f());
}

export const useExamPlan = () => {
  useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb); }, () => ver);
  return state.items;
};
export const isMine = (e) => e.nid === (DB.teacher && DB.teacher.nid);
export const ExamPlan = {
  all: () => state.items,
  add(e) {
    const id = 'p' + (state.seq + 1);
    commit({ seq: state.seq + 1, items: [...state.items, { ...e, id, nid: DB.teacher.nid, by: DB.teacher.name }] });
    return id;
  },
  set(id, p) { commit({ ...state, items: state.items.map((e) => (e.id === id && isMine(e) ? { ...e, ...p } : e)) }); },
  del(id) { commit({ ...state, items: state.items.filter((e) => !(e.id === id && isMine(e))) }); },
};
