/* eslint-disable no-undef */
// مرکز فایل‌ها — (۱۹) بارگذاری با Drag & Drop، (۲۰) پیش‌نمایش داخل پنل، (۲۱) به‌روزرسانی لحظه‌ای بدون رفرش
// فایل‌ها در IndexedDB مرورگر ذخیره می‌شوند (نسخه‌ی واقعی ← بک‌اند)؛ همگام‌سازی بین تب‌ها با BroadcastChannel.
import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { Icon, fa, en, norm } from './core.jsx';
import { Modal, Field, Select, ActionMenu, Num, Notify } from './ui.jsx';
import { Hero, Seg, Empty } from './kit.jsx';
import { ago } from './draft.jsx';

/* ═════════ ثابت‌ها ═════════ */
export const KINDS = [
  { v: 'note', l: 'جزوه', icon: 'notebook-text' },
  { v: 'image', l: 'تصویر', icon: 'image' },
  { v: 'exam', l: 'فایل امتحانی', icon: 'file-check-2' },
  { v: 'other', l: 'سایر', icon: 'paperclip' },
];
const KIND = Object.fromEntries(KINDS.map((k) => [k.v, k]));
const MAX = 25 * 1024 * 1024;
const OK_EXT = /\.(pdf|jpe?g|png|webp|gif|svg|bmp|docx?|xlsx?|pptx?|txt|csv|json|md|zip|mp3|wav|m4a|mp4|webm)$/i;
const ACCEPT = '.pdf,.jpg,.jpeg,.png,.webp,.gif,.svg,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.json,.md,.zip,.mp3,.wav,.m4a,.mp4,.webm,image/*';

export const sizeFa = (b) => (b < 1024 ? fa(b) + ' بایت' : b < 1048576 ? fa((b / 1024).toFixed(0)) + ' کیلوبایت' : fa((b / 1048576).toFixed(1)) + ' مگابایت');
const ext = (n) => ((String(n).match(/\.([^.]+)$/) || [])[1] || '').toLowerCase();
export const typeOf = (r) => {
  const m = r.mime || '', e = ext(r.name);
  if (m.startsWith('image/') || /^(jpe?g|png|webp|gif|svg|bmp)$/.test(e)) return 'image';
  if (m === 'application/pdf' || e === 'pdf') return 'pdf';
  if (m.startsWith('video/') || /^(mp4|webm)$/.test(e)) return 'video';
  if (m.startsWith('audio/') || /^(mp3|wav|m4a)$/.test(e)) return 'audio';
  if (e === 'docx') return 'docx';
  if (e === 'xlsx') return 'xlsx';
  if (e === 'pptx') return 'pptx';
  if (e === 'csv') return 'csv';
  if (/^(txt|md|json)$/.test(e) || m.startsWith('text/')) return 'text';
  return 'other';
};
const TYPE_ICON = { image: 'file-image', pdf: 'file-text', video: 'file-video', audio: 'file-audio', docx: 'file-type', xlsx: 'file-spreadsheet', pptx: 'presentation', csv: 'file-spreadsheet', text: 'file-text', other: 'file-archive' };
const TYPE_FA = { image: 'تصویر', pdf: 'PDF', video: 'ویدیو', audio: 'صوت', docx: 'Word', xlsx: 'Excel', pptx: 'PowerPoint', csv: 'CSV', text: 'متن', other: 'فایل' };
const guessKind = (f) => (/امتحان|آزمون|سوال|سؤال|exam|quiz|test/i.test(f.name) ? 'exam' : (f.type || '').startsWith('image/') ? 'image' : /\.(zip|mp3|wav|m4a|mp4|webm)$/i.test(f.name) ? 'other' : 'note');
const uid = () => 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const owner = () => { try { return DB.teacher.nid || DB.teacher.name; } catch (e) { return 'teacher'; } };
const className = (cid) => { const c = cid ? cls(+cid) || cls(cid) : null; return c ? c.name : 'همه کلاس‌ها'; };

/* ═════════ ذخیره‌گاه: IndexedDB + حافظه + همگام‌سازی زنده ═════════ */
const IDB = {
  p: null,
  open() {
    return this.p || (this.p = new Promise((ok, no) => {
      if (!window.indexedDB) return no(new Error('no-idb'));
      const r = indexedDB.open('mentora-files', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('files', { keyPath: 'id' });
      r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
    }));
  },
  async tx(mode, fn) {
    const db = await this.open();
    return new Promise((ok, no) => {
      const t = db.transaction('files', mode), r = fn(t.objectStore('files'));
      t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error); t.onabort = () => no(t.error);
    });
  },
};
let chan = null;
try { chan = 'BroadcastChannel' in window ? new BroadcastChannel('mentora-files') : null; } catch (e) { chan = null; }

const subs = new Set();
const st = { list: [], feed: [], fresh: new Map(), ready: false, persist: true, ver: 0, snap: 0 };
const emit = () => { st.snap++; subs.forEach((f) => f()); };
const useSnap = () => useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb); }, () => st.snap);
const feed = (ic, text) => { st.feed = [{ id: uid(), ic, text, at: Date.now() }, ...st.feed].slice(0, 8); };
const markFresh = (id) => { st.fresh.set(id, Date.now()); setTimeout(() => { st.fresh.delete(id); emit(); }, 7000); };
const mine = (r) => r.sim || r.owner === owner();

