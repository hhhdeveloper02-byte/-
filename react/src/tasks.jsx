/* eslint-disable no-undef */
// مدیریت کارها: ثبت وظیفه، اولویت، مهلت و پیگیری — نمای لیست و کانبان
import React, { useMemo, useState } from 'react';
import { Icon, fa, todayJ, jStr, parseJ, addDaysJ } from './core.jsx';
import { Modal, Field, Select, Notify, ActionMenu, Num } from './ui.jsx';
import { Hero, Seg, DateField, dateOk, Empty, Ring } from './kit.jsx';
import { useAutosave, DraftBar } from './draft.jsx';
import { usePlanner, Planner, PRI, STATUS } from './planner.js';

const nextSt = { todo: 'doing', doing: 'done', done: 'todo' };
const due = (t, t0) => {
  if (!t.due) return null;
  const late = t.status !== 'done' && t.due < t0, today = t.due === t0;
  return { late, today, l: late ? 'گذشته · ' + fa(jStr(t.due)) : today ? 'امروز' : t.due === addDaysJ(t0, 1) ? 'فردا' : fa(jStr(t.due)) };
};

function TaskModal({ init, close }) {
  const edit = !!init.id;
  const [f, setF] = useState({ title: init.title || '', note: init.note || '', pri: init.pri || 'mid', status: init.status || 'todo', due: init.due ? fa(jStr(init.due)) : '', cid: init.cid ? String(init.cid) : '' });
  const [err, setErr] = useState({});
  const set = (k, v) => setF((o) => ({ ...o, [k]: v }));
  const d = useAutosave('task-form', f, { enabled: !edit, isEmpty: (v) => !v.title.trim() && !v.note.trim(), onRestore: setF });
  const save = () => {
    const e = {};
    if (!f.title.trim()) e.title = 'عنوان کار را وارد کنید';
    if (!dateOk(f.due)) e.due = 'تاریخ را مثل ۱۴۰۵/۰۸/۲۶ بنویسید';
    setErr(e); if (Object.keys(e).length) return;
    const data = { title: f.title.trim(), note: f.note.trim(), pri: f.pri, status: f.status, due: parseJ(f.due), cid: f.cid ? +f.cid : null };
    if (edit) Planner.setTask(init.id, data); else Planner.addTask(data);
    Notify.push({ type: 'success', msg: edit ? 'کار ویرایش شد' : 'کار جدید ثبت شد' });
    d.clear();
    close();
  };
  const del = () => ask(`کار «${init.title}» حذف شود؟`, () => { Planner.delTask(init.id); Notify.push({ type: 'success', msg: 'کار حذف شد' }); close(); });
  return (
    <Modal title={edit ? 'ویرایش کار' : 'کار جدید'} icon="list-plus" onClose={close}
      foot={<>{edit ? <button className="btn d" onClick={del}><Icon name="trash-2" />حذف</button> : null}<button className="btn o" onClick={() => { d.clear(); close(); }}>انصراف</button><button className="btn" onClick={save}><Icon name="check" />{edit ? 'ذخیره' : 'ثبت'}</button></>}>
      <DraftBar d={d} />
      <Field label="عنوان" error={err.title}><input value={f.title} onChange={(e) => set('title', e.target.value)} placeholder="مثلاً: تصحیح برگه‌ها" /></Field>
      <Field label="اولویت">
        <div className="rx-pri">{Object.entries(PRI).map(([k, p]) => <button key={k} className={`rx-pr p-${k}${f.pri === k ? ' on' : ''}`} onClick={() => set('pri', k)}><Icon name={p.icon} />{p.l}</button>)}</div>
      </Field>
      <div className="xgrid">
        <Field label="وضعیت"><Select value={f.status} onChange={(v) => set('status', v)} options={Object.entries(STATUS).map(([v, s]) => ({ v, l: s.l }))} /></Field>
        <Field label="کلاس"><Select value={f.cid} onChange={(v) => set('cid', v)} options={[{ v: '', l: 'بدون کلاس' }, ...DB.classes.map((c) => ({ v: String(c.id), l: c.name }))]} /></Field>
      </div>
      <DateField label="مهلت" value={f.due} onChange={(v) => set('due', v)} error={err.due} />
      <Field label="توضیح"><textarea className="f-in" rows={2} value={f.note} onChange={(e) => set('note', e.target.value)} /></Field>
    </Modal>
  );
}

