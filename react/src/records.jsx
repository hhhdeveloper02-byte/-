/* eslint-disable no-undef */
// «مرور اطلاعات»: جدول‌های نمرات / تکالیف / دانش‌آموزان با فیلتر پیشرفته و مرتب‌سازی
// + جدول دفتر نمرات کلاس (مرتب‌سازی ستونی و ویرایش با کلیک روی نمره)
import React, { useMemo, useState } from 'react';
import { Icon, fa, useStore, gradeRows, hwRows, studentRows, subjectOf, parseJ, STATUS_FA, HW_FA, jStr } from './core.jsx';
import { DataTable, FilterBar, emptyFilter, ScoreBadge, ActionMenu, Num, sortRows } from './ui.jsx';
import { Modals } from './modals.jsx';
import { Pager, usePager } from './pager.jsx';
import { norm } from './core.jsx';

const badgeG = (st) => <span className={`badge gr ${st === 'n' ? 'none' : st}`}>{STATUS_FA[st]}</span>;
const spark = (v) => {
  if (v.length < 2) return <span className="mu">—</span>;
  const w = 56, h = 20, pts = v.map((x, i) => `${(i / (v.length - 1)) * (w - 4) + 2},${h - 2 - (x / 20) * (h - 4)}`).join(' ');
  const up = v[v.length - 1] >= v[0];
  return <svg className={`rx-spark ${up ? 'up' : 'dn'}`} width={w} height={h} viewBox={`0 0 ${w} ${h}`}><polyline points={pts} fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
};
const classOpts = () => [{ v: 'all', l: 'همه کلاس‌ها' }, ...DB.classes.map((c) => ({ v: String(c.id), l: c.name }))];
const subjOpts = () => [{ v: 'all', l: 'همه درس‌ها' }, ...[...new Set(DB.classes.map(subjectOf))].map((x) => ({ v: x, l: x }))];
const inRange = (dn, f, to) => { const a = parseJ(f.from), b = parseJ(f.to); return (a == null || (dn != null && dn >= a)) && (b == null || (dn != null && dn <= b)); };
const profile = (s) => App.go('student', s.id);

function Table({ title, icon, def, cols, rows, sortOptions, init, csv, empty }) {
  const [f, setF] = useState(emptyFilter(def));
  const [sort, setSort] = useState(init);
  const total = rows.length;
  const shown = rows.filter((r) => r.__ok(f));
  const sorted = useMemo(() => sortRows(shown, cols, sort), [shown, cols, sort]);
  const pager = usePager(shown.length, JSON.stringify(f) + sort.key + sort.dir);
  return (
    <>
      <FilterBar def={def} value={f} onChange={setF} total={total} shown={shown.length} sortOptions={sortOptions} sort={sort} onSort={setSort}
        extra={csv ? <> · <button className="link rx-csv" onClick={() => csv(sorted)}><Icon name="download" />خروجی Excel</button></> : null} />
      <DataTable cols={cols} rows={shown} sort={sort} onSort={setSort} empty={empty} pager={pager} />
      <Pager pager={pager} />
    </>
  );
}

const common = (f, r, text) => (f.q ? norm(text).includes(norm(f.q)) : true)
  && (f.cls === 'all' || String(r.c.id) === f.cls) && (f.subj === 'all' || r.subject === f.subj);

