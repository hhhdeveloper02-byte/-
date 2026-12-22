/* eslint-disable no-undef */
// گزارش‌ساز پویا: انتخاب موجودیت، ستون‌ها، فیلتر، مرتب‌سازی و گروه‌بندی؛ پیش‌نمایش زنده، ذخیره الگو، Excel، چاپ و ارسال
import React, { useEffect, useMemo, useState } from 'react';
import { Icon, fa, useStore, studentRows, STATUS_FA, todayJ, jStr, norm, en } from './core.jsx';
import { Field, Select, Notify, Modal } from './ui.jsx';
import { Hero, Seg, Empty } from './kit.jsx';
import { classStats, mean } from './planner.js';

const TKEY = 'mentora-report-templates-v1';
const loadT = () => { try { return JSON.parse(localStorage.getItem(TKEY) || '[]'); } catch (e) { return []; } };
const num = (v, d = 1) => (v == null || isNaN(v) ? '' : +(+v).toFixed(d));

const SF = [
  { k: 'name', l: 'نام', g: 'مشخصات', get: (r) => r.s.name, text: 1 },
  { k: 'class', l: 'کلاس', g: 'مشخصات', get: (r) => r.c.name, text: 1 },
  { k: 'nid', l: 'کد ملی', g: 'مشخصات', get: (r) => r.s.nid, text: 1 },
  { k: 'parent', l: 'والد', g: 'مشخصات', get: (r) => r.s.parent?.name || '', text: 1 },
  { k: 'avg', l: 'میانگین', g: 'نمرات', get: (r) => num(r.avg), n: 1 },
  { k: 'status', l: 'وضعیت', g: 'نمرات', get: (r) => STATUS_FA[r.st], text: 1 },
  { k: 'last', l: 'آخرین نمره', g: 'نمرات', get: (r) => num(r.trend.at(-1)), n: 1 },
  { k: 'chg', l: 'تغییر نمره', g: 'نمرات', get: (r) => (r.trend.length > 1 ? num(r.trend.at(-1) - r.trend.at(-2)) : ''), n: 1 },
  { k: 'hw', l: 'تکلیف تحویلی', g: 'تکلیف و حضور', get: (r) => `${fa(r.hw)}/${fa(r.hwTotal)}`, sort: (r) => r.hw },
  { k: 'abs', l: 'غیبت', g: 'تکلیف و حضور', get: (r) => r.abs, n: 1 },
  { k: 'weak', l: 'نقاط ضعف', g: 'پرونده', get: (r) => (r.s.weak || []).join('، '), text: 1 },
  { k: 'skills', l: 'نقاط قوت', g: 'پرونده', get: (r) => (r.s.skills || []).join('، '), text: 1 },
  { k: 'style', l: 'سبک یادگیری', g: 'پرونده', get: (r) => r.s.style || '', text: 1 },
  { k: 'notes', l: 'تعداد یادداشت', g: 'پرونده', get: (r) => r.s.notes.length, n: 1 },
];
const CF = [
  { k: 'name', l: 'کلاس', g: 'مشخصات', get: (s) => s.c.name, text: 1 },
  { k: 'code', l: 'کد', g: 'مشخصات', get: (s) => s.c.code, text: 1 },
  { k: 'n', l: 'تعداد دانش‌آموز', g: 'مشخصات', get: (s) => s.n, n: 1 },
  { k: 'mean', l: 'میانگین', g: 'نمرات', get: (s) => num(s.mean), n: 1 },
  { k: 'median', l: 'میانه', g: 'نمرات', get: (s) => num(s.median), n: 1 },
  { k: 'max', l: 'بالاترین', g: 'نمرات', get: (s) => num(s.max), n: 1 },
  { k: 'min', l: 'پایین‌ترین', g: 'نمرات', get: (s) => num(s.min), n: 1 },
  { k: 'pass', l: 'قبولی ٪', g: 'نمرات', get: (s) => num(s.pass, 0), n: 1 },
  { k: 'att', l: 'حضور ٪', g: 'تکلیف و حضور', get: (s) => num(s.att, 0), n: 1 },
  { k: 'hwp', l: 'تحویل تکلیف ٪', g: 'تکلیف و حضور', get: (s) => num(s.hw, 0), n: 1 },
  { k: 'pend', l: 'تکلیف در انتظار', g: 'تکلیف و حضور', get: (s) => s.pend, n: 1 },
];
const PRESETS = [
  { id: 'card', l: 'کارنامه کلاس', icon: 'file-badge', ent: 's', fields: ['name', 'avg', 'status', 'hw', 'abs'], sort: 'avg', dir: 'desc', title: 'کارنامه کلاس' },
  { id: 'weak', l: 'نیازمند توجه', icon: 'life-buoy', ent: 's', fields: ['name', 'class', 'avg', 'weak', 'abs'], sort: 'avg', dir: 'asc', st: 'r', title: 'دانش‌آموزان نیازمند توجه' },
  { id: 'att', l: 'حضور و غیاب', icon: 'calendar-check', ent: 's', fields: ['name', 'class', 'abs', 'hw'], sort: 'abs', dir: 'desc', title: 'گزارش حضور و غیاب' },
  { id: 'cmp', l: 'خلاصه کلاس‌ها', icon: 'scale', ent: 'c', fields: ['name', 'n', 'mean', 'pass', 'att', 'hwp'], sort: 'mean', dir: 'desc', title: 'خلاصه عملکرد کلاس‌ها' },
];