export const Files = {
  async load(fromRemote) {
    let rows = [];
    try { rows = (await IDB.tx('readonly', (s) => s.getAll())).filter((d) => d.owner === owner()); st.persist = true; } catch (e) { st.persist = false; rows = st.list.filter((x) => !x.sim); }
    const sims = st.list.filter((x) => x.sim);
    const before = new Set(st.list.map((x) => x.id));
    if (fromRemote) {
      rows.filter((r) => !before.has(r.id)).forEach((r) => { markFresh(r.id); feed('radio', `«${r.title}» در تب دیگر بارگذاری شد`); });
      const now = new Set(rows.map((r) => r.id));
      st.list.filter((x) => !x.sim && !now.has(x.id)).forEach((x) => feed('trash-2', `«${x.title}» در تب دیگر حذف شد`));
    }
    st.list = [...rows, ...sims]; st.ready = true; emit();
  },
  async add(rec, { sim = false, silent = false } = {}) {
    if (sim) rec.sim = true;
    else { try { await IDB.tx('readwrite', (s) => s.put(rec)); } catch (e) { st.persist = false; } }
    st.list = [rec, ...st.list.filter((x) => x.id !== rec.id)];
    markFresh(rec.id);
    if (!silent) feed(sim ? 'inbox' : 'cloud-upload', sim ? `${rec.by} فایل «${rec.title}» را فرستاد` : `«${rec.title}» بارگذاری شد`);
    emit(); if (!sim && chan) chan.postMessage({ t: 'sync' });
  },
  async patch(id, p) {
    const r = st.list.find((x) => x.id === id); if (!r) return;
    Object.assign(r, p);
    if (!r.sim) { try { await IDB.tx('readwrite', (s) => s.put(r)); } catch (e) { st.persist = false; } }
    feed('pencil-line', `«${r.title}» ویرایش شد`); emit(); if (chan) chan.postMessage({ t: 'sync' });
  },
  async remove(id) {
    const r = st.list.find((x) => x.id === id); if (!r) return null;
    if (!r.sim) { try { await IDB.tx('readwrite', (s) => s.delete(id)); } catch (e) { /* ignore */ } }
    st.list = st.list.filter((x) => x.id !== id); URLS.drop(id);
    feed('trash-2', `«${r.title}» حذف شد`); emit(); if (chan) chan.postMessage({ t: 'sync' });
    return r;
  },
};
if (chan) chan.onmessage = (e) => { if (e.data && e.data.t === 'sync') Files.load(true); };

/* آدرس موقت فایل (thumbnail و پیش‌نمایش) */
const URLS = {
  m: new Map(),
  get(r) { let u = this.m.get(r.id); if (!u) { u = URL.createObjectURL(r.blob); this.m.set(r.id, u); } return u; },
  drop(id) { const u = this.m.get(id); if (u) { URL.revokeObjectURL(u); this.m.delete(id); } },
};
const download = (r) => { const a = document.createElement('a'); a.href = URLS.get(r); a.download = r.name; document.body.append(a); a.click(); a.remove(); };

/* ═════════ خواندن با پیشرفت + ذخیره ═════════ */
function readProgress(file, on) {
  return new Promise((ok, no) => {
    const fr = new FileReader();
    fr.onprogress = (e) => e.lengthComputable && on(e.loaded / e.total);
    fr.onload = () => ok(fr.result); fr.onerror = () => no(fr.error);
    fr.readAsArrayBuffer(file);
  });
}
const reject = (f) => (f.size > MAX ? `«${f.name}» بزرگ‌تر از ۲۵ مگابایت است` : f.size === 0 ? `«${f.name}» خالی است` : !OK_EXT.test(f.name) && !(f.type || '').startsWith('image/') ? `قالب «${f.name}» پشتیبانی نمی‌شود` : null);

/* ═════════ پیش‌نمایش اسناد Office (بدون کتابخانه: unzip با DecompressionStream) ═════════ */
async function unzip(buf) {
  const v = new DataView(buf), u8 = new Uint8Array(buf);
  let e = -1;
  for (let i = u8.length - 22; i >= Math.max(0, u8.length - 70000); i--) if (v.getUint32(i, true) === 0x06054b50) { e = i; break; }
  if (e < 0) throw new Error('zip');
  const n = v.getUint16(e + 10, true); let p = v.getUint32(e + 16, true);
  const ent = {};
  for (let i = 0; i < n; i++) {
    if (v.getUint32(p, true) !== 0x02014b50) break;
    const nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true);
    const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl));
    ent[name] = { m: v.getUint16(p + 10, true), cs: v.getUint32(p + 20, true), off: v.getUint32(p + 42, true) };
    p += 46 + nl + xl + cl;
  }
  const text = async (name) => {
    const z = ent[name]; if (!z) return null;
    const o = z.off, s = o + 30 + v.getUint16(o + 26, true) + v.getUint16(o + 28, true);
    const raw = u8.slice(s, s + z.cs);
    if (z.m === 0) return new TextDecoder().decode(raw);
    const ds = new DecompressionStream('deflate-raw');
    const w = ds.writable.getWriter(); w.write(raw); w.close();
    return new TextDecoder().decode(await new Response(ds.readable).arrayBuffer());
  };
  return { names: Object.keys(ent), text };
}
const xml = (s) => new DOMParser().parseFromString(s, 'application/xml');
const kids = (el, tag) => [...el.childNodes].filter((c) => c.nodeName === tag);
const tNodes = (el, tag) => [...el.getElementsByTagName(tag)];
const paraText = (p) => { let s = ''; p.getElementsByTagName('*').length && [...p.getElementsByTagName('*')].forEach((x) => { if (x.nodeName === 'w:t' || x.nodeName === 'a:t') s += x.textContent; else if (x.nodeName === 'w:tab') s += '\t'; else if (x.nodeName === 'w:br') s += '\n'; }); return s; };

