/* eslint-disable no-undef */
// نقطه‌ی ورود لایه‌ی React: جایگزینی صفحه‌ی خانه، افزودن «مرور اطلاعات»، جدول دفتر نمرات، اعلان‌ها، پنجره‌ها، جست‌وجو و انیمیشن‌ها.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { Icon, notify } from './core.jsx';
import { ToastHost, Notify, classify } from './ui.jsx';
import { ModalHost, Modals } from './modals.jsx';
import { GlobalSearch, SearchBus } from './search.jsx';
import { Home } from './home.jsx';
import { Records, GradeBook } from './records.jsx';
import { Live } from './live.js';
import { Bulk } from './bulk.jsx';
import { ChartsPage } from './charts.jsx';
import { ComparePage } from './compare.jsx';
import { CalendarPage } from './calendar.jsx';
import { TasksPage } from './tasks.jsx';
import { ReporterPage } from './reporter.jsx';
import { SheetPage } from './sheet.jsx';
import { FilesPage } from './files.jsx';
import { TOOLS } from './home.jsx';
import { Access, AccessPage, PreviewStrip, FEATURES } from './access.jsx';
import { Dash } from './dash.jsx';
import { ExamPlanPage } from './examplan.jsx';

/* ——— ریشه‌های React داخل صفحه (صفحه‌ها با innerHTML بازسازی می‌شوند؛ ریشه‌های رهاشده پاک می‌شوند) ——— */
const pages = new Set();
const sweep = (all) => pages.forEach((p) => { if (all || !p.host.isConnected) { pages.delete(p); setTimeout(() => p.root.unmount(), 0); } });
function mount(container, node) {
  const host = document.createElement('div'); host.className = 'rx-host';
  container.replaceChildren(host);
  const root = createRoot(host); pages.add({ root, host }); root.render(node);
}
function island(host, node) { const root = createRoot(host); pages.add({ root, host }); root.render(node); }

/* ——— اعلان‌ها: همه‌ی toast(...) های برنامه از این پس زنده و رنگی‌اند ——— */
window.toast = (m) => Notify.push({ type: classify(String(m)), msg: String(m) });

/* ——— صفحه‌ها ——— */
Views.home = (el) => mount(el, <Home />);
Views.records = (el) => mount(el, <Records />);
Views.sheet = (el) => mount(el, <SheetPage />);
Views.bulk = (el) => mount(el, <Bulk />);
Views.charts = (el) => mount(el, <ChartsPage />);
Views.compare = (el) => mount(el, <ComparePage />);
Views.calendar = (el) => mount(el, <CalendarPage />);
Views.tasks = (el) => mount(el, <TasksPage />);
Views.builder = (el) => mount(el, <ReporterPage />);
Views.files = (el) => mount(el, <FilesPage />);
Views.examplan = (el) => mount(el, <ExamPlanPage />);
Views.access = (el, focus) => mount(el, <AccessPage focus={focus} />);
const baseGrades = Views.grades;
Views.grades = (el, id) => {
  baseGrades(el, id);
  const c = cls(Grades.cid);
  const tbl = el.querySelector('.tbl');
  if (!c || !tbl) return;
  const chips = [...el.querySelectorAll('.chips')].find((x) => x.querySelector('[data-sort]'));
  if (chips) chips.remove();
  const host = document.createElement('div'); host.className = 'rx-host';
  tbl.replaceWith(host);
  island(host, <GradeBook cid={c.id} />);
  // دکمه‌ی ورود به «مرور اطلاعات» کنار ابزارهای دفتر نمرات
  const tools = el.querySelector('.tools:not(.two)');
  if (tools) { tools.insertAdjacentHTML('beforeend', '<button class="btn o" data-go="records"><i data-lucide="table-2"></i>مرور اطلاعات</button><button class="btn o" data-go="sheet"><i data-lucide="table-properties"></i>ویرایش در جدول</button>'); icons(); }
};