function Item({ t, t0, onEdit, kanban }) {
  const d = due(t, t0), done = t.status === 'done';
  const c = t.cid && cls(t.cid);
  return (
    <div className={`rx-task p-${t.pri}${done ? ' done' : ''}${d?.late ? ' late' : ''}`} draggable={kanban} onDragStart={kanban ? (e) => { e.dataTransfer.setData('text/plain', t.id); e.dataTransfer.effectAllowed = 'move'; } : undefined}>
      <button className={`rx-chk s-${t.status}`} onClick={() => { Planner.setTask(t.id, { status: nextSt[t.status] }); if (t.status === 'doing') Notify.push({ type: 'success', msg: `«${t.title}» انجام شد` }); }} aria-label={`وضعیت: ${STATUS[t.status].l}. تغییر وضعیت`} title={STATUS[t.status].l}><Icon name={STATUS[t.status].icon} /></button>
      <button className="rx-task-b" onClick={() => onEdit(t)}>
        <b>{t.title}</b>
        <span className="rx-task-m">
          <em className={`rx-prb p-${t.pri}`}><Icon name={PRI[t.pri].icon} />{PRI[t.pri].l}</em>
          {d ? <em className={`rx-due${d.late ? ' late' : d.today ? ' today' : ''}`}><Icon name={d.late ? 'triangle-alert' : 'calendar'} />{d.l}</em> : null}
          {c ? <em><Icon name="graduation-cap" />{c.name.split(' ')[0]}</em> : null}
        </span>
        {t.note ? <small>{t.note}</small> : null}
      </button>
      <ActionMenu items={[
        { label: 'ویرایش', icon: 'pencil', run: () => onEdit(t) },
        ...Object.entries(STATUS).filter(([k]) => k !== t.status).map(([k, s]) => ({ label: `انتقال به «${s.l}»`, icon: s.icon, run: () => Planner.setTask(t.id, { status: k }) })),
        { label: 'حذف', icon: 'trash-2', danger: true, run: () => ask(`کار «${t.title}» حذف شود؟`, () => { Planner.delTask(t.id); Notify.push({ type: 'success', msg: 'کار حذف شد' }); }) },
      ]} />
    </div>
  );
}

