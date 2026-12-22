/* eslint-disable no-undef */
// برنامه امتحانی (بخش «خانه»): دبیر امتحانش را برای یک کلاس و روز ثبت می‌کند؛
// اگر همان کلاس همان روز امتحان دیگری (از هر دبیر) داشته باشد، ثبت نمی‌شود و روزهای خالی پیشنهاد می‌شود.
import React, { useState } from 'react';
import { Icon, fa, todayJ, jStr, parseJ, addDaysJ, subjectOf } from './core.jsx';
import { Modal, Field, Select, Notify } from './ui.jsx';
import { Hero, Seg, DateField, Empty } from './kit.jsx';
import { Planner, usePlanner, WEEK, weekday, ymd } from './planner.js';
import { ExamPlan, useExamPlan, isMine } from './examstore.js';

const cname = (id) => (cls(id) ? cls(id).name : '—');
const dayName = (n) => `${WEEK[weekday(n)]} ${jStr(n)}`;
const isOff = (n) => weekday(n) === 6; // جمعه

/* امتحان‌هایی که آن کلاس در آن روز دارد: برنامهٔ امتحانی مدرسه + تقویم همین دبیر + آزمون‌های ثبت‌شده در خود کلاس */
export function loadOf(cid, date, skip) {
  const out = [];
  ExamPlan.all().forEach((e) => { if (e.cid === cid && e.date === date && e.id !== skip) out.push({ t: e.title, by: e.by, plan: e, kind: e.kind || 'normal' }); });
  Planner.get().events.forEach((e) => { if (e.type === 'exam' && e.cid === cid && e.date === date) out.push({ t: e.title, by: DB.teacher.name, kind: 'normal' }); });
  const c = cls(cid);
  ((c && c.examList) || []).forEach((x) => { if (parseJ(x.date) === date) out.push({ t: x.title, by: DB.teacher.name, kind: 'normal' }); });
  return out;
}
/* قانون: امتحان ترم/مستمر روز را برای آن کلاس قفل می‌کند. دو امتحان عادی با هم در یک روز مشکلی ندارند. */
export const KINDS = [{ v: 'normal', l: 'امتحان عادی' }, { v: 'term', l: 'ترم / مستمر' }];
export const blockersOf = (cid, date, kind, skip) => loadOf(cid, date, skip).filter((x) => kind === 'term' || x.kind === 'term');
function freeDays(cid, from, skip, kind, n = 4) {
  const out = [], t0 = todayJ();
  for (let i = 0; i < 60 && out.length < n; i++) {
    const d = addDaysJ(Math.max(from, t0), i);
    if (!isOff(d) && !blockersOf(cid, d, kind, skip).length) out.push(d);
  }
  return out;
}