function GradesTab() {
  const rows = gradeRows();
  const def = [
    { type: 'search', key: 'q', ph: 'نام دانش‌آموز یا عنوان آزمون…' },
    { type: 'select', key: 'cls', label: 'کلاس', options: classOpts() },
    { type: 'select', key: 'subj', label: 'درس', options: subjOpts() },
    { type: 'date', key: 'date', label: 'تاریخ' },
    { type: 'chips', key: 'st', label: 'وضعیت', options: [{ v: 'all', l: 'همه' }, { v: 'g', l: 'بالا' }, { v: 'y', l: 'متوسط' }, { v: 'r', l: 'پایین' }] },
  ];
  rows.forEach((r) => { r.__ok = (f) => common(f, r, `${r.s.name} ${r.exam}`) && (f.st === 'all' || r.st === f.st) && inRange(r.dn, { from: f.dateFrom, to: f.dateTo }); });
  const cols = [
    { key: 'name', label: 'دانش‌آموز', sort: (r) => r.s.name, render: (r) => <button className="rx-lnk" onClick={() => profile(r.s)}>{r.s.name}</button> },
    { key: 'cls', label: 'کلاس', sort: (r) => r.c.name, render: (r) => r.c.name },
    { key: 'exam', label: 'آزمون', sort: (r) => r.exam, render: (r) => r.exam },
    { key: 'date', label: 'تاریخ', sort: (r) => r.dn, first: 'desc', render: (r) => r.date },
    { key: 'score', label: 'نمره', sort: (r) => r.v, first: 'desc', render: (r) => <ScoreBadge v={r.v} /> },
    { key: 'perf', label: 'عملکرد نسبی', sort: (r) => r.diff, first: 'desc', render: (r) => <span className={`rx-diff ${r.diff > 0.05 ? 'up' : r.diff < -0.05 ? 'dn' : ''}`}><Icon name={r.diff > 0.05 ? 'trending-up' : r.diff < -0.05 ? 'trending-down' : 'minus'} />{fa(Math.abs(r.diff).toFixed(1))}</span> },
    { key: 'st', label: 'وضعیت', render: (r) => badgeG(r.st) },
    { key: 'act', label: '', render: (r) => <ActionMenu items={[
      { label: 'ویرایش نمره', icon: 'pencil', run: () => Modals.open('grade', { cid: r.c.id, sid: r.s.id, exam: r.exam }) },
      { label: 'پرونده دانش‌آموز', icon: 'user-round', run: () => profile(r.s) },
      { label: 'دفتر نمرات کلاس', icon: 'chart-column', run: () => { Grades.cid = r.c.id; App.go('grades', r.c.id); } },
    ]} /> },
  ];
  const csv = (L) => download('mentora-grades.csv', [['دانش‌آموز', 'کلاس', 'درس', 'آزمون', 'تاریخ', 'نمره'], ...L.map((r) => [r.s.name, r.c.name, r.subject, r.exam, r.date, r.v])].map((r) => r.join(',')).join('\n'));
  return <Table def={def} cols={cols} rows={rows} init={{ key: 'date', dir: 'desc' }} csv={csv}
    sortOptions={[{ v: 'score', l: 'نمره', first: 'desc' }, { v: 'name', l: 'نام' }, { v: 'date', l: 'تاریخ', first: 'desc' }, { v: 'perf', l: 'عملکرد', first: 'desc' }]} empty="نمره‌ای با این فیلترها پیدا نشد" />;
}

function HomeworkTab() {
  const rows = hwRows();
  const def = [
    { type: 'search', key: 'q', ph: 'نام دانش‌آموز یا عنوان تکلیف…' },
    { type: 'select', key: 'cls', label: 'کلاس', options: classOpts() },
    { type: 'select', key: 'subj', label: 'درس', options: subjOpts() },
    { type: 'date', key: 'date', label: 'مهلت تحویل' },
    { type: 'chips', key: 'st', label: 'وضعیت', options: [{ v: 'all', l: 'همه' }, { v: 'done', l: 'تأیید شده' }, { v: 'wait', l: 'در انتظار بررسی' }, { v: 'miss', l: 'تحویل نشده' }] },
  ];
  rows.forEach((r) => { r.__ok = (f) => common(f, r, `${r.s.name} ${r.h.title}`) && (f.st === 'all' || r.st === f.st) && inRange(r.dn, { from: f.dateFrom, to: f.dateTo }); });
  const tn = { done: 'g', wait: 'y', miss: 'r' };
  const cols = [
    { key: 'name', label: 'دانش‌آموز', sort: (r) => r.s.name, render: (r) => <button className="rx-lnk" onClick={() => profile(r.s)}>{r.s.name}</button> },
    { key: 'cls', label: 'کلاس', sort: (r) => r.c.name, render: (r) => r.c.name },
    { key: 'hw', label: 'تکلیف', sort: (r) => r.h.title, render: (r) => r.h.title },
    { key: 'due', label: 'مهلت', sort: (r) => r.dn, render: (r) => r.due },
    { key: 'st', label: 'وضعیت', sort: (r) => ({ miss: 0, wait: 1, done: 2 }[r.st]), render: (r) => <span className={`badge ${tn[r.st]}`}>{HW_FA[r.st]}</span> },
    { key: 'score', label: 'نمره', sort: (r) => r.v, first: 'desc', render: (r) => <ScoreBadge v={r.v} /> },
    { key: 'act', label: '', render: (r) => <ActionMenu items={[
      { label: 'بررسی تکلیف', icon: 'notebook-pen', run: () => { Class.tab = 'homework'; App.go('class', r.c.id); } },
      { label: 'ثبت نمره', icon: 'square-pen', run: () => Modals.open('grade', { cid: r.c.id, sid: r.s.id, exam: 'تکلیف: ' + r.h.title }) },
      { label: 'پرونده دانش‌آموز', icon: 'user-round', run: () => profile(r.s) },
    ]} /> },
  ];
  return <Table def={def} cols={cols} rows={rows} init={{ key: 'st', dir: 'asc' }}
    sortOptions={[{ v: 'st', l: 'وضعیت' }, { v: 'name', l: 'نام' }, { v: 'due', l: 'مهلت' }, { v: 'score', l: 'نمره', first: 'desc' }]} empty="تکلیفی با این فیلترها پیدا نشد" />;
}