/* ——— ناوبری: انیمیشن انتقال صفحه، نوار پیشرفت و پاک‌سازی ریشه‌ها ——— */
const view = document.getElementById('view');
const bar = document.createElement('i'); bar.className = 'rx-route'; document.body.append(bar);
const goOrig = App.go;
App.go = function (v, p, opt) {
  SearchBus.close();
  sweep(true);
  const r = goOrig.call(this, v, p, opt);
  view.classList.remove('rx-in', 'rx-in-b'); void view.offsetWidth; view.classList.add(opt === 'back' ? 'rx-in-b' : 'rx-in');
  bar.classList.remove('run'); void bar.offsetWidth; bar.classList.add('run');
  setTimeout(() => sweep(false), 0);
  return r;
};
App.defQ = () => {}; // جست‌وجوی سراسری جای فیلتر ساده‌ی قبلی را گرفته است

/* ——— بند ۲۵: نگهبان سطح دسترسی — هر صفحه‌ی ممنوع به «سطح دسترسی من» با توضیح هدایت می‌شود ——— */
const goAllowed = App.go;
App.go = function (v, p, opt) {
  if (isTeacherNow() && FEATURES[v] && !Access.can(v)) {
    Notify.push({ type: 'error', msg: `«${FEATURES[v].l}» در سطح دسترسی فعلی شما فعال نیست` });
    return goAllowed.call(this, 'access', v, opt);
  }
  const r = goAllowed.call(this, v, p, opt);
  if (Access.preview()) setTimeout(notify, 0); // نوار پیش‌نمایش با تغییر صفحه به‌روز شود
  return r;
};

/* ——— میزبان‌های همیشگی (اعلان، پنجره، جست‌وجو) ——— */
const hostEl = document.createElement('div'); hostEl.id = 'rx-hosts'; document.body.append(hostEl);
createRoot(hostEl).render(<><ToastHost /><ModalHost /><GlobalSearch /><PreviewStrip /></>);

/* ——— رابط عمومی برای کدهای قبلی برنامه ——— */
window.MentoraUI = {
  gradeModal: (cid, done, extra) => Modals.open('grade', { cid, done, ...extra }),
  addStudent: (c, done, name) => Modals.open('addStudent', { cid: c.id, done, name }),
  editStudent: (c, s, done) => Modals.open('editStudent', { c, s, done }),
  notify: (type, msg, o) => Notify.push({ type, msg, ...o }),
  refresh: notify,
  customizeDash: () => { Dash.askEdit(); App.go('home', null, 'reset'); },
};
window.MentoraAccess = Access;

/* ——— افزودن به خدمات ——— */
if (typeof Services !== 'undefined') { // (const سراسری روی window نیست؛ شرط قبلی window.Services همیشه نادرست بود)
  Services.add('grades', 'table-2', 'مرور و فیلتر نمرات', () => App.go('records'));
  Services.add('reports', 'list-filter', 'مرور اطلاعات (فیلتر و مرتب‌سازی)', () => App.go('records'));
  Services.add('grades', 'table-properties', 'جدول قابل ویرایش (نمرات و اطلاعات)', () => App.go('sheet'));
  Services.add('grades', 'square-pen', 'ثبت سریع نمره', () => Modals.open('grade', {}));
  Services.add('students', 'user-plus', 'افزودن دانش‌آموز', () => Modals.open('addStudent', {}));
  TOOLS.forEach((t) => Services.add('tools', t.icon, t.l, () => App.go(t.v)));
  Services.add('exams', 'calendar-range', 'برنامه امتحانی', () => App.go('examplan'));
  Services.add('settings', 'shield-check', 'سطح دسترسی من', () => App.go('access'));
  Services.add('settings', 'layout-dashboard', 'شخصی‌سازی داشبورد', () => MentoraUI.customizeDash());
  // بند ۲۵: خدمت‌های وابسته به سطح دسترسی در پنل خدمات پنهان می‌شوند
  const need = Object.fromEntries(TOOLS.map((t) => [t.l, t.v]));
  Services.items.forEach((i) => { if (i.cat === 'tools' && need[i.title]) i.need = need[i.title]; if (i.cat === 'exams' && /بانک|ورود گروهی سؤالات/.test(i.title)) i.need = 'bank'; });
}

/* ——— شروع: صفحه‌ی جاری با نسخه‌ی React دوباره رسم می‌شود ——— */
if (!document.getElementById('app').hidden && isTeacherNow()) { try { App.go(App.cur || 'home', App.param, 'back'); } catch (e) { console.error(e); } }
function isTeacherNow() { const r = localStorage.getItem('mentora-role'); return !r || r === 'teacher'; }
Live.start();