async function parseOffice(type, buf) {
  const z = await unzip(buf);
  if (type === 'docx') {
    const d = xml(await z.text('word/document.xml')), body = d.getElementsByTagName('w:body')[0], out = [];
    [...body.childNodes].forEach((c) => {
      if (c.nodeName === 'w:p') {
        const t = paraText(c), sty = (c.getElementsByTagName('w:pStyle')[0] || { getAttribute: () => '' }).getAttribute('w:val') || '';
        if (t.trim()) out.push({ k: /^(Heading|Title|عنوان)/i.test(sty) ? 'h' : 'p', t });
      } else if (c.nodeName === 'w:tbl') {
        out.push({ k: 'tbl', rows: tNodes(c, 'w:tr').map((r) => tNodes(r, 'w:tc').map((tc) => tNodes(tc, 'w:p').map(paraText).join(' '))) });
      }
    });
    return { k: 'doc', blocks: out };
  }
  if (type === 'xlsx') {
    const ss = z.names.includes('xl/sharedStrings.xml') ? tNodes(xml(await z.text('xl/sharedStrings.xml')), 'si').map((si) => tNodes(si, 't').map((t) => t.textContent).join('')) : [];
    const sheet = z.names.filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort((a, b) => parseInt(a.replace(/\D/g, ''), 10) - parseInt(b.replace(/\D/g, ''), 10))[0];
    const d = xml(await z.text(sheet)), grid = []; let maxC = 0;
    tNodes(d, 'c').forEach((c) => {
      const m = /^([A-Z]+)(\d+)$/.exec(c.getAttribute('r') || ''); if (!m) return;
      const col = [...m[1]].reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0) - 1, row = +m[2] - 1;
      if (row > 199 || col > 29) return;
      const t = c.getAttribute('t'), vEl = c.getElementsByTagName('v')[0];
      let val = '';
      if (t === 's' && vEl) val = ss[+vEl.textContent] ?? ''; else if (t === 'inlineStr') val = tNodes(c, 't').map((x) => x.textContent).join(''); else if (vEl) val = vEl.textContent;
      (grid[row] = grid[row] || [])[col] = val; maxC = Math.max(maxC, col + 1);
    });
    return { k: 'grid', rows: [...grid].map((r) => Array.from({ length: maxC }, (_, i) => (r && r[i]) || '')), cut: tNodes(d, 'row').length > 200 };
  }
  if (type === 'pptx') {
    const sl = z.names.filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a, b) => parseInt(a.replace(/\D/g, ''), 10) - parseInt(b.replace(/\D/g, ''), 10));
    const out = [];
    for (const n of sl) out.push(tNodes(xml(await z.text(n)), 'a:p').map(paraText).filter((t) => t.trim()));
    return { k: 'slides', slides: out };
  }
  throw new Error('type');
}
function parseCsv(s) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < s.length && rows.length < 301; i++) {
    const c = s[i];
    if (q) { if (c === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',' || c === ';' || c === '\t') { row.push(f); f = ''; }
    else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; }
    else if (c !== '\r') f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows;
}

