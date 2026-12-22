/* eslint-disable no-undef */
// تقویم تعاملی شمسی: امتحان‌ها، جلسات و مهلت تکالیف؛ کشیدن و رها کردن برای جابه‌جایی، افزودن و ویرایش
import React, { useMemo, useState } from 'react';
import { Icon, fa, todayJ, jStr, parseJ } from './core.jsx';
import { Modal, Field, Select, Notify } from './ui.jsx';
import { Hero, Seg, DateField, dateOk, Empty } from './kit.jsx';
import { useAutosave, DraftBar } from './draft.jsx';
import { usePlanner, Planner, allEvents, TYPES, MONTHS, WEEK, monthLen, ymd, mk, weekday } from './planner.js';

const FILTERS = [{ v: 'all', l: 'همه' }, { v: 'exam', l: 'امتحان' }, { v: 'session', l: 'جلسه' }, { v: 'hw', l: 'تکلیف' }, { v: 'task', l: 'کار' }, { v: 'meeting', l: 'نشست' }];

function EventModal({ init, close }) {
  const edit = !!init.id;
  const [f, setF] = useState({ title: init.title || '', type: init.type || 'session', date: fa(jStr(init.date)), time: init.time || '', cid: init.cid ? String(init.cid) : '', note: init.note || '' });
  const [err, setErr] = useState({});
  const set = (k, v) => setF((o) => ({ ...o, [k]: v }));
  const d = useAutosave('event-form', f, { enabled: !edit, isEmpty: (v) => !v.title.trim() && !v.note.trim(), onRestore: setF });
  const save = () => {
    const e = {};
    if (!f.title.trim()) e.title = 'عنوان را وارد کنید';
    if (!parseJ(f.date)) e.date = 'تاریخ را مثل ۱۴۰۵/۰۸/۲۶ بنویسید';
    setErr(e); if (Object.keys(e).length) return;
    const data = { title: f.title.trim(), type: f.type, date: parseJ(f.date), time: f.time.trim(), cid: f.cid ? +f.cid : null, note: f.note.trim() };
    if (edit) Planner.setEvent(init.id, data); else Planner.addEvent(data);
    Notify.push({ type: 'success', msg: edit ? 'رویداد ویرایش شد' : 'رویداد به تقویم اضافه شد' });
    d.clear();
    close();
  };
  const del = () => ask(`رویداد «${init.title}» حذف شود؟`, () => { Planner.delEvent(init.id); Notify.push({ type: 'success', msg: 'رویداد حذف شد' }); close(); });
  return (
    <Modal title={edit ? 'ویرایش رویداد' : 'رویداد جدید'} icon="calendar-plus" onClose={close}
      foot={<>{edit ? <button className="btn d" onClick={del}><Icon name="trash-2" />حذف</button> : null}<button className="btn o" onClick={() => { d.clear(); close(); }}>انصراف</button><button className="btn" onClick={save}><Icon name="check" />{edit ? 'ذخیره' : 'افزودن'}</button></>}>
      <DraftBar d={d} />
      <Field label="عنوان" error={err.title}><input value={f.title} onChange={(e) => set('title', e.target.value)} placeholder="مثلاً: آزمون فصل ۴" /></Field>
      <div className="rx-types">{['exam', 'session', 'meeting', 'other'].map((k) => <button key={k} className={`rx-ty t-${k}${f.type === k ? ' on' : ''}`} onClick={() => set('type', k)}><Icon name={TYPES[k].icon} />{TYPES[k].l}</button>)}</div>
      <DateField value={f.date} onChange={(v) => set('date', v)} error={err.date} />
      <div className="xgrid">
        <Field label="ساعت (اختیاری)"><input dir="ltr" inputMode="numeric" placeholder="۰۸:۳۰" value={f.time} onChange={(e) => set('time', e.target.value)} /></Field>
        <Field label="کلاس"><Select value={f.cid} onChange={(v) => set('cid', v)} options={[{ v: '', l: 'بدون کلاس' }, ...DB.classes.map((c) => ({ v: String(c.id), l: c.name }))]} /></Field>
      </div>
      <Field label="توضیح"><textarea className="f-in" rows={2} value={f.note} onChange={(e) => set('note', e.target.value)} /></Field>
    </Modal>
  );
}