function StudentsTab() {
  const rows = studentRows();
  const def = [
    { type: 'search', key: 'q', ph: 'نام دانش‌آموز…' },
    { type: 'select', key: 'cls', label: 'کلاس', options: classOpts() },
    { type: 'select', key: 'subj', label: 'درس', options: subjOpts() },
    { type: 'chips', key: 'st', label: 'عملکرد', options: [{ v: 'all', l: 'همه' }, { v: 'g', l: 'بالا' }, { v: 'y', l: 'متوسط' }, { v: 'r', l: 'پایین' }, { v: 'n', l: 'بدون نمره' }] },
  ];
  rows.forEach((r) => { r.__ok = (f) => common(f, r, r.s.name) && (f.st === 'all' || r.st === f.st); });
  const cols = [
    { key: 'name', label: 'دانش‌آموز', sort: (r) => r.s.name, render: (r) => <button className="rx-lnk" onClick={() => profile(r.s)}>{r.s.name}</button> },
    { key: 'cls', label: 'کلاس', sort: (r) => r.c.name, render: (r) => r.c.name },
    { key: 'avg', label: 'میانگین', sort: (r) => r.avg, first: 'desc', render: (r) => <ScoreBadge v={r.avg == null ? null : +r.avg.toFixed(1)} /> },
    { key: 'trend', label: 'روند', render: (r) => spark(r.trend) },
    { key: 'hw', label: 'تکالیف', sort: (r) => (r.hwTotal ? r.hw / r.hwTotal : null), first: 'desc', render: (r) => `${fa(r.hw)}/${fa(r.hwTotal)}` },
    { key: 'abs', label: 'غیبت', sort: (r) => r.abs, render: (r) => fa(r.abs) },
    { key: 'st', label: 'عملکرد', sort: (r) => r.avg, first: 'desc', render: (r) => badgeG(r.st) },
    { key: 'act', label: '', render: (r) => <ActionMenu items={[
      { label: 'پرونده دانش‌آموز', icon: 'user-round', run: () => profile(r.s) },
      { label: 'ثبت نمره', icon: 'square-pen', run: () => Modals.open('grade', { cid: r.c.id, sid: r.s.id }) },
      { label: 'درخواست ویرایش اطلاعات', icon: 'user-pen', run: () => Modals.open('editStudent', { c: r.c, s: r.s }) },
    ]} /> },
  ];
  return <Table def={def} cols={cols} rows={rows} init={{ key: 'avg', dir: 'desc' }}
    sortOptions={[{ v: 'avg', l: 'نمره (میانگین)', first: 'desc' }, { v: 'name', l: 'نام' }, { v: 'hw', l: 'تکالیف', first: 'desc' }, { v: 'abs', l: 'غیبت' }]} empty="دانش‌آموزی با این فیلترها پیدا نشد" />;
}

const TABS = [['grades', 'نمرات', 'chart-column', GradesTab], ['hw', 'تکالیف', 'notebook-pen', HomeworkTab], ['stu', 'دانش‌آموزان', 'users', StudentsTab]];
let lastTab = 'grades';
export function Records() {
  useStore();
  const [tab, setTab] = useState(lastTab);
  const T = TABS.find((t) => t[0] === tab)[3];
  return (
    <div className="rx-enter">
      <div className="chead"><h1><Icon name="table-2" />مرور اطلاعات</h1></div>
      <p className="mu" style={{ margin: '2px 0 0' }}>همه‌ی کلاس‌ها در یک نگاه — فیلتر بر اساس کلاس، درس، تاریخ و وضعیت؛ مرتب‌سازی با کلیک روی عنوان ستون.</p>
      <div className="seg" role="tablist">
        {TABS.map((t) => <button key={t[0]} role="tab" aria-selected={tab === t[0]} className={tab === t[0] ? 'on' : ''} onClick={() => { lastTab = t[0]; setTab(t[0]); }}><Icon name={t[2]} />{t[1]}</button>)}
      </div>
      <T key={tab} />
    </div>
  );
}