/* ═════ پنجرهٔ ثبت / ویرایش ═════ */
export function ExamModal({ init, close }) {
  const edit = !!init.id;
  usePlanner(); useExamPlan();
  const [f, setF] = useState({ cid: String(init.cid || DB.classes[0].id), title: init.title || '', date: init.date ? jStr(init.date) : '', time: init.time || '', kind: init.kind || 'normal' });
  const [err, setErr] = useState({});
  const set = (k, v) => setF((o) => ({ ...o, [k]: v }));
  const cid = +f.cid, dn = parseJ(f.date), t0 = todayJ();
  const same = dn ? loadOf(cid, dn, init.id) : [];
  const clash = dn ? blockersOf(cid, dn, f.kind, init.id) : [];
  const hasTerm = same.some((x) => x.kind === 'term');
  const dateErr = f.date && !dn ? 'تاریخ را مثل ۱۴۰۵/۰۸/۲۶ بنویسید' : dn && dn < t0 ? 'این تاریخ گذشته است' : dn && isOff(dn) ? 'جمعه تعطیل است؛ روز دیگری انتخاب کنید' : '';
  const save = () => {
    const e = {};
    if (!f.title.trim()) e.title = 'عنوان امتحان را وارد کنید';
    if (!dn) e.date = 'تاریخ را مثل ۱۴۰۵/۰۸/۲۶ بنویسید'; else if (dateErr) e.date = dateErr;
    setErr(e); if (Object.keys(e).length || clash.length) return;
    const data = { cid, title: f.title.trim(), date: dn, time: f.time.trim(), kind: f.kind };
    if (edit) ExamPlan.set(init.id, data); else ExamPlan.add(data);
    Notify.push({ type: 'success', msg: edit ? 'امتحان ویرایش شد' : 'امتحان در برنامه ثبت شد' });
    close();
  };
  const del = () => ask(`امتحان «${init.title}» حذف شود؟`, () => { ExamPlan.del(init.id); Notify.push({ type: 'success', msg: 'امتحان حذف شد' }); close(); });
  const suggest = dn && clash.length ? freeDays(cid, dn, init.id, f.kind) : [];
  return (
    <Modal title={edit ? 'ویرایش امتحان' : 'ثبت امتحان'} icon="calendar-range" onClose={close}
      foot={<>{edit ? <button className="btn d" onClick={del}><Icon name="trash-2" />حذف</button> : null}<button className="btn o" onClick={close}>انصراف</button><button className="btn" onClick={save} disabled={!!clash.length}><Icon name="check" />{edit ? 'ذخیره' : 'ثبت امتحان'}</button></>}>
      <Field label="کلاس"><Select value={f.cid} onChange={(v) => set('cid', v)} options={DB.classes.map((c) => ({ v: String(c.id), l: c.name }))} /></Field>
      <Field label="نوع امتحان" hint={f.kind === 'term' ? 'ترم/مستمر: آن روز برای این کلاس باید کاملاً خالی باشد و بعد از ثبت، دبیر دیگری نمی‌تواند در آن روز امتحانی بگذارد.' : 'عادی: دبیران دیگر هم می‌توانند در همان روز برای این کلاس امتحان عادی بگذارند.'}>
        <Seg value={f.kind} onChange={(v) => set('kind', v)} items={KINDS} />
      </Field>
      <Field label="عنوان امتحان" error={err.title}><input value={f.title} onChange={(e) => set('title', e.target.value)} placeholder={`مثلاً: ${subjectOf(cls(cid) || { name: 'درس' })} — فصل ۴`} /></Field>
      <DateField value={f.date} onChange={(v) => set('date', v)} error={err.date || dateErr} />
      <Field label="ساعت (اختیاری)"><input dir="ltr" inputMode="numeric" placeholder="۰۸:۳۰" value={f.time} onChange={(e) => set('time', e.target.value)} /></Field>
      {clash.length ? (
        <div className="ep-warn" role="alert">
          <b><Icon name="triangle-alert" />{hasTerm ? `${cname(cid)} در این روز امتحان ترم/مستمر دارد و روز بسته است` : `برای امتحان ترم/مستمر، این روز باید برای ${cname(cid)} خالی باشد`}</b>
          <ul>{clash.map((x, i) => <li key={i}>{x.t}<small> — {x.by}</small></li>)}</ul>
          <span>روزهای مناسب برای این کلاس:</span>
          <div className="ep-sug">{suggest.map((d) => <button key={d} type="button" className="chip" onClick={() => set('date', jStr(d))}>{dayName(d)}</button>)}</div>
        </div>
      ) : dn && !dateErr ? <div className="ep-okmsg"><Icon name="circle-check-big" />{same.length ? `این روز امتحان عادی دیگری هم دارد، ثبت امتحان عادی اشکال ندارد (${fa(same.length)} امتحان)` : `این روز برای ${cname(cid)} خالی است`}</div> : null}
    </Modal>
  );
}

/* ═════ ویجت «برنامه امتحانی» در صفحهٔ خانه ═════ */
export function ExamWidget() {
  const items = useExamPlan(); usePlanner();
  const [modal, setModal] = useState(null);
  const t0 = todayJ();
  const next = items.filter((e) => e.date >= t0).sort((a, b) => a.date - b.date || String(a.time).localeCompare(b.time)).slice(0, 4);
  return (
    <div className="card ep-w">
      <h3><Icon name="calendar-range" />برنامه امتحانی
        <button className="link" style={{ marginInlineStart: 'auto' }} onClick={() => App.go('examplan')}>برنامه کامل</button></h3>
      {next.map((e) => {
        const [, m, d] = ymd(e.date), clash = blockersOf(e.cid, e.date, e.kind || 'normal', e.id).length > 0;
        return (
          <button key={e.id} className="row ep-row" style={{ width: '100%' }} onClick={() => (isMine(e) ? setModal(e) : App.go('examplan'))}>
            <span className="ep-day"><small>{WEEK[weekday(e.date)]}</small><b>{fa(d)}</b></span>
            <span className="ep-tx"><b>{e.title}</b><small>{cname(e.cid)}{e.time ? ' · ' + e.time : ''}{isMine(e) ? '' : ' · ' + e.by}</small></span>
            {clash ? <span className="badge r">هم‌روز</span> : e.kind === 'term' ? <span className="badge ep-term">ترم</span> : isMine(e) ? <span className="badge">من</span> : null}
          </button>
        );
      })}
      {!next.length ? <p className="mu">امتحانی در پیش نیست</p> : null}
      <button className="btn o ep-add" onClick={() => setModal({})}><Icon name="plus" />ثبت امتحان</button>
      {modal ? <ExamModal init={modal} close={() => setModal(null)} /> : null}
    </div>
  );
}