export function TasksPage() {
  const st = usePlanner();
  const t0 = todayJ();
  const [view, setView] = useState('list');
  const [fl, setFl] = useState('open');
  const [pri, setPri] = useState('all');
  const [sort, setSort] = useState('smart');
  const [q, setQ] = useState('');
  const [modal, setModal] = useState(null);
  const [quick, setQuick] = useState({ title: '', pri: 'mid', due: '' });
  const [over, setOver] = useState(null);

  const all = st.tasks;
  const done = all.filter((t) => t.status === 'done').length;
  const late = all.filter((t) => t.status !== 'done' && t.due && t.due < t0).length;
  const today = all.filter((t) => t.status !== 'done' && t.due === t0).length;
  const pct = all.length ? (100 * done) / all.length : 0;

  const list = useMemo(() => {
    let L = all.filter((t) => (fl === 'all' || (fl === 'open' ? t.status !== 'done' : fl === 'late' ? t.status !== 'done' && t.due && t.due < t0 : t.status === fl)) && (pri === 'all' || t.pri === pri) && (!q || t.title.includes(q) || (t.note || '').includes(q)));
    const W = { urgent: 0, high: 1, mid: 2, low: 3 };
    L = [...L].sort((a, b) => sort === 'due' ? (a.due ?? 9e7) - (b.due ?? 9e7) : sort === 'pri' ? W[a.pri] - W[b.pri] : (a.status === 'done') - (b.status === 'done') || W[a.pri] - W[b.pri] || (a.due ?? 9e7) - (b.due ?? 9e7));
    return L;
  }, [all, fl, pri, sort, q, t0]);

  const add = (e) => {
    e.preventDefault();
    if (!quick.title.trim()) return Notify.push({ type: 'error', msg: 'عنوان کار را وارد کنید' });
    if (!dateOk(quick.due)) return Notify.push({ type: 'error', msg: 'تاریخ نامعتبر است' });
    Planner.addTask({ title: quick.title.trim(), pri: quick.pri, due: parseJ(quick.due) });
    setQuick({ title: '', pri: quick.pri, due: '' });
    Notify.push({ type: 'success', msg: 'کار جدید ثبت شد' });
  };
  const drop = (status, e) => { e.preventDefault(); setOver(null); const id = e.dataTransfer.getData('text/plain'); if (id) Planner.setTask(id, { status }); };

  return (
    <div className="rx-stagger">
      <Hero icon="list-checks" kicker="ابزار پیشرفته" title="مدیریت کارها" sub="وظایف را ثبت کنید، اولویت بدهید و تا انجام پیگیری کنید">
        <span className="rx-hero-ring"><Ring value={pct} label="پیشرفت کارها" /></span>
      </Hero>

      <div className="kpis rx-kpis" style={{ '--i': 1 }}>
        <div className="kpi"><b><Num value={all.length - done} /></b><span>در جریان</span></div>
        <div className="kpi"><b><Num value={today} /></b><span>مهلت امروز</span></div>
        <div className="kpi rx-k-late"><b><Num value={late} /></b><span>گذشته</span></div>
      </div>

      <form className="card rx-quickadd" style={{ '--i': 2 }} onSubmit={add}>
        <div className="rx-qa-r">
          <input value={quick.title} onChange={(e) => setQuick({ ...quick, title: e.target.value })} placeholder="کار تازه… (Enter برای ثبت)" aria-label="عنوان کار" />
          <button className="btn" type="submit"><Icon name="plus" />ثبت</button>
        </div>
        <div className="rx-qa-o">
          <div className="rx-pri sm">{Object.entries(PRI).map(([k, p]) => <button type="button" key={k} className={`rx-pr p-${k}${quick.pri === k ? ' on' : ''}`} onClick={() => setQuick({ ...quick, pri: k })}>{p.l}</button>)}</div>
          <div className="rx-quick">{[['امروز', 0], ['فردا', 1], ['هفته بعد', 7]].map(([l, d]) => <button type="button" key={l} className={`chip${quick.due === fa(jStr(addDaysJ(t0, d))) ? ' on' : ''}`} onClick={() => setQuick({ ...quick, due: fa(jStr(addDaysJ(t0, d))) })}>{l}</button>)}</div>
          <button type="button" className="link" onClick={() => setModal({})}>جزئیات بیشتر…</button>
        </div>
      </form>

      <div className="rx-tk-bar" style={{ '--i': 3 }}>
        <Seg value={view} onChange={setView} items={[{ v: 'list', l: 'لیست', icon: 'list' }, { v: 'board', l: 'کانبان', icon: 'columns-3' }]} />
        <label className="rx-f-search"><Icon name="search" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجو در کارها…" />{q ? <button onClick={() => setQ('')} aria-label="پاک"><Icon name="x" /></button> : null}</label>
      </div>

      {view === 'list' ? (
        <div className="card rx-tasks" style={{ '--i': 4 }}>
          <div className="rx-tk-f">
            <div className="chips">{[['open', 'باز'], ['late', 'گذشته'], ['todo', 'انجام نشده'], ['doing', 'در حال انجام'], ['done', 'انجام شده'], ['all', 'همه']].map(([v, l]) => <button key={v} className={`chip${fl === v ? ' on' : ''}`} onClick={() => setFl(v)}>{l}</button>)}</div>
            <div className="rx-tk-s">
              <label className="rx-f-sort"><Icon name="flag" /><select value={pri} onChange={(e) => setPri(e.target.value)} aria-label="فیلتر اولویت"><option value="all">همه اولویت‌ها</option>{Object.entries(PRI).map(([k, p]) => <option key={k} value={k}>{p.l}</option>)}</select></label>
              <label className="rx-f-sort"><Icon name="arrow-up-down" /><select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="مرتب‌سازی"><option value="smart">مرتب‌سازی هوشمند</option><option value="due">مهلت</option><option value="pri">اولویت</option></select></label>
            </div>
          </div>
          {list.map((t, i) => <div key={t.id} className="rx-tk-w" style={{ '--i': Math.min(i, 12) }}><Item t={t} t0={t0} onEdit={setModal} /></div>)}
          {!list.length ? <Empty icon="party-popper">{all.length ? 'کاری با این فیلتر نیست' : 'هنوز کاری ثبت نکرده‌اید'}</Empty> : null}
          {done ? <button className="link rx-clr" onClick={() => ask('همه‌ی کارهای انجام‌شده پاک شوند؟', () => { Planner.clearDone(); Notify.push({ type: 'success', msg: 'کارهای انجام‌شده پاک شد' }); })}><Icon name="eraser" />پاک کردن انجام‌شده‌ها</button> : null}
        </div>
      ) : (
        <div className="rx-board" style={{ '--i': 4 }}>
          {Object.entries(STATUS).map(([k, s]) => {
            const col = all.filter((t) => t.status === k && (pri === 'all' || t.pri === pri) && (!q || t.title.includes(q)));
            return (
              <div key={k} className={`rx-col-b s-${k}${over === k ? ' over' : ''}`} onDragOver={(e) => { e.preventDefault(); setOver(k); }} onDragLeave={() => setOver(null)} onDrop={(e) => drop(k, e)}>
                <h4><Icon name={s.icon} />{s.l}<em>{fa(col.length)}</em></h4>
                {col.sort((a, b) => PRI[a.pri].w - PRI[b.pri].w).map((t) => <Item key={t.id} t={t} t0={t0} onEdit={setModal} kanban />)}
                {!col.length ? <p className="rx-col-e">اینجا رها کنید</p> : null}
              </div>
            );
          })}
        </div>
      )}
      {modal ? <TaskModal init={modal} close={() => setModal(null)} /> : null}
    </div>
  );
}
