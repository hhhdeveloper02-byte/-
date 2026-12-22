/* eslint-disable no-undef */
// پنجره‌های تعاملی: ثبت نمره، افزودن دانش‌آموز، ویرایش اطلاعات
import React, { useState, useMemo, useSyncExternalStore } from 'react';
import { Icon, fa, en, Data, todayJ, jStr, parseJ, examDate, notify } from './core.jsx';
import { Modal, Field, Select, ScoreBadge, Notify } from './ui.jsx';
import { useAutosave, DraftBar } from './draft.jsx';

/* ——— مدیریت باز/بسته بودن پنجره‌ها ——— */
let stack = [];
const subs = new Set();
const emit = () => subs.forEach((f) => f());
export const Modals = {
  open(kind, props) { const m = { id: Math.random(), kind, props }; stack = [...stack, m]; emit(); return m.id; },
  close(id) { stack = stack.filter((m) => m.id !== id); emit(); },
  any: () => stack.length > 0,
};
const toast = (m) => window.toast(m);

/* ——— ثبت / ویرایش نمره ——— */
function GradeModal({ close, props }) {
  const classes = DB.classes.filter((c) => c.students.length);
  const [cid, setCid] = useState(String(props.cid ?? classes[0]?.id ?? ''));
  const c = DB.classes.find((x) => x.id == cid);
  const [sid, setSid] = useState(String(props.sid ?? c?.students[0]?.id ?? ''));
  const [exam, setExam] = useState(props.exam ?? c?.exams.at(-1) ?? '');
  const [date, setDate] = useState(props.exam && c ? examDate(c, props.exam) : fa(jStr(todayJ())));
  const [score, setScore] = useState('');
  const [err, setErr] = useState({});
  const s = c?.students.find((x) => x.id == sid);
  const old = s && exam ? s.grades[exam] : null;
  // ذخیره‌ی خودکار فقط برای ثبت نمره‌ی تازه (نه ویرایش یک نمره‌ی موجود)
  const restoring = React.useRef(false);
  const isNew = props.exam == null && props.sid == null;
  const d = useAutosave('grade-form', { cid, sid, exam, date, score }, {
    enabled: isNew, isEmpty: (v) => !String(v.score).trim(),
    onRestore: (v) => { restoring.current = true; setCid(v.cid); setSid(v.sid); setExam(v.exam); setDate(v.date); setScore(v.score); setTimeout(() => { restoring.current = false; }, 120); },
  });

  // با تغییر دانش‌آموز/آزمون، نمره‌ی قبلی (در صورت وجود) پر می‌شود
  const known = c && c.exams.includes(exam) ? exam : '';
  React.useEffect(() => { if (!restoring.current) setScore(old == null ? '' : fa(old)); }, [sid, cid, known]);
  React.useEffect(() => { if (!restoring.current && c && c.exams.includes(exam)) setDate(examDate(c, exam)); }, [exam, cid]);

  const num = parseFloat(en(score).replace('/', '.').replace('٫', '.'));
  const valid = !isNaN(num) && num >= 0 && num <= 20;
  const onClass = (v) => { setCid(v); const nc = DB.classes.find((x) => x.id == v); setSid(String(nc.students[0]?.id ?? '')); setExam(nc.exams.at(-1) ?? ''); };
  const save = () => {
    const e = {};
    if (!s) e.s = 'دانش‌آموز را انتخاب کنید';
    if (!exam.trim()) e.e = 'عنوان آزمون را وارد کنید';
    if (!valid) e.v = 'نمره باید عددی بین ۰ تا ۲۰ باشد';
    if (date && !parseJ(date)) e.d = 'تاریخ را مثل ۱۴۰۵/۰۸/۱۰ بنویسید';
    setErr(e);
    if (Object.keys(e).length) return;
    Data.setGrade(c, s, exam.trim(), Math.round(num * 100) / 100, date);
    Notify.push({ type: 'success', msg: `${old == null ? 'نمره' : 'ویرایش نمره'} ${fa(num)} برای ${s.name} ثبت شد` });
    d.clear();
    props.done && props.done();
    close();
  };
  const del = () => ask(`نمره «${exam}» برای ${s.name} حذف شود؟`, () => { Data.delGrade(c, s, exam); toast('نمره حذف شد'); props.done && props.done(); close(); });
  const step = (d) => setScore(fa(Math.max(0, Math.min(20, Math.round(((valid ? num : 10) + d) * 4) / 4))));
  if (!classes.length) return <Modal title="ثبت نمره" icon="square-pen" onClose={close}><p className="mu">ابتدا یک کلاس با دانش‌آموز لازم است.</p></Modal>;
  return (
    <Modal title={old == null ? 'ثبت نمره' : 'ویرایش نمره'} icon="square-pen" onClose={close}
      foot={<>
        {old != null ? <button className="btn d" onClick={del}><Icon name="trash-2" />حذف نمره</button> : null}
        <button className="btn o" onClick={() => { d.clear(); close(); }}>انصراف</button>
        <button className="btn" onClick={save}><Icon name="check" />{old == null ? 'ثبت نمره' : 'ذخیره'}</button>
      </>}>
      <DraftBar d={d} />
      <div className="xgrid">
        <Field label="کلاس"><Select value={cid} onChange={onClass} options={classes.map((x) => ({ v: x.id, l: x.name }))} /></Field>
        <Field label="دانش‌آموز" error={err.s}><Select value={sid} onChange={setSid} options={c.students.map((x) => ({ v: x.id, l: x.name }))} /></Field>
      </div>
      <div className="xgrid">
        <Field label="عنوان آزمون" error={err.e}>
          <input list="rx-exams" value={exam} onChange={(e) => setExam(e.target.value)} placeholder="مثلاً کوئیز ۲" />
          <datalist id="rx-exams">{c.exams.map((x) => <option key={x} value={x} />)}</datalist>
        </Field>
        <Field label="تاریخ آزمون" error={err.d}><input value={date} onChange={(e) => setDate(e.target.value)} inputMode="numeric" dir="ltr" placeholder="۱۴۰۵/۰۸/۱۰" /></Field>
      </div>
      <Field label="نمره (۰ تا ۲۰)" error={err.v} hint={old != null ? `نمره‌ی فعلی: ${fa(old)}` : null}>
        <div className="rx-score">
          <button type="button" onClick={() => step(-0.25)} aria-label="کم کردن"><Icon name="minus" /></button>
          <input value={score} onChange={(e) => setScore(e.target.value)} inputMode="decimal" placeholder="—" onKeyDown={(e) => e.key === 'Enter' && save()} />
          <button type="button" onClick={() => step(0.25)} aria-label="زیاد کردن"><Icon name="plus" /></button>
          <ScoreBadge v={valid ? num : null} />
        </div>
        <div className="rx-quick">{[20, 18, 16, 14, 12, 10, 8].map((n) => <button type="button" key={n} className={`chip${valid && num === n ? ' on' : ''}`} onClick={() => setScore(fa(n))}>{fa(n)}</button>)}</div>
      </Field>
    </Modal>
  );
}