/* ——— جدول دفتر نمرات یک کلاس ——— */
export function GradeBook({ cid }) {
  useStore();
  const c = cls(cid);
  return c ? <GradeBookInner c={c} /> : null;
}
function GradeBookInner({ c }) {
  useStore();
  const [q, setQ] = useState('');
  const [st, setSt] = useState('all');
  const [sort, setSort] = useState({ key: 'name', dir: 'asc' });
  const rank = {}; Grades.ranked(c).forEach((s, i) => { rank[s.id] = i + 1; });
  const W = Weights.on(c);
  const rows = c.students.map((s) => ({ id: s.id, s, a: sAvg(s), f: W ? Weights.final(c, s) : null }));
  const shown = rows.filter((r) => (!q || norm(r.s.name).includes(norm(q))) && (st === 'all' || (r.a == null ? 'n' : r.a >= 17 ? 'g' : r.a >= 12 ? 'y' : 'r') === st));
  const pager = usePager(shown.length, c.id + q + st + sort.key + sort.dir);
  const cell = (r, x) => <ScoreBadge v={r.s.grades[x]} title={r.s.grades[x] == null ? 'ثبت نمره' : 'ویرایش نمره'} onClick={() => Modals.open('grade', { cid: c.id, sid: r.s.id, exam: x })} />;
  const cols = [
    { key: 'rank', label: 'رتبه', sort: (r) => rank[r.s.id], render: (r) => fa(rank[r.s.id]) },
    { key: 'name', label: 'دانش‌آموز', sort: (r) => r.s.name, render: (r) => <button className="rx-lnk" onClick={() => App.go('student', r.s.id)}>{r.s.name}</button> },
    ...c.exams.map((x) => ({ key: 'e:' + x, label: x, sort: (r) => r.s.grades[x], first: 'desc', render: (r) => cell(r, x) })),
    { key: 'avg', label: 'میانگین', sort: (r) => r.a, first: 'desc', render: (r) => <ScoreBadge v={r.a == null ? null : +r.a.toFixed(1)} /> },
    ...(W ? [{ key: 'fin', label: 'نهایی', sort: (r) => r.f, first: 'desc', render: (r) => <ScoreBadge v={r.f == null ? null : +r.f.toFixed(1)} /> }] : []),
  ];
  const foot = (
    <tr className="rx-foot"><td /><td><b>میانگین کلاس</b></td>
      {c.exams.map((x) => <td key={x}><b><Num value={avg(c.students.map((s) => s.grades[x]))} dec={1} /></b></td>)}
      <td><b><Num value={cAvg(c)} dec={1} /></b></td>{W ? <td><b>{fmt(avg(c.students.map((s) => Weights.final(c, s))))}</b></td> : null}</tr>
  );
  return (
    <div className="rx-gb">
      <div className="rx-gb-bar">
        <label className="rx-f-search"><Icon name="search" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجوی دانش‌آموز در این کلاس…" />{q ? <button onClick={() => setQ('')} aria-label="پاک کردن"><Icon name="x" /></button> : null}</label>
        <div className="chips">{[['all', 'همه'], ['g', 'بالا'], ['y', 'متوسط'], ['r', 'پایین'], ['n', 'بدون نمره']].map(([v, l]) => <button key={v} className={`chip${st === v ? ' on' : ''}`} onClick={() => setSt(v)}>{l}</button>)}</div>
      </div>
      <p className="rx-hint"><Icon name="mouse-pointer-click" />برای ثبت یا ویرایش، روی نمره بزنید · برای مرتب‌سازی، روی عنوان ستون بزنید.</p>
      <DataTable cols={cols} rows={shown} sort={sort} onSort={setSort} empty="دانش‌آموزی پیدا نشد" foot={shown.length ? foot : null} pager={pager} />
      <Pager pager={pager} label="دانش‌آموز" />
    </div>
  );
}