/* ═════════ نمایشگر هر نوع فایل ═════════ */
function GridView({ rows, note }) {
  return (
    <div className="fc-grid-w">
      <table className="fc-tbl"><tbody>{rows.slice(0, 300).map((r, i) => <tr key={i}>{r.map((c, j) => (i === 0 ? <th key={j}>{c}</th> : <td key={j}>{c}</td>))}</tr>)}</tbody></table>
      {note ? <p className="mu fc-cut">{note}</p> : null}
    </div>
  );
}
function ImageView({ src, name }) {
  const [z, setZ] = useState(1), [rot, setRot] = useState(0), [pos, setPos] = useState({ x: 0, y: 0 });
  const drag = useRef(null), box = useRef(null);
  useEffect(() => { setZ(1); setRot(0); setPos({ x: 0, y: 0 }); }, [src]);
  useEffect(() => {
    const kd = (e) => {
      if (e.target.closest && e.target.closest('input,select,textarea')) return;
      if (e.key === '+' || e.key === '=') setZ((x) => Math.min(6, +(x + 0.25).toFixed(2)));
      else if (e.key === '-') setZ((x) => Math.max(0.5, +(x - 0.25).toFixed(2)));
      else if (e.key === '0') { setZ(1); setPos({ x: 0, y: 0 }); }
      else if (e.key.toLowerCase() === 'r') setRot((x) => x + 90);
    };
    document.addEventListener('keydown', kd); return () => document.removeEventListener('keydown', kd);
  }, []);
  useEffect(() => {
    const el = box.current; if (!el) return undefined;
    const wh = (e) => { e.preventDefault(); setZ((x) => Math.min(6, Math.max(0.5, +(x - Math.sign(e.deltaY) * 0.2).toFixed(2)))); };
    el.addEventListener('wheel', wh, { passive: false }); return () => el.removeEventListener('wheel', wh);
  }, []);
  if (z <= 1 && (pos.x || pos.y)) setPos({ x: 0, y: 0 });
  return (
    <div className="fc-img" ref={box}
      onPointerDown={(e) => { if (z > 1) { drag.current = { x: e.clientX - pos.x, y: e.clientY - pos.y }; e.currentTarget.setPointerCapture(e.pointerId); } }}
      onPointerMove={(e) => { if (drag.current) setPos({ x: e.clientX - drag.current.x, y: e.clientY - drag.current.y }); }}
      onPointerUp={() => { drag.current = null; }}
      onDoubleClick={() => { setZ((x) => (x > 1 ? 1 : 2.2)); }}
      style={{ cursor: z > 1 ? 'grab' : 'zoom-in' }}>
      <img src={src} alt={name} draggable="false" style={{ transform: `translate(${pos.x}px,${pos.y}px) rotate(${rot}deg) scale(${z})` }} />
      <div className="fc-zoom" onPointerDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}>
        <button onClick={() => setZ((x) => Math.max(0.5, +(x - 0.25).toFixed(2)))} aria-label="کوچک‌نمایی"><Icon name="zoom-out" /></button>
        <span>{fa(Math.round(z * 100))}٪</span>
        <button onClick={() => setZ((x) => Math.min(6, +(x + 0.25).toFixed(2)))} aria-label="بزرگ‌نمایی"><Icon name="zoom-in" /></button>
        <button onClick={() => setRot((x) => x + 90)} aria-label="چرخاندن"><Icon name="rotate-cw" /></button>
        <button onClick={() => { setZ(1); setRot(0); setPos({ x: 0, y: 0 }); }} aria-label="بازنشانی"><Icon name="maximize" /></button>
      </div>
    </div>
  );
}
function Viewer({ r }) {
  const t = typeOf(r), src = URLS.get(r);
  const [data, setData] = useState({ s: 'load' });
  useEffect(() => {
    let dead = false; setData({ s: 'load' });
    (async () => {
      try {
        if (t === 'text') return !dead && setData({ s: 'ok', text: (await r.blob.text()).slice(0, 200000) });
        if (t === 'csv') return !dead && setData({ s: 'ok', rows: parseCsv(await r.blob.text()) });
        if (t === 'docx' || t === 'xlsx' || t === 'pptx') { const o = await parseOffice(t, await r.blob.arrayBuffer()); return !dead && setData({ s: 'ok', o }); }
        setData({ s: 'ok' });
      } catch (e) { if (!dead) setData({ s: 'err' }); }
    })();
    return () => { dead = true; };
  }, [r.id, r.blob, t]);

  if (t === 'image') return <ImageView src={src} name={r.title} />;
  if (t === 'pdf') return (
    <div className="fc-pdf">
      <iframe title={r.title} src={src + '#view=FitH'} />
      <p className="mu">اگر PDF نمایش داده نشد، فایل را دریافت کنید.</p>
    </div>
  );
  if (t === 'video') return <div className="fc-media"><video src={src} controls playsInline /></div>;
  if (t === 'audio') return <div className="fc-media aud"><span className="fc-bigic"><Icon name="music" /></span><b>{r.title}</b><audio src={src} controls /></div>;
  if (data.s === 'load') return <div className="fc-load"><i className="fc-spin" />در حال آماده‌سازی پیش‌نمایش…</div>;
  if (data.s === 'err' || t === 'other') return (
    <div className="fc-none"><span className="fc-bigic"><Icon name={t === 'other' ? 'file-archive' : TYPE_ICON[t]} /></span>
      <b>پیش‌نمایش این فایل ممکن نیست</b><p className="mu">{ext(r.name) === 'doc' || ext(r.name) === 'xls' || ext(r.name) === 'ppt' ? 'قالب قدیمی Office فقط پس از دریافت قابل باز شدن است.' : 'برای دیدن آن فایل را دریافت کنید.'}</p>
      <button className="btn" onClick={() => download(r)}><Icon name="download" />دریافت فایل</button></div>
  );
  if (t === 'text') return <pre className="fc-pre">{data.text}</pre>;
  if (t === 'csv') return <GridView rows={data.rows} note={data.rows.length > 300 ? 'فقط ۳۰۰ ردیف اول نمایش داده می‌شود.' : ''} />;
  const o = data.o;
  if (o.k === 'doc') return (
    <div className="fc-doc">{o.blocks.length ? o.blocks.map((b, i) => (b.k === 'h' ? <h3 key={i}>{b.t}</h3> : b.k === 'tbl' ? <GridView key={i} rows={b.rows} /> : <p key={i}>{b.t}</p>)) : <p className="mu">متنی در این سند پیدا نشد.</p>}</div>
  );
  if (o.k === 'grid') return <GridView rows={o.rows} note={o.cut ? 'فقط ۲۰۰ ردیف اول نمایش داده می‌شود.' : ''} />;
  return (
    <div className="fc-slides">{o.slides.map((s, i) => (
      <div className="fc-slide" key={i}><em>{fa(i + 1)}</em>{s.length ? s.map((t, j) => (j === 0 ? <b key={j}>{t}</b> : <p key={j}>{t}</p>)) : <p className="mu">اسلاید بدون متن</p>}</div>
    ))}</div>
  );
}