/* ——— درخواست افزودن دانش‌آموز (طبق قانون برنامه: تأیید مدیر لازم است) ——— */
function AddStudentModal({ close, props }) {
  const [cid, setCid] = useState(String(props.cid ?? DB.classes[0]?.id ?? ''));
  const [name, setName] = useState(props.name || '');
  const [nid, setNid] = useState('');
  const [err, setErr] = useState({});
  const d = useAutosave('addStudent-form', { cid, name, nid }, {
    isEmpty: (v) => !v.name.trim() && !v.nid.trim(),
    onRestore: (v) => { setCid(v.cid); setName(v.name); setNid(v.nid); },
  });
  const send = () => {
    const e = {}, n = name.trim().replace(/\s+/g, ' '), id = en(nid).trim();
    if (n.length < 3) e.n = 'نام و نام خانوادگی را وارد کنید';
    else if (DB.classes.find((x) => x.id == cid).students.some((s) => s.name === n)) e.n = 'این دانش‌آموز قبلاً در کلاس هست';
    if (id && !/^\d{10}$/.test(id)) e.i = 'کد ملی باید ۱۰ رقم باشد';
    setErr(e);
    if (Object.keys(e).length) return;
    const c = DB.classes.find((x) => x.id == cid);
    const data = { cid: c.id, name: n }; if (id) data.nid = id;
    if (Perm.ask('stu_add', data, `افزودن «${n}» به ${c.name}`, 'sa:' + c.id + ':' + n)) { d.clear(); props.done && props.done(); close(); }
  };
  if (!DB.classes.length) return <Modal title="افزودن دانش‌آموز" icon="user-plus" onClose={close}><p className="mu">ابتدا باید یک کلاس وجود داشته باشد.</p></Modal>;
  return (
    <Modal title="افزودن دانش‌آموز" icon="user-plus" onClose={close}
      foot={<><button className="btn o" onClick={() => { d.clear(); close(); }}>انصراف</button><button className="btn" onClick={send}><Icon name="send" />ارسال درخواست به مدیر</button></>}>
      <DraftBar d={d} />
      <div className="rx-note"><Icon name="shield-check" />افزودن دانش‌آموز پس از تأیید مدیر مدرسه اعمال می‌شود.</div>
      <Field label="کلاس"><Select value={cid} onChange={setCid} options={DB.classes.map((x) => ({ v: x.id, l: x.name }))} /></Field>
      <Field label="نام و نام خانوادگی" error={err.n}><input value={name} onChange={(e) => setName(e.target.value)} placeholder="مثلاً مهدی کریمی" onKeyDown={(e) => e.key === 'Enter' && send()} /></Field>
      <Field label="کد ملی (اختیاری)" error={err.i}><input value={nid} onChange={(e) => setNid(e.target.value)} inputMode="numeric" dir="ltr" maxLength={10} placeholder="۱۰ رقم" /></Field>
    </Modal>
  );
}

