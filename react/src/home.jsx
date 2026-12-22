/* eslint-disable no-undef */
// داشبورد پویا — همان ساختار و کلاس‌های صفحه‌ی خانه‌ی قبلی، با آمار زنده و فیلتر کلاس
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Icon, fa, useStore, Data, notify, statusOf, todayJ, jStr } from './core.jsx';
import { Num, ScoreBadge } from './ui.jsx';
import { Modals } from './modals.jsx';
import { usePlanner, Planner, allEvents, PRI, TYPES } from './planner.js';
import { Access } from './access.jsx';
import { ExamWidget } from './examplan.jsx';
import { WIDGETS, DashGrid, DashBar, Dash, loadLayout, saveLayout, fromPreset, isDefault, notifySaved } from './dash.jsx';

export const TOOLS = [
  { v: 'sheet', icon: 'table-properties', l: 'جدول قابل ویرایش', d: 'ویرایش مستقیم نمرات' },
  { v: 'bulk', icon: 'users-round', l: 'عملیات گروهی', d: 'چند دانش‌آموز، یک اقدام' },
  { v: 'charts', icon: 'chart-spline', l: 'نمودارهای تعاملی', d: 'روند و توزیع نمرات' },
  { v: 'compare', icon: 'scale', l: 'مقایسه کلاس‌ها', d: 'آمار چند کلاس' },
  { v: 'calendar', icon: 'calendar-days', l: 'تقویم تعاملی', d: 'امتحان، جلسه، تکلیف' },
  { v: 'tasks', icon: 'list-checks', l: 'مدیریت کارها', d: 'اولویت و پیگیری' },
  { v: 'builder', icon: 'file-sliders', l: 'گزارش‌ساز پویا', d: 'گزارش اختصاصی' },
  { v: 'files', icon: 'folder-up', l: 'مرکز فایل‌ها', d: 'بارگذاری و پیش‌نمایش' },
];

const openClass = (id, tab = 'overview') => { Class.tab = tab; App.go('class', id); };
const greet = () => { const h = new Date().getHours(); return h < 11 ? 'صبح بخیر' : h < 15 ? 'ظهر بخیر' : h < 19 ? 'عصر بخیر' : 'شب بخیر'; };
const It = ({ i, children }) => <><span className="it"><Icon name={i} /></span><span>{children}</span></>;