/* ═════════ پنجره‌ی پیش‌نمایش با مرور فایل‌ها ═════════ */
function Previewer({ ids, start, onClose }) {
  useSnap();
  const [i, setI] = useState(Math.max(0, ids.indexOf(start)));
  const [on, setOn] = useState(false);
  const alive = ids.filter((id) => st.list.some((x) => x.id === id));
  const idx = Math.min(i, alive.length - 1);
  const r = st.list.find((x) => x.id === alive[idx]);
  const close = useCallback(() => { setOn(false); setTimeout(onClose, 160); }, [onClose]);
  const go = useCallback((d) => setI((x) => Math.max(0, Math.min(alive.length - 1, x + d))), [alive.length]);
  useEffect(() => { if (!r) close(); }, [r, close]);
  useEffect(() => {
    const a = requestAnimationFrame(() => setOn(true));
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const kd = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); close(); }
      else if (e.key === 'ArrowLeft') go(1); // RTL: چپ = بعدی
      else if (e.key === 'ArrowRight') go(-1);
    };
    document.addEventListener('keydown', kd, true);
    return () => { cancelAnimationFrame(a); document.body.style.overflow = prev; document.removeEventListener('keydown', kd, true); };
  }, [close, go]);
  if (!r) return null;
  const t = typeOf(r);
  return createPortal(
    <div className={`rx-bg fc-bg${on ? ' on' : ''}`} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="rx-modal fc-pv" role="dialog" aria-modal="true" aria-label={'پیش‌نمایش ' + r.title}>
        <div className="rx-m-h">
          <b><Icon name={TYPE_ICON[t]} />{r.title}</b>
          <button className="ic" onClick={close} aria-label="بستن"><Icon name="x" /></button>
        </div>
        <div className="fc-pv-meta">
          <span className="fc-k"><Icon name={KIND[r.kind].icon} />{KIND[r.kind].l}</span>
          <span>{TYPE_FA[t]} · {sizeFa(r.size)}</span><span>{className(r.cid)}</span>
          {r.by ? <span><Icon name="user-round" />{r.by}</span> : null}
        </div>
        <div className="fc-pv-body"><Viewer r={r} /></div>
        <div className="fc-pv-foot">
          <button className="ic" onClick={() => go(-1)} disabled={idx <= 0} aria-label="قبلی"><Icon name="chevron-right" /></button>
          <span className="fc-pos">{fa(idx + 1)} از {fa(alive.length)}</span>
          <button className="ic" onClick={() => go(1)} disabled={idx >= alive.length - 1} aria-label="بعدی"><Icon name="chevron-left" /></button>
          <span className="fc-sp" />
          {t === 'image' || t === 'pdf' ? <button className="btn o sm" onClick={() => { const w = window.open(URLS.get(r), '_blank'); if (!w) Notify.push({ type: 'error', msg: 'پنجره‌ی جدید مسدود شد' }); }}><Icon name="expand" />تمام‌صفحه</button> : null}
          <button className="btn sm" onClick={() => { download(r); Notify.push({ type: 'success', msg: 'فایل دریافت شد' }); }}><Icon name="download" />دریافت</button>
        </div>
      </div>
    </div>, document.body);
}

/* ═════════ ویرایش مشخصات ═════════ */
function EditModal({ id, close }) {
  const r = st.list.find((x) => x.id === id);
  const [f, setF] = useState({ title: r ? r.title : '', kind: r ? r.kind : 'note', cid: r ? r.cid : '' });
  if (!r) return null;
  const save = async () => {
    if (!f.title.trim()) return Notify.push({ type: 'error', msg: 'نام فایل را وارد کنید' });
    await Files.patch(id, { title: f.title.trim(), kind: f.kind, cid: f.cid }); Notify.push({ type: 'success', msg: 'مشخصات فایل ذخیره شد' }); close();
  };
  return (
    <Modal title="ویرایش مشخصات فایل" icon="pencil-line" onClose={close}
      foot={<><button className="btn o" onClick={close}>انصراف</button><button className="btn" onClick={save}><Icon name="check" />ذخیره</button></>}>
      <Field label="نام فایل"><input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && save()} /></Field>
      <Field label="دسته"><Select value={f.kind} onChange={(v) => setF({ ...f, kind: v })} options={KINDS.map((k) => ({ v: k.v, l: k.l }))} /></Field>
      <Field label="کلاس"><ClassSelect value={f.cid} onChange={(v) => setF({ ...f, cid: v })} all="همه کلاس‌ها (عمومی)" /></Field>
    </Modal>
  );
}
function ClassSelect({ value, onChange, all }) {
  return <Select value={String(value ?? '')} onChange={onChange} options={[{ v: '', l: all }, ...DB.classes.map((c) => ({ v: String(c.id), l: c.name }))]} />;
}