/* ——— درخواست ویرایش اطلاعات دانش‌آموز ——— */
function EditStudentModal({ close, props }) {
  const { c, s } = props;
  const [f, setF] = useState({ nid: s.nid, phone: s.phone, pn: s.parent.name, pp: s.parent.phone });
  const [err, setErr] = useState({});
  const d = useAutosave('editStudent-form:' + s.id, f, { onRestore: setF });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const send = () => {
    const ch = { nid: en(f.nid).trim(), phone: en(f.phone).trim(), pn: f.pn.trim(), pp: en(f.pp).trim() }, e = {};
    if (!/^\d{10}$/.test(ch.nid)) e.nid = 'کد ملی باید ۱۰ رقم باشد';
    if (!/^09\d{9}$/.test(ch.phone)) e.phone = 'شماره‌ی موبایل معتبر نیست (۰۹xxxxxxxxx)';
    if (!ch.pn) e.pn = 'نام والد را وارد کنید';
    if (!/^09\d{9}$/.test(ch.pp)) e.pp = 'شماره‌ی موبایل معتبر نیست (۰۹xxxxxxxxx)';
    setErr(e);
    if (Object.keys(e).length) return;
    if (ch.nid === s.nid && ch.phone === s.phone && ch.pn === s.parent.name && ch.pp === s.parent.phone) return Notify.push({ type: 'info', msg: 'تغییری وارد نشده است' });
    if (Perm.editStudent(c, s, ch)) { d.clear(); props.done && props.done(); close(); }
  };
  const dirty = f.nid !== s.nid || f.phone !== s.phone || f.pn !== s.parent.name || f.pp !== s.parent.phone;
  return (
    <Modal title={`ویرایش اطلاعات ${s.name}`} icon="user-pen" onClose={close}
      foot={<><button className="btn o" onClick={() => { d.clear(); close(); }}>انصراف</button><button className="btn" onClick={send} disabled={!dirty}><Icon name="send" />ارسال درخواست به مدیر</button></>}>
      <DraftBar d={d} />
      <div className="rx-note"><Icon name="shield-check" />ویرایش اطلاعات پس از تأیید مدیر مدرسه اعمال می‌شود.</div>
      <div className="xgrid">
        <Field label="کد ملی" error={err.nid}><input value={f.nid} onChange={set('nid')} inputMode="numeric" dir="ltr" maxLength={10} /></Field>
        <Field label="تلفن دانش‌آموز" error={err.phone}><input value={f.phone} onChange={set('phone')} inputMode="numeric" dir="ltr" maxLength={11} /></Field>
        <Field label="نام والد" error={err.pn}><input value={f.pn} onChange={set('pn')} /></Field>
        <Field label="تلفن والد" error={err.pp}><input value={f.pp} onChange={set('pp')} inputMode="numeric" dir="ltr" maxLength={11} /></Field>
      </div>
    </Modal>
  );
}

/* ——— تأیید داخل برنامه (حذف و …) ——— */
function ConfirmModal({ close, props }) {
  return (
    <Modal title="تأیید" icon="circle-help" onClose={close}
      foot={<><button className="btn o" onClick={close}>انصراف</button><button className={`btn ${props.danger ? 'd' : ''}`} onClick={() => { props.run(); close(); }}>{props.ok || 'تأیید'}</button></>}>
      <p style={{ margin: 0, fontWeight: 600, lineHeight: 1.9 }}>{props.msg}</p>
    </Modal>
  );
}
const ask = (msg, run, o = {}) => Modals.open('confirm', { msg, run, danger: /حذف|پاک|لغو/.test(msg), ...o });

const KINDS = { grade: GradeModal, addStudent: AddStudentModal, editStudent: EditStudentModal, confirm: ConfirmModal };
export function ModalHost() {
  const list = useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb); }, () => stack);
  return <>{list.map((m) => { const K = KINDS[m.kind]; return <K key={m.id} props={m.props} close={() => Modals.close(m.id)} />; })}</>;
}