export function Home() {
  const ver = useStore();
  const plan = usePlanner();
  const t0 = todayJ();
  const nextTasks = plan.tasks.filter((x) => x.status !== 'done').sort((a, b) => PRI[a.pri].w - PRI[b.pri].w || (a.due ?? 9e7) - (b.due ?? 9e7)).slice(0, 3);
  const nextEv = allEvents(plan).filter((e) => e.date >= t0 && e.type !== 'task').sort((a, b) => a.date - b.date).slice(0, 2);
  const [scope, setScope] = useState('all');
  const t = DB.teacher;
  const sc = scope === 'all' || !cls(scope) ? 'all' : scope;
  const classes = sc === 'all' ? DB.classes : [cls(sc)];
  const students = classes.flatMap((c) => c.students);

  /* بند ۲۶: چیدمان شخصی (ذخیره برای هر دبیر) */
  const [layout, setLayout] = useState(loadLayout);
  const [edit, setEdit] = useState(() => Dash.takeEdit());
  const snap = useRef(null);
  const change = (l) => { setLayout(l); saveLayout(l); };
  const begin = () => { snap.current = layout; setEdit(true); };
  const done = () => { setEdit(false); notifySaved(); };
  const cancel = () => { if (snap.current) change(snap.current); setEdit(false); };
  useEffect(() => { if (edit && !snap.current) snap.current = layout; }, []); // eslint-disable-line

  const stat = useMemo(() => {
    const a = avg(students.map(sAvg));
    const dist = { g: 0, y: 0, r: 0, n: 0 };
    students.forEach((s) => { dist[statusOf(sAvg(s))]++; });
    const pend = classes.flatMap((c) => c.homework.map((h) => ({ c, h, n: Object.values(h.subs).filter((x) => !x.ok).length })).filter((x) => x.n));
    const att = classes.length ? Math.round(avg(classes.map(attPct))) : 0;
    return { a, dist, pend, att, pendN: pend.reduce((n, x) => n + x.n, 0) };
  }, [ver, sc]); // eslint-disable-line
  const sched = DB.schedule.filter((s) => sc === 'all' || s.c === +sc);
  const unread = DB.notices.filter((n) => !n.read).length;
  const D = stat.dist;
  const tools = TOOLS.filter((x) => Access.can(x.v)); // بند ۲۵: فقط ابزارهای مجاز

  const meta = Object.fromEntries(WIDGETS.map((w) => [w.id, w]));
  const items = {
    stats: { ...meta.stats, node: (
      <>
        <div className="stats">
          <div className="stat"><b><Num value={students.length} /></b><span>دانش‌آموز</span>
            <div className="mini">{classes.map((c) => <em key={c.id}>{c.name.split(' ')[0]} {fa(c.students.length)}</em>)}</div></div>
          <div className="stat dk"><b><Num value={classes.length} /></b><span>{sc === 'all' ? 'کلاس فعال' : 'کلاس انتخاب‌شده'}</span></div>
        </div>
        <div className="kpis rx-kpis">
          <div className="kpi"><b><Num value={stat.a} dec={1} /></b><span>میانگین نمرات</span></div>
          <div className="kpi"><b><Num value={stat.pendN} /></b><span>تکلیف در انتظار</span></div>
          <div className="kpi"><b><Num value={stat.att} suffix="٪" /></b><span>حضور</span></div>
        </div>
      </>) },
    actions: { ...meta.actions, node: (
      <div className="rx-actions">
        <button className="btn" onClick={() => Modals.open('grade', { cid: sc === 'all' ? undefined : +sc })}><Icon name="square-pen" />ثبت نمره</button>
        <button className="btn o" onClick={() => Modals.open('addStudent', { cid: sc === 'all' ? undefined : +sc })}><Icon name="user-plus" />افزودن دانش‌آموز</button>
        <button className="btn o" onClick={() => App.go('examplan')}><Icon name="calendar-range" />برنامه امتحانی</button>
        <button className="btn o" onClick={() => App.go('records')}><Icon name="table-2" />مرور اطلاعات</button>
        <button className="btn o" onClick={() => { const q = document.getElementById('q'); q.focus(); q.select(); }}><Icon name="search" />جستجو</button>
      </div>) },
    schedule: { ...meta.schedule, node: (
      <div className="card"><h3><Icon name="calendar-clock" />برنامه تدریس امروز</h3>
        {sched.map((s) => (
          <button key={s.t + s.c} className="row" style={{ width: '100%' }} onClick={() => openClass(s.c)}>
            <span className="rt"><It i="clock">{s.t} · {cls(s.c).name}<small>{s.topic}</small></It></span><Icon name="chevron-left" />
          </button>
        ))}
        {!sched.length ? <p className="mu">امروز کلاسی ندارید</p> : null}
      </div>) },
    exams: { ...meta.exams, node: <ExamWidget /> },
    next: { ...meta.next, node: (
      <div className="card rx-next"><h3><Icon name="list-checks" />کارها و رویدادهای پیش‌رو<button className="link" style={{ marginInlineStart: 'auto' }} onClick={() => App.go('tasks')}>همه</button></h3>
        {nextTasks.map((x) => (
          <div key={x.id} className="row rx-nx">
            <button className="rx-chk s-todo" onClick={() => { Planner.setTask(x.id, { status: 'done' }); window.toast('کار انجام شد'); }} aria-label={`انجام شد: ${x.title}`}><Icon name="circle" /></button>
            <button className="rx-nx-t" onClick={() => App.go('tasks')}><b>{x.title}</b><small><em className={`rx-prb p-${x.pri}`}>{PRI[x.pri].l}</em>{x.due ? (x.due < t0 ? ' · گذشته' : x.due === t0 ? ' · امروز' : ' · ' + fa(jStr(x.due))) : ''}</small></button>
          </div>
        ))}
        {nextEv.map((e) => (
          <button key={e.id} className="row" style={{ width: '100%' }} onClick={() => App.go('calendar')}>
            <span className="rt"><span className={`rx-ev-i t-${e.type}`}><Icon name={TYPES[e.type].icon} /></span><span>{e.title}<small>{fa(jStr(e.date))}{e.time ? ' · ' + e.time : ''}</small></span></span><Icon name="chevron-left" />
          </button>
        ))}
        {!nextTasks.length && !nextEv.length ? <p className="mu">کار یا رویدادی در پیش نیست</p> : null}
      </div>) },
    homework: { ...meta.homework, node: (
      <div className="card"><h3><Icon name="notebook-pen" />تکالیف در انتظار بررسی</h3>
        {stat.pend.map((x) => (
          <button key={x.c.id + '-' + x.h.id} className="row rx-row-in" style={{ width: '100%' }} onClick={() => openClass(x.c.id, 'homework')}>
            <span className="rt"><It i="notebook-pen">{x.h.title}<small>{x.c.name}</small></It></span><span className="badge y"><Num value={x.n} /></span>
          </button>
        ))}
        {!stat.pend.length ? <p className="mu">موردی نیست</p> : null}
      </div>) },
    questions: { ...meta.questions, node: (
      <div className="card"><h3><Icon name="circle-help" />سؤالات چالشی دانش‌آموزان</h3>
        {DB.questions.filter((q) => sc === 'all' || q.c === +sc).map((q) => (
          <div className="row" key={q.q}>
            <span className="rt"><It i="circle-help">{q.q}<small>{q.s}</small></It></span>
            <button className="ic sm" aria-label="پاسخ با دستیار" onClick={() => { Assistant.pending = q.q; App.go('assistant'); }}><Icon name="sparkles" /></button>
          </div>
        ))}
      </div>) },
    classes: { ...meta.classes, node: (
      <div className="card"><h3><Icon name="graduation-cap" />کلاس‌های من<button className="link" style={{ marginInlineStart: 'auto' }} onClick={() => App.go('classes')}>همه</button></h3>
        <div className="cls-grid">
          {DB.classes.map((c) => (
            <button key={c.id} className={`cls-card${String(sc) === String(c.id) ? ' rx-sel' : ''}`} onClick={() => openClass(c.id)}>
              <b>{c.name}</b><div className="mu">{fa(c.students.length)} دانش‌آموز</div>
            </button>
          ))}
        </div>
      </div>) },
    grades: { ...meta.grades, node: (
      <div className="card"><h3><Icon name="chart-column" />خلاصه نمرات<button className="link" style={{ marginInlineStart: 'auto' }} onClick={() => App.go('grades')}>دفتر نمرات</button></h3>
        {classes.map((c) => {
          const a = cAvg(c);
          return (
            <div className="row" style={{ display: 'block' }} key={c.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>{c.name}</span><span className={`badge ${tone(a)}`}><Num value={a} dec={1} /></span></div>
              <div className="bar"><i className="rx-bar" style={{ width: (a || 0) * 5 + '%' }} /></div>
            </div>
          );
        })}
        <div className="rx-dist-w">
          <div className="rx-dist" role="img" aria-label="توزیع عملکرد">
            {[['g', D.g], ['y', D.y], ['r', D.r], ['n', D.n]].map(([k, n]) => <i key={k} className={'d-' + k} style={{ flexGrow: n, flexBasis: 0 }} title={fa(n)} />)}
          </div>
          <div className="legend lg3"><span className="lg-g">بالا {fa(D.g)}</span><span className="lg-y">متوسط {fa(D.y)}</span><span className="lg-r">پایین {fa(D.r)}</span><span className="lg-n">بدون نمره {fa(D.n)}</span></div>
        </div>
      </div>) },
    notices: { ...meta.notices, node: (
      <div className="card">
        <h3><Icon name="bell" />آخرین اعلان‌ها{unread ? <span className="badge r" style={{ marginInlineStart: 'auto' }}>{fa(unread)} جدید</span> : null}</h3>
        {DB.notices.map((x, i) => (
          <button key={x.t + i} className={`row rx-nt${x.read ? '' : ' un'}`} style={{ width: '100%' }} onClick={() => { if (!x.read) { x.read = true; try { App.bell(); } catch (e) { /* */ } notify(); } if (x.go) x.go(); }}>
            <span className="rt"><It i={x.ic || 'bell'}>{x.t}<small>{x.d}</small></It></span>{!x.read ? <i className="rx-dot" /> : null}
          </button>
        ))}
      </div>) },
  };
  // ابزارهای پیشرفته فقط وقتی دست‌کم یک ابزار مجاز باشد وجود دارد
  if (tools.length) {
    items.tools = { ...meta.tools, node: (
      <div className="rx-tools" role="navigation" aria-label="ابزارهای پیشرفته">
        {tools.map((x) => (
          <button key={x.v} className="rx-tool" onClick={() => App.go(x.v)}>
            <span className="rx-tool-ic"><Icon name={x.icon} /></span>
            <b>{x.l}</b><small>{x.d}</small>
          </button>
        ))}
      </div>) };
  }

  return (
    <div className={`rx-stagger${edit ? ' dz-editing' : ''}`}>
      <div className="hero" style={{ '--i': 0 }}>
        <span className="hero-ic"><Icon name="presentation" /></span>
        <div><span>خوش آمدید</span><h1>{t.name}، {greet()}</h1><small>{t.school || 'دبیر'}</small></div>
        <span className="rx-live" title="آمار به‌صورت زنده به‌روز می‌شود"><i />زنده</span>
        {!edit ? <button className="dz-cust" onClick={begin} title="چیدمان کارت‌ها و بخش‌های داشبورد را تنظیم کنید"><Icon name="layout-dashboard" />شخصی‌سازی{!isDefault(layout) ? <i className="dz-dot" aria-label="چیدمان شخصی فعال است" /> : null}</button> : null}
      </div>

      {edit ? <DashBar layout={layout} onChange={change} onDone={done} onCancel={cancel} /> : null}

      <div className="chips rx-scope" style={{ '--i': 1 }} role="tablist" aria-label="محدوده‌ی آمار">
        <button className={`chip${sc === 'all' ? ' on' : ''}`} onClick={() => setScope('all')}><Icon name="layout-grid" />همه کلاس‌ها</button>
        {DB.classes.map((c) => <button key={c.id} className={`chip${String(sc) === String(c.id) ? ' on' : ''}`} onClick={() => setScope(String(c.id))}>{c.name}</button>)}
      </div>

      <DashGrid layout={layout} items={items} edit={edit} onChange={change} />
    </div>
  );
}