/* ═════════ دریافت زنده‌ی نمونه از دانش‌آموزان (آزمایشی؛ ذخیره نمی‌شود) ═════════ */
const svgSheet = (name, cn, n) => {
  const q = [`${fa(n + 2)} + ${fa(n + 5)} = ؟`, `${fa(3 * n + 1)} − ${fa(n + 2)} = ؟`, `${fa(n + 4)} × ${fa(3)} = ؟`];
  const lines = q.map((s, i) => `<text x="380" y="${170 + i * 64}" font-size="22" fill="#002447" text-anchor="end">${fa(i + 1)}) ${s}</text><path d="M60 ${186 + i * 64}H380" stroke="#003d74" stroke-width="1.4" stroke-dasharray="4 5"/>`).join('');
  const s = `<svg xmlns="http://www.w3.org/2000/svg" width="440" height="380" viewBox="0 0 440 380" direction="rtl" font-family="Vazirmatn,Tahoma,sans-serif"><rect width="440" height="380" rx="22" fill="#FDFCFA"/><rect x="0" y="0" width="440" height="88" rx="22" fill="#002447"/><rect y="60" width="440" height="28" fill="#002447"/><text x="400" y="42" font-size="24" font-weight="700" fill="#F5F2EB" text-anchor="end">برگه تمرین</text><text x="400" y="72" font-size="14" fill="#DED8C9" text-anchor="end">${name} · ${cn}</text>${lines}<circle cx="60" cy="330" r="22" fill="#003d74"/><path d="M50 330l7 7 13-14" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return new Blob([s], { type: 'image/svg+xml' });
};
let simN = 0;
function makeSim() {
  const pool = DB.classes.filter((c) => c.students.length); if (!pool.length) return null;
  const c = pool[Math.floor(Math.random() * pool.length)], s = c.students[Math.floor(Math.random() * c.students.length)];
  const n = simN++, img = n % 2 === 0;
  const blob = img ? svgSheet(s.name, c.name, n) : new Blob([`تمرین ${c.name}\nدانش‌آموز: ${s.name}\n\n۱) تعریف تابع را با مثال بنویسید.\n۲) مراحل حل مسئله‌ی دوم را شرح دهید.\n`], { type: 'text/plain' });
  const name = img ? `تمرین-${s.name}.svg` : `پاسخ-${s.name}.txt`;
  return { id: uid(), owner: owner(), title: img ? `تمرین ${s.name}` : `پاسخ‌نامه ${s.name}`, name, mime: blob.type, size: blob.size, kind: img ? 'image' : 'exam', cid: String(c.id), added: Date.now(), blob, by: s.name, sim: true };
}

/* ═════════ صفحه ═════════ */
function Thumb({ r }) {
  const t = typeOf(r);
  return t === 'image' ? <img className="fc-th" src={URLS.get(r)} alt="" loading="lazy" /> : <span className="fc-th fc-th-i"><Icon name={TYPE_ICON[t]} /><em>{TYPE_FA[t]}</em></span>;
}
const Kpi = ({ v, l, suf }) => <div className="kpi"><b><Num value={v} />{suf || ''}</b><span>{l}</span></div>;
const pref = { get: (k, d) => { try { return localStorage.getItem('mentora-fc-' + k) || d; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem('mentora-fc-' + k, v); } catch (e) { /* ignore */ } } };

export function FilesPage() {
  useSnap();
  const [, tick] = useState(0);
  const [q, setQ] = useState('');
  const [kind, setKind] = useState('all');
  const [cid, setCid] = useState('all');
  const [sort, setSort] = useState('new');
  const [view, setView] = useState(pref.get('view', 'grid'));
  const [dragging, setDragging] = useState(false);
  const [up, setUp] = useState([]);           // صف بارگذاری
  const [target, setTarget] = useState({ kind: 'auto', cid: '' });
  const [pv, setPv] = useState(null);
  const [edit, setEdit] = useState(null);
  const input = useRef(null), dep = useRef(0), tgt = useRef(target);
  tgt.current = target;

  /* بارگذاری اولیه، زمان نسبی و دریافت زنده */
  useEffect(() => {
    Files.load(false);
    const t = setInterval(() => tick((x) => x + 1), 20000);
    let n = 0, h = null;
    const next = (ms) => { h = setTimeout(async () => {
      if (!document.hidden && n < 4 && st.list.filter((x) => x.sim).length < 6) { const r = makeSim(); if (r) { n++; await Files.add(r, { sim: true });
        Notify.push({ type: 'info', title: 'فایل جدید', msg: `${r.by} فایل «${r.title}» را فرستاد`, dur: 6000, action: { label: 'مشاهده', run: () => setPv({ ids: st.list.map((x) => x.id), start: r.id }) } }); } }
      if (n < 4) next(26000);
    }, ms); };
    next(14000);
    const vis = () => { if (!document.hidden) Files.load(true); };
    document.addEventListener('visibilitychange', vis);
    return () => { clearInterval(t); clearTimeout(h); document.removeEventListener('visibilitychange', vis); };
  }, []);

  /* ——— بارگذاری فایل‌ها ——— */
  const ingest = useCallback(async (list) => {
    const files = [...list];
    for (const f of files) {
      const bad = reject(f);
      if (bad) { Notify.push({ type: 'error', msg: bad }); continue; }
      const key = uid(), set = (p) => setUp((u) => u.map((x) => (x.key === key ? { ...x, ...p } : x)));
      setUp((u) => [...u, { key, name: f.name, size: f.size, pct: 0, s: 'run' }]);
      try {
        const buf = await readProgress(f, (p) => set({ pct: Math.round(p * 80) }));
        for (const p of [88, 95, 100]) { set({ pct: p }); await sleep(60); }
        const k = tgt.current.kind === 'auto' ? guessKind(f) : tgt.current.kind;
        await Files.add({ id: uid(), owner: owner(), title: f.name.replace(/\.[^.]+$/, '') || f.name, name: f.name, mime: f.type, size: f.size, kind: k, cid: tgt.current.cid, added: Date.now(), blob: new Blob([buf], { type: f.type }) });
        set({ s: 'ok' }); setTimeout(() => setUp((u) => u.filter((x) => x.key !== key)), 3500);
      } catch (e) { set({ s: 'err' }); Notify.push({ type: 'error', msg: `ذخیره‌ی «${f.name}» ممکن نشد` }); }
    }
    const ok = files.filter((f) => !reject(f)).length;
    if (ok) Notify.push({ type: 'success', msg: `${fa(ok)} فایل بارگذاری شد` });
  }, []);

  /* Drag & Drop روی کل صفحه + چسباندن تصویر (Ctrl+V) */
  useEffect(() => {
    const has = (e) => e.dataTransfer && [...(e.dataTransfer.types || [])].includes('Files');
    const enter = (e) => { if (has(e)) { dep.current++; setDragging(true); e.preventDefault(); } };
    const over = (e) => { if (has(e)) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } };
    const leave = (e) => { if (has(e)) { dep.current = Math.max(0, dep.current - 1); if (!dep.current) setDragging(false); } };
    const drop = (e) => { if (!has(e)) return; e.preventDefault(); dep.current = 0; setDragging(false); if (e.dataTransfer.files.length) ingest(e.dataTransfer.files); };
    const paste = (e) => {
      if (e.target.closest && e.target.closest('input,textarea')) return;
      const fs = [...(e.clipboardData ? e.clipboardData.files : [])]; if (fs.length) { e.preventDefault(); ingest(fs.map((f, i) => (f.name === 'image.png' ? new File([f], `تصویر-چسبانده-${fa(Date.now() % 10000 + i)}.png`, { type: f.type }) : f))); }
    };
    window.addEventListener('dragenter', enter); window.addEventListener('dragover', over); window.addEventListener('dragleave', leave); window.addEventListener('drop', drop); window.addEventListener('paste', paste);
    return () => { window.removeEventListener('dragenter', enter); window.removeEventListener('dragover', over); window.removeEventListener('dragleave', leave); window.removeEventListener('drop', drop); window.removeEventListener('paste', paste); };
  }, [ingest]);

  /* ——— فهرست فیلترشده ——— */
  const all = st.list.filter(mine);
  const count = (k) => all.filter((r) => k === 'all' || r.kind === k).length;
  const list = useMemo(() => {
    const nq = norm(q.trim());
    const L = all.filter((r) => (kind === 'all' || r.kind === kind) && (cid === 'all' || String(r.cid || '') === cid) && (!nq || norm(r.title + ' ' + r.name + ' ' + (r.by || '')).includes(nq)));
    const s = { new: (a, b) => b.added - a.added, old: (a, b) => a.added - b.added, name: (a, b) => a.title.localeCompare(b.title, 'fa'), big: (a, b) => b.size - a.size };
    return L.sort(s[sort]);
  }, [st.snap, q, kind, cid, sort]); // eslint-disable-line
  const total = all.reduce((n, r) => n + r.size, 0);
  const fromStudents = all.filter((r) => r.sim).length;
  const changeView = (v) => { setView(v); pref.set('view', v); };
  const open = (r) => setPv({ ids: list.map((x) => x.id), start: r.id });
  const del = async (r) => {
    const rec = await Files.remove(r.id);
    if (rec) Notify.push({ type: 'success', msg: `«${rec.title}» حذف شد`, dur: 6000, action: { label: 'بازگردانی', run: () => Files.add(rec, { sim: !!rec.sim, silent: true }) } });
  };
  const menu = (r) => [
    { icon: 'eye', label: 'پیش‌نمایش', run: () => open(r) },
    { icon: 'download', label: 'دریافت', run: () => { download(r); Notify.push({ type: 'success', msg: 'فایل دریافت شد' }); } },
    { icon: 'pencil-line', label: 'ویرایش مشخصات', run: () => setEdit(r.id) },
    '-',
    { icon: 'trash-2', label: 'حذف', danger: true, run: () => ask(`فایل «${r.title}» حذف شود؟`, () => del(r)) },
  ];
  const fresh = (r) => st.fresh.has(r.id);

  return (
    <div className="rx-stagger">
      <Hero icon="folder-up" kicker="ابزار پیشرفته" title="مرکز فایل‌ها" sub="جزوه، تصویر و فایل‌های امتحانی را بکشید و رها کنید">
        <span className="rx-live" title="تغییرات بدون رفرش و بین تب‌ها به‌روز می‌شوند"><i />زنده</span>
      </Hero>

      <div className="kpis rx-kpis k4" style={{ '--i': 1 }}>
        <Kpi v={all.length} l="کل فایل‌ها" />
        <Kpi v={count('note')} l="جزوه" />
        <Kpi v={count('exam')} l="فایل امتحانی" />
        <div className="kpi"><b>{sizeFa(total).split(' ')[0]}</b><span>{sizeFa(total).split(' ').slice(1).join(' ')}</span></div>
      </div>

      {/* ——— ۱۹) بارگذاری ——— */}
      <div className="card fc-up" style={{ '--i': 2 }}>
        <h3><Icon name="cloud-upload" />بارگذاری فایل</h3>
        <div className="fc-opts">
          <label><span>دسته</span>
            <Select value={target.kind} onChange={(v) => setTarget({ ...target, kind: v })} options={[{ v: 'auto', l: 'تشخیص خودکار' }, ...KINDS.map((k) => ({ v: k.v, l: k.l }))]} aria-label="دسته‌ی فایل‌های جدید" /></label>
          <label><span>کلاس</span>
            <ClassSelect value={target.cid} onChange={(v) => setTarget({ ...target, cid: v })} all="همه کلاس‌ها (عمومی)" /></label>
        </div>
        <div className={`fc-drop${dragging ? ' over' : ''}`} role="button" tabIndex={0} onClick={() => input.current.click()}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), input.current.click())} aria-label="انتخاب فایل برای بارگذاری">
          <span className="fc-drop-ic"><Icon name={dragging ? 'folder-down' : 'cloud-upload'} /></span>
          <b>{dragging ? 'رها کنید تا بارگذاری شود' : 'فایل‌ها را اینجا بکشید و رها کنید'}</b>
          <small>یا برای انتخاب بزنید · می‌توانید تصویر را هم با Ctrl+V بچسبانید</small>
          <small>PDF، تصویر، Word، Excel، PowerPoint، متن · حداکثر ۲۵ مگابایت برای هر فایل</small>
          <input ref={input} type="file" hidden multiple accept={ACCEPT} onChange={(e) => { ingest(e.target.files); e.target.value = ''; }} />
        </div>
        {up.length ? (
          <div className="fc-queue" aria-live="polite">
            {up.map((u) => (
              <div key={u.key} className={`fc-q ${u.s}`}>
                <span className="it"><Icon name={u.s === 'ok' ? 'circle-check' : u.s === 'err' ? 'circle-alert' : 'cloud-upload'} /></span>
                <div className="fc-q-m"><b>{u.name}</b><i className="fc-bar"><u style={{ width: u.pct + '%' }} /></i></div>
                <small>{u.s === 'ok' ? 'ذخیره شد' : u.s === 'err' ? 'ناموفق' : fa(u.pct) + '٪'}</small>
              </div>
            ))}
          </div>
        ) : null}
        {!st.persist ? <p className="mu fc-warn"><Icon name="triangle-alert" />حافظه‌ی مرورگر در دسترس نیست؛ فایل‌ها فقط تا بستن صفحه می‌مانند.</p> : null}
      </div>

      {/* ——— فیلترها ——— */}
      <div className="card fc-bar-c" style={{ '--i': 3 }}>
        <div className="fc-tools">
          <label className="rx-f-search"><Icon name="search" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجو در نام فایل…" aria-label="جستجوی فایل" />{q ? <button onClick={() => setQ('')} aria-label="پاک"><Icon name="x" /></button> : null}</label>
          <Seg className="sm" value={view} onChange={changeView} items={[{ v: 'grid', icon: 'layout-grid', l: 'شبکه' }, { v: 'list', icon: 'list', l: 'فهرست' }]} />
        </div>
        <div className="chips">
          {[{ v: 'all', l: 'همه', icon: 'files' }, ...KINDS].map((k) => <button key={k.v} className={`chip${kind === k.v ? ' on' : ''}`} onClick={() => setKind(k.v)}><Icon name={k.icon} />{k.l}<em className="fc-n">{fa(count(k.v))}</em></button>)}
        </div>
        <div className="fc-sel">
          <label className="rx-f-sort"><Icon name="graduation-cap" /><select value={cid} onChange={(e) => setCid(e.target.value)} aria-label="فیلتر کلاس"><option value="all">همه کلاس‌ها</option>{DB.classes.map((c) => <option key={c.id} value={String(c.id)}>{c.name}</option>)}</select></label>
          <label className="rx-f-sort"><Icon name="arrow-up-down" /><select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="مرتب‌سازی"><option value="new">جدیدترین</option><option value="old">قدیمی‌ترین</option><option value="name">نام (الفبایی)</option><option value="big">حجم</option></select></label>
          {(q || kind !== 'all' || cid !== 'all') ? <button className="link" onClick={() => { setQ(''); setKind('all'); setCid('all'); }}>پاک کردن فیلتر</button> : null}
        </div>
      </div>

      {/* ——— ۲۰) فهرست و پیش‌نمایش ——— */}
      <div className="fc-sum mu" style={{ '--i': 4 }}>{fa(list.length)} فایل از {fa(all.length)}{fromStudents ? ` · ${fa(fromStudents)} فایل از دانش‌آموزان` : ''}</div>
      {list.length ? (
        view === 'grid' ? (
          <div className="fc-gr" style={{ '--i': 5 }}>
            {list.map((r, i) => (
              <div key={r.id} className={`fc-card${fresh(r) ? ' fresh' : ''}`} style={{ '--i': Math.min(i, 10) }}>
                <button className="fc-prev" onClick={() => open(r)} aria-label={'پیش‌نمایش ' + r.title}><Thumb r={r} />{fresh(r) ? <span className="fc-new">جدید</span> : null}<span className="fc-eye"><Icon name="eye" /></span></button>
                <div className="fc-cm"><div><b title={r.title}>{r.title}</b><small>{KIND[r.kind].l} · {sizeFa(r.size)}</small><small>{r.by ? <><Icon name="user-round" />{r.by}</> : className(r.cid)} · {ago(r.added)}</small></div>
                  <ActionMenu items={menu(r)} label={'گزینه‌های ' + r.title} /></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card fc-ls" style={{ '--i': 5 }}>
            {list.map((r, i) => (
              <div key={r.id} className={`fc-row${fresh(r) ? ' fresh' : ''}`} style={{ '--i': Math.min(i, 10) }}>
                <button className="fc-row-b" onClick={() => open(r)}>
                  <span className="it"><Icon name={TYPE_ICON[typeOf(r)]} /></span>
                  <span className="fc-row-t"><b>{r.title}</b><small>{KIND[r.kind].l} · {className(r.cid)} · {sizeFa(r.size)}</small></span>
                  <small className="fc-when">{r.by ? <><Icon name="user-round" />{r.by} · </> : null}{ago(r.added)}</small>
                  {fresh(r) ? <span className="fc-new in">جدید</span> : null}
                </button>
                <ActionMenu items={menu(r)} label={'گزینه‌های ' + r.title} />
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="card" style={{ '--i': 5 }}><Empty icon={all.length ? 'scan-search' : 'folder-open'}>{all.length ? 'فایلی با این فیلترها پیدا نشد' : 'هنوز فایلی بارگذاری نکرده‌اید؛ اولین فایل را بکشید و اینجا رها کنید'}</Empty></div>
      )}

      {/* ——— ۲۱) فعالیت زنده ——— */}
      <div className="card fc-feed" style={{ '--i': 6 }}>
        <h3><Icon name="activity" />فعالیت‌های اخیر<span className="fc-livedot" title="زنده"><i />زنده</span></h3>
        {st.feed.length ? st.feed.map((f) => <div key={f.id} className="fc-f"><span className="it"><Icon name={f.ic} /></span><span>{f.text}</span><small>{ago(f.at)}</small></div>)
          : <p className="mu fc-f-e">تغییرات و فایل‌های ارسالی دانش‌آموزان همین‌جا بدون رفرش نمایش داده می‌شود.</p>}
      </div>

      {dragging ? createPortal(<div className="fc-veil" aria-hidden="true"><div><Icon name="cloud-upload" /><b>برای بارگذاری رها کنید</b><small>{target.kind === 'auto' ? 'دسته‌ی فایل‌ها خودکار تشخیص داده می‌شود' : 'دسته: ' + KIND[target.kind].l}</small></div></div>, document.body) : null}
      {pv ? <Previewer ids={pv.ids} start={pv.start} onClose={() => setPv(null)} /> : null}
      {edit ? <EditModal id={edit} close={() => setEdit(null)} /> : null}
    </div>
  );
}