export function CalendarPage() {
  const st = usePlanner();
  const t0 = todayJ();
  const [[y, m], setYm] = useState(() => ymd(t0).slice(0, 2));
  const [sel, setSel] = useState(t0);
  const [flt, setFlt] = useState('all');
  const [modal, setModal] = useState(null);
  const [drag, setDrag] = useState(null);
  const [over, setOver] = useState(null);

  const events = useMemo(() => allEvents(st).filter((e) => flt === 'all' || e.type === flt), [st, flt, DB.classes.length]); // eslint-disable-line
  const byDay = useMemo(() => { const o = {}; events.forEach((e) => { (o[e.date] ||= []).push(e); }); Object.values(o).forEach((a) => a.sort((p, q) => (p.time || '').localeCompare(q.time || ''))); return o; }, [events]);

  const len = monthLen(y, m), first = weekday(mk(y, m, 1));
  const cells = []; for (let i = 0; i < first; i++) cells.push(null); for (let d = 1; d <= len; d++) cells.push(mk(y, m, d)); while (cells.length % 7) cells.push(null);
  const nav = (k) => setYm(([yy, mm]) => { let nm = mm + k, ny = yy; if (nm > 12) { nm = 1; ny++; } if (nm < 1) { nm = 12; ny--; } return [ny, nm]; });
  const goToday = () => { setYm(ymd(t0).slice(0, 2)); setSel(t0); };

  const day = byDay[sel] || [];
  const upcoming = events.filter((e) => e.date >= t0).sort((a, b) => a.date - b.date).slice(0, 5);
  const monthCount = events.filter((e) => ymd(e.date)[0] === y && ymd(e.date)[1] === m).length;
  const rel = (n) => { const d = n - t0; return n === t0 ? 'امروز' : null; };

  const onDrop = (n) => {
    setOver(null);
    if (!drag || !n || drag.date === n) return setDrag(null);
    Planner.setEvent(drag.id, { date: n });
    Notify.push({ type: 'success', msg: `«${drag.title}» به ${fa(jStr(n))} منتقل شد`, action: { label: 'بازگردانی', run: () => Planner.setEvent(drag.id, { date: drag.date }) } });
    setDrag(null); setSel(n);
  };
  const click = (e) => {
    if (e.own) return setModal(e);
    if (e.taskId) return App.go('tasks');
    if (e.cid && cls(e.cid)) { Class.tab = e.type === 'hw' ? 'homework' : 'overview'; App.go('class', e.cid); }
  };

  return (
    <div className="rx-stagger">
      <Hero icon="calendar-days" kicker="ابزار پیشرفته" title="تقویم تعاملی" sub="امتحان‌ها، جلسات و تکالیف را در یک نگاه مدیریت کنید">
        <button className="btn o" onClick={() => setModal({ date: sel })}><Icon name="plus" />رویداد</button>
      </Hero>

      <div className="card rx-cal" style={{ '--i': 1 }}>
        <div className="rx-cal-h">
          <button className="ic sm" onClick={() => nav(-1)} aria-label="ماه قبل"><Icon name="chevron-right" /></button>
          <div className="rx-cal-t"><b>{MONTHS[m - 1]} {fa(y)}</b><small>{fa(monthCount)} رویداد در این ماه</small></div>
          <button className="ic sm" onClick={() => nav(1)} aria-label="ماه بعد"><Icon name="chevron-left" /></button>
          <button className="btn o sm" onClick={goToday}><Icon name="locate-fixed" />امروز</button>
        </div>
        <div className="chips rx-cal-f">{FILTERS.map((o) => <button key={o.v} className={`chip${flt === o.v ? ' on' : ''}`} onClick={() => setFlt(o.v)}>{o.l}</button>)}</div>
        <div className="rx-cal-g" role="grid" aria-label={`${MONTHS[m - 1]} ${fa(y)}`}>
          {WEEK.map((w, i) => <div key={w} className={`rx-cal-w${i === 6 ? ' off' : ''}`} role="columnheader"><span>{w.replace('شنبه', 'ش').replace('یکش', 'ی').replace('دوش', 'د').replace('سه‌ش', 'س').replace('چهارش', 'چ').replace('پنجش', 'پ').replace('جمعه', 'ج')}</span></div>)}
          {cells.map((n, i) => {
            if (!n) return <div key={i} className="rx-cal-c empty" />;
            const ev = byDay[n] || [], d = n % 100, isT = n === t0, isS = n === sel, fri = i % 7 === 6;
            return (
              <div key={n} role="gridcell" tabIndex={0} aria-selected={isS} aria-label={`${fa(d)} ${MONTHS[m - 1]}${ev.length ? `، ${fa(ev.length)} رویداد` : ''}`}
                className={`rx-cal-c${isT ? ' today' : ''}${isS ? ' sel' : ''}${fri ? ' off' : ''}${over === n ? ' over' : ''}`}
                onClick={() => setSel(n)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(n); } }}
                onDragOver={(e) => { if (drag) { e.preventDefault(); setOver(n); } }} onDragLeave={() => setOver((o) => (o === n ? null : o))} onDrop={(e) => { e.preventDefault(); onDrop(n); }}>
                <span className="rx-cal-d">{fa(d)}</span>
                <span className="rx-cal-ev">
                  {ev.slice(0, 2).map((e) => (
                    <i key={e.id} className={`rx-pill t-${e.type}`} draggable={!!e.own} onDragStart={() => setDrag(e)} onDragEnd={() => { setDrag(null); setOver(null); }} title={e.title}><span>{e.title}</span></i>
                  ))}
                  {ev.length > 2 ? <em className="rx-more-n">+{fa(ev.length - 2)}</em> : null}
                </span>
                <span className="rx-dots">{ev.slice(0, 4).map((e) => <i key={e.id} className={`t-${e.type}`} />)}</span>
              </div>
            );
          })}
        </div>
        <div className="rx-legend static">{['exam', 'session', 'hw', 'task', 'meeting'].map((k) => <span key={k}><i className={`rx-pill-k t-${k}`} /><Icon name={TYPES[k].icon} />{TYPES[k].l}</span>)}</div>
        <p className="rx-hint"><Icon name="move" />رویدادهای دستی را بکشید و روی روز دیگر رها کنید (در موبایل از ویرایش، تاریخ را عوض کنید).</p>
      </div>

      <div className="card" style={{ '--i': 2 }}>
        <div className="rx-day-h">
          <h3><Icon name="calendar-check" />{WEEK[weekday(sel)]} {fa(jStr(sel))}{rel(sel) ? <span className="badge">امروز</span> : null}</h3>
          <button className="btn o sm" onClick={() => setModal({ date: sel })}><Icon name="plus" />افزودن</button>
        </div>
        {day.length ? day.map((e) => (
          <button key={e.id} className="rx-ev row" style={{ width: '100%' }} onClick={() => click(e)}>
            <span className={`rx-ev-i t-${e.type}`}><Icon name={TYPES[e.type].icon} /></span>
            <span className="rx-ev-t"><b>{e.title}</b><small>{TYPES[e.type].l}{e.time ? ` · ${e.time}` : ''}{e.cid && cls(e.cid) && !String(e.title).includes(cls(e.cid).name) ? ` · ${cls(e.cid).name}` : ''}{e.note && e.type !== 'task' && e.type !== 'hw' ? ` · ${e.note}` : ''}</small></span>
            {e.own ? <Icon name="pencil" /> : <Icon name="chevron-left" />}
          </button>
        )) : <Empty icon="calendar-x-2">برای این روز رویدادی ثبت نشده</Empty>}
      </div>

      <div className="card" style={{ '--i': 3 }}>
        <h3><Icon name="alarm-clock" />رویدادهای پیش‌رو</h3>
        {upcoming.length ? upcoming.map((e) => (
          <button key={e.id} className="row" style={{ width: '100%' }} onClick={() => { setYm(ymd(e.date).slice(0, 2)); setSel(e.date); }}>
            <span className="rt"><span className={`rx-ev-i t-${e.type}`}><Icon name={TYPES[e.type].icon} /></span><span>{e.title}<small>{fa(jStr(e.date))}{e.date === t0 ? ' · امروز' : ` · ${fa(Math.max(0, e.date - t0 > 40 ? 0 : daysBetween(t0, e.date)))} روز دیگر`}</small></span></span><Icon name="chevron-left" />
          </button>
        )) : <p className="mu">رویداد پیش‌رویی نیست</p>}
      </div>

      {modal ? <EventModal init={modal} close={() => setModal(null)} /> : null}
    </div>
  );
}

function daysBetween(a, b) {
  let n = 0, [y, m, d] = ymd(a); const end = b;
  while (mk(y, m, d) < end && n < 400) { d++; if (d > monthLen(y, m)) { d = 1; m++; if (m > 12) { m = 1; y++; } } n++; }
  return n;
}