export function ReporterPage() {
  useStore();
  const [ent, setEnt] = useState('s');
  const [cid, setCid] = useState('all');
  const [fields, setFields] = useState(['name', 'class', 'avg', 'status']);
  const [exams, setExams] = useState([]);
  const [st, setSt] = useState('all');
  const [q, setQ] = useState('');
  const [lo, setLo] = useState('');
  const [hi, setHi] = useState('');
  const [sort, setSort] = useState('avg');
  const [dir, setDir] = useState('desc');
  const [group, setGroup] = useState(false);
  const [foot, setFoot] = useState(true);
  const [title, setTitle] = useState('گزارش دانش‌آموزان');
  const [tpl, setTpl] = useState(loadT);
  const [saveOpen, setSaveOpen] = useState(false);
  const [open, setOpen] = useState({ cols: true, filt: true, out: false });

  useEffect(() => { try { localStorage.setItem(TKEY, JSON.stringify(tpl)); } catch (e) { /* پر */ } }, [tpl]);

  const DEFS = ent === 's' ? SF : CF;
  const groups = [...new Set(DEFS.map((d) => d.g))];
  const scopeClasses = cid === 'all' ? DB.classes : [cls(cid)].filter(Boolean);
  const examList = [...new Set(scopeClasses.flatMap((c) => c.exams))];

  /* ستون‌های نهایی (با نمره‌ی آزمون‌ها) */
  const cols = useMemo(() => {
    const L = fields.map((k) => DEFS.find((d) => d.k === k)).filter(Boolean);
    const ex = ent === 's' ? exams.filter((e) => examList.includes(e)).map((e) => ({ k: 'ex:' + e, l: e, g: 'آزمون', n: 1, get: (r) => (r.s.grades[e] == null ? '' : r.s.grades[e]) })) : [];
    return [...L, ...ex];
  }, [fields, exams, ent, cid]); // eslint-disable-line

  const raw = useMemo(() => {
    if (ent === 's') return studentRows().filter((r) => (cid === 'all' || String(r.c.id) === cid) && (st === 'all' || r.st === st) && (!q || norm(r.s.name).includes(norm(q))) && (lo === '' || (r.avg != null && r.avg >= parseFloat(en(lo)))) && (hi === '' || (r.avg != null && r.avg <= parseFloat(en(hi)))));
    return scopeClasses.map(classStats).filter((s) => (!q || norm(s.c.name).includes(norm(q))) && (lo === '' || (s.mean != null && s.mean >= parseFloat(en(lo)))) && (hi === '' || (s.mean != null && s.mean <= parseFloat(en(hi)))));
  }, [ent, cid, st, q, lo, hi, DB.classes.length]); // eslint-disable-line

  const sortCol = cols.find((c) => c.k === sort) || cols[0];
  const rows = useMemo(() => {
    if (!sortCol) return raw;
    const g = sortCol.sort || sortCol.get, d = dir === 'desc' ? -1 : 1;
    return [...raw].sort((a, b) => { const x = g(a), y = g(b); if (x === '' || x == null) return 1; if (y === '' || y == null) return -1; return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'fa')) * d; });
  }, [raw, sortCol, dir]);

  const blocks = ent === 's' && group ? DB.classes.filter((c) => rows.some((r) => r.c.id === c.id)).map((c) => ({ name: c.name, rows: rows.filter((r) => r.c.id === c.id) })) : [{ name: null, rows }];
  const avgRow = (R) => cols.map((c) => { if (!c.n) return ''; const v = R.map((r) => c.get(r)).filter((x) => typeof x === 'number'); return v.length ? fa(num(mean(v))) : ''; });
  const cell = (c, r) => { const v = c.get(r); return typeof v === 'number' ? fa(v) : v === '' || v == null ? '—' : v; };

  const toggleField = (k) => setFields((o) => (o.includes(k) ? o.filter((x) => x !== k) : [...o, k]));
  const move = (k, d) => setFields((o) => { const i = o.indexOf(k), j = i + d; if (i < 0 || j < 0 || j >= o.length) return o; const n = [...o]; [n[i], n[j]] = [n[j], n[i]]; return n; });
  const switchEnt = (e) => { setEnt(e); setFields(e === 's' ? ['name', 'class', 'avg', 'status'] : ['name', 'n', 'mean', 'pass']); setSort(e === 's' ? 'avg' : 'mean'); setDir('desc'); setSt('all'); setExams([]); setGroup(false); setTitle(e === 's' ? 'گزارش دانش‌آموزان' : 'گزارش کلاس‌ها'); };
  const applyPreset = (p) => { setEnt(p.ent); setFields(p.fields); setSort(p.sort); setDir(p.dir); setSt(p.st || 'all'); setTitle(p.title); setExams(p.ent === 's' && p.id === 'card' ? [...new Set(DB.classes.flatMap((c) => c.exams))] : []); setGroup(false); setQ(''); setLo(''); setHi(''); Notify.push({ type: 'info', msg: `الگوی «${p.l}» اعمال شد` }); };

  /* خروجی‌ها */
  const table = () => [cols.map((c) => c.l), ...blocks.flatMap((b) => [...(b.name ? [[b.name]] : []), ...b.rows.map((r) => cols.map((c) => { const v = c.get(r); return v == null ? '' : v; }))])];
  const csv = () => { download('mentora-report.csv', table().map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n')); Notify.push({ type: 'success', msg: 'گزارش Excel دریافت شد' }); };
  const print = () => {
    const w = window.open('', '_blank'); if (!w) return Notify.push({ type: 'error', msg: 'مرورگر پنجره‌ی چاپ را مسدود کرد' });
    const esc_ = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    const body = blocks.map((b) => `${b.name ? `<h3>${esc_(b.name)}</h3>` : ''}<table><thead><tr>${cols.map((c) => `<th>${esc_(c.l)}</th>`).join('')}</tr></thead><tbody>${b.rows.map((r) => `<tr>${cols.map((c) => `<td>${esc_(cell(c, r))}</td>`).join('')}</tr>`).join('')}${foot ? `<tr class="f">${avgRow(b.rows).map((x, i) => `<td>${i === 0 ? 'میانگین / جمع' : esc_(x)}</td>`).join('')}</tr>` : ''}</tbody></table>`).join('');
    w.document.write(`<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><title>${esc_(title)}</title><style>body{font:13px/1.9 Vazirmatn,Tahoma,sans-serif;margin:28px;color:#002447}h1{font-size:20px;margin:0}p{color:#003262;margin:2px 0 16px}h3{margin:18px 0 6px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #E4DFD1;padding:6px 8px;text-align:center}th{background:#F5F2EB}td:first-child,th:first-child{text-align:right}tr.f td{background:#FDFCFA;font-weight:700}</style><h1>${esc_(title)}</h1><p>${esc_(DB.teacher.name)} · ${esc_(DB.teacher.school || '')} · ${fa(jStr(todayJ()))}</p>${body}<script>onload=()=>print()</script></html>`);
    w.document.close();
  };
  const send = () => { Comm.th('mgr').push({ f: 'me', t: `${title}\n` + table().map((r) => r.join(' | ')).join('\n'), d: 'اکنون' }); Notify.push({ type: 'success', msg: 'گزارش برای مدیر ارسال شد' }); };
  const copy = async () => { try { await navigator.clipboard.writeText(table().map((r) => r.join('\t')).join('\n')); Notify.push({ type: 'success', msg: 'جدول کپی شد' }); } catch (e) { Notify.push({ type: 'error', msg: 'کپی انجام نشد' }); } };

  const total = rows.length;
  const Sec = ({ k, icon, label, children, badge }) => (
    <div className={`card rx-acc${open[k] ? ' open' : ''}`}>
      <button className="rx-acc-h" onClick={() => setOpen((o) => ({ ...o, [k]: !o[k] }))} aria-expanded={!!open[k]}><span><Icon name={icon} />{label}{badge ? <em>{badge}</em> : null}</span><Icon name="chevron-down" /></button>
      <div className="rx-acc-b"><div>{children}</div></div>
    </div>
  );

  return (
    <div className="rx-stagger">
      <Hero icon="file-sliders" kicker="ابزار پیشرفته" title="گزارش‌ساز پویا" sub="اطلاعات موردنیاز را انتخاب کنید و گزارش اختصاصی بسازید">
        <button className="btn o" onClick={() => setSaveOpen(true)}><Icon name="bookmark-plus" />ذخیره الگو</button>
      </Hero>

      <div className="rx-presets" style={{ '--i': 1 }}>
        {PRESETS.map((p) => <button key={p.id} onClick={() => applyPreset(p)}><span className="it"><Icon name={p.icon} /></span>{p.l}</button>)}
        {tpl.map((t) => <span key={t.id} className="rx-tpl"><button onClick={() => { const s = t.s; setEnt(s.ent); setCid(s.cid); setFields(s.fields); setExams(s.exams); setSt(s.st); setQ(s.q); setLo(s.lo); setHi(s.hi); setSort(s.sort); setDir(s.dir); setGroup(s.group); setFoot(s.foot); setTitle(s.title); Notify.push({ type: 'info', msg: `الگوی «${t.name}» بارگذاری شد` }); }}><Icon name="bookmark" />{t.name}</button><button className="rx-tpl-x" aria-label={`حذف الگوی ${t.name}`} onClick={() => setTpl((o) => o.filter((x) => x.id !== t.id))}><Icon name="x" /></button></span>)}
      </div>

      <Sec k="cols" icon="columns-3" label="موضوع و ستون‌ها" badge={fa(cols.length)}>
        <Seg value={ent} onChange={switchEnt} items={[{ v: 's', l: 'دانش‌آموزان', icon: 'users' }, { v: 'c', l: 'کلاس‌ها', icon: 'graduation-cap' }]} />
        <Field label="کلاس"><Select value={cid} onChange={(v) => { setCid(v); setExams([]); }} options={[{ v: 'all', l: 'همه کلاس‌ها' }, ...DB.classes.map((c) => ({ v: String(c.id), l: c.name }))]} /></Field>
        {groups.map((g) => (
          <div key={g} className="rx-fg"><span className="mu">{g}</span>
            <div className="chips">{DEFS.filter((d) => d.g === g).map((d) => <button key={d.k} className={`chip${fields.includes(d.k) ? ' on' : ''}`} onClick={() => toggleField(d.k)}>{fields.includes(d.k) ? <Icon name="check" /> : null}{d.l}</button>)}</div>
          </div>
        ))}
        {ent === 's' && examList.length ? <div className="rx-fg"><span className="mu">نمره‌ی آزمون‌ها</span><div className="chips">{examList.map((e) => <button key={e} className={`chip${exams.includes(e) ? ' on' : ''}`} onClick={() => setExams((o) => (o.includes(e) ? o.filter((x) => x !== e) : [...o, e]))}>{exams.includes(e) ? <Icon name="check" /> : null}{e}</button>)}</div></div> : null}
        {fields.length > 1 ? (
          <div className="rx-order"><span className="mu">ترتیب ستون‌ها (راست به چپ)</span>
            <div>{fields.map((k, i) => <span key={k} className="rx-ord"><button disabled={i === 0} onClick={() => move(k, -1)} aria-label="جلوتر"><Icon name="chevron-right" /></button>{DEFS.find((d) => d.k === k)?.l}<button disabled={i === fields.length - 1} onClick={() => move(k, 1)} aria-label="عقب‌تر"><Icon name="chevron-left" /></button></span>)}</div>
          </div>
        ) : null}
      </Sec>

      <Sec k="filt" icon="list-filter" label="فیلتر، مرتب‌سازی و گروه‌بندی">
        <Field label={ent === 's' ? 'جستجوی نام' : 'جستجوی کلاس'}><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="بخشی از نام…" /></Field>
        {ent === 's' ? <div className="rx-fg"><span className="mu">وضعیت</span><div className="chips">{[['all', 'همه'], ['g', 'بالا'], ['y', 'متوسط'], ['r', 'پایین'], ['n', 'بدون نمره']].map(([v, l]) => <button key={v} className={`chip${st === v ? ' on' : ''}`} onClick={() => setSt(v)}>{l}</button>)}</div></div> : null}
        <div className="xgrid">
          <Field label="میانگین از"><input inputMode="decimal" dir="ltr" value={lo} onChange={(e) => setLo(e.target.value)} placeholder="۰" /></Field>
          <Field label="میانگین تا"><input inputMode="decimal" dir="ltr" value={hi} onChange={(e) => setHi(e.target.value)} placeholder="۲۰" /></Field>
        </div>
        <div className="xgrid">
          <Field label="مرتب‌سازی بر اساس"><Select value={sortCol?.k || ''} onChange={setSort} options={cols.map((c) => ({ v: c.k, l: c.l }))} /></Field>
          <Field label="جهت"><Select value={dir} onChange={setDir} options={[{ v: 'desc', l: 'نزولی' }, { v: 'asc', l: 'صعودی' }]} /></Field>
        </div>
        <div className="rx-sw-row">
          {ent === 's' ? <label className="rx-tgl"><input type="checkbox" checked={group} onChange={(e) => setGroup(e.target.checked)} /><i />گروه‌بندی بر اساس کلاس</label> : null}
          <label className="rx-tgl"><input type="checkbox" checked={foot} onChange={(e) => setFoot(e.target.checked)} /><i />ردیف میانگین</label>
        </div>
      </Sec>

      <div className="card rx-prev" style={{ '--i': 4 }}>
        <div className="rx-prev-h">
          <input className="rx-title" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="عنوان گزارش" />
          <span className="badge">{fa(total)} ردیف</span>
        </div>
        <p className="mu rx-prev-s">{DB.teacher.name} · {fa(jStr(todayJ()))}</p>
        {!cols.length ? <Empty icon="columns-3">حداقل یک ستون انتخاب کنید</Empty> : !total ? <Empty icon="search-x">داده‌ای با این فیلترها نیست</Empty> : blocks.map((b) => (
          <div key={b.name || 'all'} className="rx-blk">
            {b.name ? <h4><Icon name="graduation-cap" />{b.name}<em>{fa(b.rows.length)}</em></h4> : null}
            <div className="tbl rx-tbl rx-rep"><table>
              <thead><tr>{cols.map((c) => <th key={c.k}><button className={`rx-th${sortCol?.k === c.k ? ' on' : ''}`} onClick={() => { if (sort === c.k) setDir(dir === 'asc' ? 'desc' : 'asc'); else { setSort(c.k); setDir(c.n ? 'desc' : 'asc'); } }}>{c.l}<Icon name={sortCol?.k === c.k ? (dir === 'asc' ? 'arrow-up' : 'arrow-down') : 'arrow-up-down'} /></button></th>)}</tr></thead>
              <tbody>
                {b.rows.map((r, i) => <tr key={(r.s || r.c).id + ':' + (r.c?.id ?? '')} style={{ '--i': Math.min(i, 14) }}>{cols.map((c) => <td key={c.k}>{cell(c, r)}</td>)}</tr>)}
                {foot ? <tr className="rx-foot">{avgRow(b.rows).map((x, i) => <td key={i}>{i === 0 ? 'میانگین' : x}</td>)}</tr> : null}
              </tbody>
            </table></div>
          </div>
        ))}
        <div className="xbtns rx-out">
          <button className="btn" onClick={csv} disabled={!cols.length || !total}><Icon name="file-spreadsheet" />Excel</button>
          <button className="btn o" onClick={print} disabled={!cols.length || !total}><Icon name="printer" />چاپ / PDF</button>
          <button className="btn o" onClick={copy} disabled={!cols.length || !total}><Icon name="copy" />کپی</button>
          <button className="btn o" onClick={send} disabled={!cols.length || !total}><Icon name="send" />ارسال به مدیر</button>
        </div>
      </div>

      {saveOpen ? <SaveModal close={() => setSaveOpen(false)} onSave={(name) => { setTpl((o) => [...o, { id: Date.now(), name, s: { ent, cid, fields, exams, st, q, lo, hi, sort, dir, group, foot, title } }]); Notify.push({ type: 'success', msg: `الگوی «${name}» ذخیره شد` }); }} defName={title} /> : null}
    </div>
  );
}

function SaveModal({ close, onSave, defName }) {
  const [n, setN] = useState(defName);
  return (
    <Modal title="ذخیره به‌عنوان الگو" icon="bookmark-plus" onClose={close} foot={<><button className="btn o" onClick={close}>انصراف</button><button className="btn" onClick={() => { if (!n.trim()) return; onSave(n.trim()); close(); }}><Icon name="check" />ذخیره</button></>}>
      <Field label="نام الگو" hint="الگو در همین مرورگر ذخیره می‌شود و در بالای صفحه برای استفاده‌ی دوباره می‌آید."><input value={n} onChange={(e) => setN(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && n.trim()) { onSave(n.trim()); close(); } }} /></Field>
    </Modal>
  );
}