/* ═════ صفحهٔ کامل ═════ */
export function ExamPlanPage() {
  const items = useExamPlan(); usePlanner();
  const [who, setWho] = useState('all');
  const [modal, setModal] = useState(null);
  const t0 = todayJ();
  const days = [];
  for (let i = 0; days.length < 12 && i < 20; i++) { const d = addDaysJ(t0, i); if (!isOff(d)) days.push(d); }
  const list = items.filter((e) => e.date >= t0 && (who === 'all' || isMine(e))).sort((a, b) => a.date - b.date || String(a.time).localeCompare(b.time));
  const groups = [];
  list.forEach((e) => { const g = groups[groups.length - 1]; if (g && g.d === e.date) g.xs.push(e); else groups.push({ d: e.date, xs: [e] }); });
  const cellClick = (c, d, L) => {
    if (!L.length) return setModal({ cid: c.id, date: d });
    const mine = L.find((x) => x.plan && isMine(x.plan));
    if (mine && L.length === 1) return setModal(mine.plan);
    const term = L.find((x) => x.kind === 'term');
    if (term) return term.plan && isMine(term.plan) ? setModal(term.plan) : Notify.push({ type: 'info', msg: `امتحان ترم/مستمر: ${term.t} — ثبت‌شده توسط ${term.by}؛ این روز بسته است` });
    setModal({ cid: c.id, date: d }); // فقط امتحان عادی دارد: امتحان عادی دیگر هم می‌شود ثبت کرد
  };
  return (
    <div className="ep-page">
      <Hero icon="calendar-range" kicker="خانه" title="برنامه امتحانی" sub="امتحان ترم/مستمر روز را برای کلاس قفل می‌کند؛ امتحان‌های عادی می‌توانند با هم در یک روز باشند">
        <button className="btn o" onClick={() => setModal({})}><Icon name="plus" />ثبت امتحان</button>
      </Hero>

      <div className="card ep-card">
        <h3><Icon name="table-2" />کلاس‌ها در دو هفتهٔ آینده</h3>
        <p className="mu ep-hint">روی خانهٔ خالی بزنید تا برای همان کلاس و روز امتحان ثبت شود. خانهٔ سرمه‌ای قفل‌دار = امتحان ترم/مستمر (آن روز بسته است)؛ خانهٔ کرمی = امتحان عادی (امتحان عادی دیگر هم می‌شود ثبت کرد).</p>
        <div className="ep-scroll">
          <table className="ep-tbl">
            <thead><tr><th>کلاس</th>{days.map((d) => { const [, m, dd] = ymd(d); const T = items.filter((e) => e.date === d && e.kind === 'term'); return <th key={d} className={d === t0 ? 'today' : ''}><small>{WEEK[weekday(d)]}</small><b>{fa(`${m}/${dd}`)}</b>{T.length ? <em className="ep-tag" title={T.map((e) => `${e.title} — ${cname(e.cid)}`).join('، ')}>ترم {fa(T.length)}</em> : null}</th>; })}</tr></thead>
            <tbody>
              {DB.classes.map((c) => (
                <tr key={c.id}>
                  <th scope="row">{c.name}</th>
                  {days.map((d) => {
                    const L = loadOf(c.id, d), isTerm = L.some((x) => x.kind === 'term'), bad = L.length > 1 && isTerm;
                    return (
                      <td key={d} className={d === t0 ? 'today' : ''}>
                        {L.length
                          ? <button className={`ep-busy${isTerm ? ' term' : ''}${bad ? ' clash' : ''}`} title={L.map((x) => `${x.t} — ${x.by}`).join('، ')} onClick={() => cellClick(c, d, L)}>{isTerm ? <i className="ep-lock"><Icon name="lock" /></i> : null}{L.length > 1 ? `${fa(L.length)} امتحان` : L[0].t}</button>
                          : <button className="ep-free" aria-label={`ثبت امتحان ${c.name} ${dayName(d)}`} onClick={() => cellClick(c, d, L)}><Icon name="plus" /></button>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="ep-listhead">
        <h3><Icon name="list-checks" />امتحان‌های ثبت‌شده</h3>
        <Seg value={who} onChange={setWho} items={[{ v: 'all', l: 'همه' }, { v: 'mine', l: 'امتحان‌های من' }]} />
      </div>
      <div className="ep-days">
      {groups.map((g) => (
        <div className="card ep-day-card" key={g.d}>
          <h4>{dayName(g.d)}{g.d === t0 ? <span className="badge">امروز</span> : null}</h4>
          {g.xs.map((e) => (
            <div className="row ep-it" key={e.id}>
              <span className="ep-tx"><b>{e.title}</b><small>{cname(e.cid)}{e.time ? ' · ' + e.time : ''} · {isMine(e) ? 'ثبت شما' : e.by}</small></span>
              <span className={`badge ${e.kind === 'term' ? 'ep-term' : ''}`}>{e.kind === 'term' ? 'ترم / مستمر' : 'عادی'}</span>
              {isMine(e) ? (
                <span className="ep-act">
                  <button className="ic sm" aria-label={`ویرایش ${e.title}`} onClick={() => setModal(e)}><Icon name="pencil" /></button>
                  <button className="ic sm" aria-label={`حذف ${e.title}`} onClick={() => ask(`امتحان «${e.title}» حذف شود؟`, () => { ExamPlan.del(e.id); Notify.push({ type: 'success', msg: 'امتحان حذف شد' }); })}><Icon name="trash-2" /></button>
                </span>
              ) : null}
            </div>
          ))}
        </div>
      ))}
      </div>
      {!groups.length ? <Empty icon="calendar-range">امتحانی ثبت نشده است</Empty> : null}
      {modal ? <ExamModal init={modal} close={() => setModal(null)} /> : null}
    </div>
  );
}
