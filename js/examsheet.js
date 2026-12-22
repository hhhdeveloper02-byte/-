// برگه امتحانی (بر اساس قالب برگه‌های رسمی مدارس) + سازنده آزمون
const num=v=>fa(String(+(+v).toFixed(2)).replace('.','٫'));
const Exam={
 kinds:['کوئیز','میان‌ترم','نوبت اول','نوبت دوم','مستمر'],L:['الف','ب','ج','د'],
 q(o={}){const n=QT.norm(o);return{t:n.t,type:n.type,opts:n.opts,ans:n.ans,score:o.score??null,lines:n.lines,ruled:n.ruled,key:n.key,tfa:n.tfa,pairs:n.pairs}},
 total:x=>x.qs.reduce((n,q)=>n+(+q.score||0),0),
 spread(x,sum=20){const n=x.qs.length;if(!n)return;const s=Math.floor(sum/n*4)/4;x.qs.forEach(q=>q.score=s);x.qs[n-1].score=+(sum-s*(n-1)).toFixed(2)},
 norm(x){x.qs=(x.qs||[]).map(q=>this.q(typeof q==='string'?{t:q}:q));x.dur=x.dur||45;x.kind=x.kind||(/کوئیز/.test(x.title)?'کوئیز':'میان‌ترم');if(x.qs.some(q=>q.score==null))this.spread(x);return x},
 subj:c=>c.name.split(' ')[0],lvl:c=>c.name.split(' ').slice(1).join(' '),
 CSS:`.xp{width:794px;min-height:1040px;margin:0 auto;background:#fff;color:#000;padding:28px 32px;font:13px/1.9 Vazirmatn,Tahoma,sans-serif;direction:rtl;border:1px solid #bbb;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.xp *{box-sizing:border-box}.xp-fr{border:3px double #000;padding:12px 14px}
.xp-bism{text-align:center;font-weight:800;font-size:15px;margin-bottom:2px}
.xp-hd{display:grid;grid-template-columns:1fr 1.25fr 1fr;gap:10px;align-items:center;font-size:12px;padding-bottom:8px;border-bottom:1.5px solid #000}
.xp-hd .r{text-align:right}.xp-hd .l{text-align:left}.xp-hd .c{text-align:center}
.xp-ttl{font-weight:800;font-size:17px;line-height:1.7}.xp-sub{font-size:12px}
.xp-id{width:100%;border-collapse:collapse;margin-top:8px}.xp-id td{border:1px solid #000;padding:3px 8px;font-size:12px}
.xp-sc{width:96px;text-align:center}
.xp-q{width:100%;border-collapse:collapse;margin-top:10px}.xp-q th,.xp-q td{border:1px solid #000;padding:5px 9px;vertical-align:top}
.xp-q th{background:#ececec;font-size:12px;text-align:center}.xp-q tr{break-inside:avoid}
.xc{text-align:center;width:44px}.xg{width:62px}
.xp-opts{display:grid;grid-template-columns:1fr 1fr;gap:0 16px;margin-top:3px}
.xp-ans{margin-top:4px;background:repeating-linear-gradient(to bottom,transparent 0,transparent 25px,#c9c9c9 25px,#c9c9c9 26px)}
.xp-box{margin-top:4px;border:1px dashed #888;border-radius:3px}.xp-m{display:grid;grid-template-columns:1fr 1fr;gap:0 24px;margin-top:3px}.xp-kv{margin-top:3px;font-size:12px;color:#14532d}
.xp-ft{margin-top:10px;border:1px solid #000;padding:6px 10px;display:flex;justify-content:space-between;gap:10px;font-size:12px}
.xp-ok{text-align:center;margin-top:10px;font-weight:700;font-size:13px}
.xp-key td{background:#f6fff8}`,
 css(){if(!$('#xp-style')){const s=document.createElement('style');s.id='xp-style';s.textContent=this.CSS;document.head.appendChild(s)}},
 paper(c,x,o={}){
  const t=DB.teacher,tot=this.total(x),sp=o.space!==false;
  const rows=x.qs.map((q,i)=>{
   let b=`<div>${o.key&&q.type==='blank'&&q.key?esc(q.t).replace(/_{2,}/,'<u>&nbsp;'+esc(q.key)+'&nbsp;</u>'):esc(q.t)}</div>`;
   if(q.type==='mcq')b+=`<div class="xp-opts">${q.opts.map((p,k)=>`<span>${this.L[k]}) ${esc(p)}${o.key&&k==q.ans?' ✓':''}</span>`).join('')}</div>`;
   else if(q.type==='tf')b+=`<div class="xp-opts"><span>${o.key&&q.tfa?'●':'○'} صحیح</span><span>${o.key&&!q.tfa?'●':'○'} غلط</span></div>`;
   else if(q.type==='match'){const m=QT.mview(QT.norm(q));b+=`<div class="xp-m"><div>${m.A.map(a=>`<div>${fa(a.n)}) ${esc(a.t)} ${o.key?'⟵ <b>'+a.l+'</b>':'(......)'}</div>`).join('')}</div><div>${m.B.map(x=>`<div>${x.l}) ${esc(x.t)}</div>`).join('')}</div></div>`}
   else if(o.key){if((q.type==='short'||q.type==='desc')&&q.key)b+=`<div class="xp-kv">پاسخ: ${esc(q.key)}</div>`}
   else if(sp&&QT.hasSp(q.type))b+=QT.space(q);
   return`<tr class="${o.key?'xp-key':''}"><td class="xc">${fa(i+1)}</td><td>${b}</td><td class="xc">${num(q.score)}</td><td class="xg"></td></tr>`}).join('');
  return`<div class="xp"><div class="xp-fr"><div class="xp-bism">به نام خدا</div>
  <div class="xp-hd"><div class="r">جمهوری اسلامی ایران<br>وزارت آموزش و پرورش<br>${esc(t.school||'')}</div>
  <div class="c"><div class="xp-ttl">${o.key?'پاسخنامه — ':''}آزمون ${esc(x.kind)} درس ${esc(this.subj(c))}</div><div class="xp-sub">${esc(x.title)} · پایه ${esc(this.lvl(c))}</div></div>
  <div class="l">تاریخ امتحان: ${esc(x.date||'..........')}<br>مدت امتحان: ${fa(x.dur)} دقیقه<br>تعداد سؤال: ${fa(x.qs.length)}</div></div>
  <table class="xp-id"><tr><td>نام و نام خانوادگی: ${o.key?'':'.......................'}</td><td>نام پدر: ${o.key?'':'...............'}</td><td>شماره صندلی: ${o.key?'':'.........'}</td></tr>
  <tr><td>کلاس: ${esc(c.name)}</td><td>نام دبیر: ${esc(t.name)}</td><td class="xp-sc" rowspan="1">نمره: ........</td></tr></table>
  <table class="xp-q"><thead><tr><th class="xc">ردیف</th><th>شرح سؤالات</th><th class="xc">بارم</th><th class="xg">نمره</th></tr></thead><tbody>${rows}</tbody></table>
  <div class="xp-ft"><span>جمع بارم: ${num(tot)} نمره</span><span>نمره با عدد: ..........</span><span>با حروف: ....................</span><span>امضای مصحح: ..........</span></div>
  <div class="xp-ok">موفق و پیروز باشید</div></div></div>`},
 print(html){
  const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0;left:-99px';document.body.appendChild(f);
  const d=f.contentWindow.document;d.open();
  d.write(`<!doctype html><html dir="rtl" lang="fa"><head><meta charset="utf-8"><title>برگه امتحانی</title><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/vazirmatn@33.0.3/Vazirmatn-font-face.css"><style>@page{size:A4;margin:8mm}body{margin:0}${this.CSS}.xp{border:0;margin:0;width:100%;min-height:0;padding:0}</style></head><body>${html}</body></html>`);d.close();
  const w=f.contentWindow;w.onafterprint=()=>f.remove();setTimeout(()=>{w.focus();w.print()},700);setTimeout(()=>f.remove(),120000)},
 show(c,x,done){
  this.css();const st={space:true,key:false};
  const hasMcq=x.qs.some(q=>['mcq','tf','blank','match'].includes(q.type)||q.key);
  sheet('برگه امتحانی — '+esc(x.title),`<div class="chips"><button class="chip on" id="xs">فضای پاسخ</button>${hasMcq?'<button class="chip" id="xk">پاسخنامه (دبیر)</button>':''}</div>
  <div class="xp-scroll"><div id="xp-prev"></div></div>
  <div class="xbtns" style="margin-top:10px"><button class="btn" id="xpr"><i data-lucide="printer"></i>چاپ / ذخیره PDF</button><button class="btn o" id="xed"><i data-lucide="pencil"></i>ویرایش سؤالات</button><button class="btn o" id="xon"><i data-lucide="globe"></i>آزمون آنلاین</button></div>`);
  $('.sheet-box').style.width='min(860px,100%)';
  const draw=()=>{$('#xp-prev').innerHTML=this.paper(c,x,st);const p=$('#xp-prev .xp'),w=$('#sheetBody').clientWidth;p.style.zoom=Math.min(1,(w-2)/794)};
  draw();
  $('#sheetBody').onclick=e=>{
   if(e.target.closest('#xs')){st.space=!st.space;$('#xs').classList.toggle('on',st.space);draw()}
   if(e.target.closest('#xk')){st.key=!st.key;$('#xk').classList.toggle('on',st.key);draw()}
   if(e.target.closest('#xpr'))this.print(this.paper(c,x,st));
   if(e.target.closest('#xed'))this.build(c,x,done);
   if(e.target.closest('#xon'))Online.open(c,x,done);
  };
 },
 // سازنده آزمون (ایجاد و ویرایش)
 build(c,x,done,d){
  d=d||{id:x&&x.id,title:x?x.title:'',date:x?x.date:'',dur:x?x.dur:45,kind:x?x.kind:'میان‌ترم',qs:x?x.qs.map(q=>this.q(q)):[this.q()]};
  const draw=()=>{
   const sc=($('.sheet-box')||{}).scrollTop||0;
   sheet(x?'ویرایش آزمون':'آزمون جدید',`<div class="field"><label>عنوان آزمون</label><input data-k="title" value="${esc(d.title)}"></div>
   <div class="xgrid"><div class="field"><label>نوع</label><select data-k="kind">${this.kinds.map(k=>`<option ${k===d.kind?'selected':''}>${k}</option>`).join('')}</select></div>
   <div class="field"><label>مدت (دقیقه)</label><input data-k="dur" inputmode="numeric" value="${esc(fa(d.dur))}"></div></div>
   <div class="field"><label>تاریخ</label><input data-k="date" placeholder="۱۴۰۵/۰۹/۰۱" value="${esc(d.date==='—'?'':d.date)}"></div>
   <div class="row" style="border:0"><b>سؤالات</b><span class="badge" id="xtot">جمع بارم: ${num(this.total(d))}</span></div>
   ${d.qs.map((q,i)=>`<div class="xq"><div class="xq-h"><span class="badge">${fa(i+1)}</span>${QForm.typeSel(q,i)}<input class="sc-in" data-qs="${i}" value="${q.score==null?'':esc(num(q.score))}" placeholder="بارم" inputmode="decimal"><button class="ic sm" data-delq="${i}" aria-label="حذف سؤال"><i data-lucide="trash-2"></i></button></div>
   ${QForm.body(q,i)}</div>`).join('')}
   <div class="mu" style="margin:4px 0 2px">افزودن سؤال:</div><div class="chips">${QT.keys.map(k=>`<button class="chip" data-addq="${k}">+ ${QT[k].s}</button>`).join('')}</div>
   <div class="xbtns"><button class="btn o" id="xbk"><i data-lucide="library"></i>از بانک سؤال</button><button class="btn o" id="xsp"><i data-lucide="percent"></i>بارم‌بندی خودکار (۲۰)</button></div>
   <button class="btn" id="xsv" style="margin-top:12px;width:100%;justify-content:center">ذخیره آزمون</button>`);
   $('.sheet-box').scrollTop=sc;
   const b=$('#sheetBody');
   b.oninput=e=>{const t=e.target,D=t.dataset;
    if(D.k)d[D.k]=D.k==='dur'?(parseInt(en(t.value))||0):t.value;
    if(D.qi!=null&&!D.act)QForm.input(d.qs[D.qi],t);
    if(D.qs!=null){d.qs[D.qs].score=t.value.trim()===''?null:(parseFloat(en(t.value).replace('٫','.'))||0);$('#xtot').textContent='جمع بارم: '+num(this.total(d))}
    };
   b.onchange=e=>{const D=e.target.dataset;
    if(D.qi!=null&&!D.act&&QForm.change(d.qs[D.qi],e.target))draw();
    if(D.k==='kind')d.kind=e.target.value};
   b.onclick=e=>{
    const ab=e.target.closest('[data-act]');if(ab&&ab.dataset.qi!=null){if(QForm.click(d.qs[ab.dataset.qi],ab))draw();return}
    const a=e.target.closest('[data-addq]'),r=e.target.closest('[data-delq]');
    if(a){d.qs.push(this.q({type:a.dataset.addq}));draw()}
    if(r){d.qs.splice(+r.dataset.delq,1);draw()}
    if(e.target.closest('#xsp')){this.spread(d);draw()}
    if(e.target.closest('#xbk'))Bank.pick(c,items=>{if(d.qs.length===1&&!d.qs[0].t.trim())d.qs=[];items.forEach(i=>d.qs.push(this.q(i)));draw()},draw);
    if(e.target.closest('#xsv')){
     if(!d.title.trim())return toast('عنوان آزمون را وارد کنید');
     if(!d.qs.length)return toast('حداقل یک سؤال اضافه کنید');
     for(let i=0;i<d.qs.length;i++){const er=QT.validate(d.qs[i]);if(er)return toast('سؤال '+fa(i+1)+': '+er)}
     if(d.qs.some(q=>!q.score))this.spread(d);
     const o={title:d.title.trim(),date:d.date||'—',dur:d.dur||45,kind:d.kind,qs:d.qs};
     if(x)Object.assign(x,o);else c.examList.push({id:NEXT_ID++,...o,graded:false});
     closeSheet();toast(x?'آزمون ذخیره شد':'آزمون ساخته شد');done&&done()}
   };icons()};
  draw();
 },
 list(c){return c.examList.map(x=>{const on=x.online&&x.online.on;
  return`<div class="card"><div class="row" style="border:0;padding:0 0 8px"><span class="rt"><span class="it"><i data-lucide="clipboard-check"></i></span><span><b>${esc(x.title)}</b><small>${esc(x.kind)} · ${esc(x.date)} · ${fa(x.qs.length)} سؤال · ${fa(x.dur)} دقیقه · بارم ${num(this.total(x))}</small></span></span><span class="badge ${x.graded?'g':'y'}">${x.graded?'ثبت شده':'در انتظار نتیجه'}</span></div>
  ${x.graded?`<p class="mu" style="margin:0 0 8px">میانگین: ${fmt(avg(c.students.map(s=>s.grades[x.title])))} · بالاترین: ${fa(Math.max(0,...c.students.map(s=>s.grades[x.title]||0)))}</p>`:''}
  <div class="xbtns"><button class="btn o" data-xpaper="${x.id}"><i data-lucide="printer"></i>برگه امتحانی</button><button class="btn o" data-xonl="${x.id}"><i data-lucide="globe"></i>آزمون آنلاین${on?' · فعال':''}</button><button class="btn o" data-xres="${x.id}"><i data-lucide="sparkles"></i>تصحیح و ثبت</button><button class="btn o" data-xedit="${x.id}"><i data-lucide="pencil"></i>ویرایش</button><button class="ic sm" data-xdel="${x.id}" aria-label="حذف آزمون"><i data-lucide="trash-2"></i></button></div></div>`}).join('')||'<p class="mu">آزمونی ثبت نشده است</p>'},
 pick(c,cb){
  if(!c.examList.length)return toast('ابتدا یک آزمون بسازید');
  if(c.examList.length===1)return cb(c.examList[0]);
  sheet('انتخاب آزمون',c.examList.map(x=>`<button class="mi" data-pe="${x.id}"><i data-lucide="clipboard-check"></i>${esc(x.title)}</button>`).join(''));
  $('#sheetBody').onclick=e=>{const b=e.target.closest('[data-pe]');if(b){closeSheet();cb(c.examList.find(x=>x.id==b.dataset.pe))}};
 },
 grade(c,x,done){
  const r=(x.online&&x.online.res)||{};
  sheet('تصحیح و ثبت — '+esc(x.title),`<p class="mu">نمرات (از ۲۰) را بررسی و در صورت نیاز ویرایش کنید.${x.online&&Object.keys(r).length?' نمرات شرکت‌کنندگان آنلاین به‌صورت خودکار آمده است.':''}</p>`+c.students.map(s=>{const o=r[s.id],v=s.grades[x.title]??(o&&Online.final(x,o)!=null?Online.final(x,o):Math.round(8+Math.random()*12));return`<div class="row"><span>${esc(s.name)}</span><input class="sc-in" data-r="${s.id}" value="${v}" inputmode="decimal"></div>`}).join('')+'<button class="btn" id="rok" style="margin-top:10px">ثبت در دفتر نمرات</button>');
  $('#rok').onclick=()=>{c.students.forEach(s=>{const v=parseFloat(en($(`[data-r="${s.id}"]`).value));if(!isNaN(v)&&v>=0&&v<=20)Grades.set(c,s,x.title,v)});x.graded=true;closeSheet();toast('نمرات ثبت شد');done&&done()};
 },
 // مدیریت کلیک‌ها برای هر جایی که فهرست آزمون‌ها نمایش داده می‌شود
 click(e,c,done){
  const g=k=>{const b=e.target.closest(`[data-${k}]`);return b&&c.examList.find(z=>z.id==b.dataset[k])};
  if(e.target.closest('[data-xnew]')){this.build(c,null,done);return true}
  let x;
  if(x=g('xpaper')){this.show(c,x,done);return true}
  if(x=g('xonl')){Online.open(c,x,done);return true}
  if(x=g('xres')){this.grade(c,x,done);return true}
  if(x=g('xedit')){this.build(c,x,done);return true}
  if(x=g('xdel')){ask('حذف «'+x.title+'»؟ نمرات ثبت‌شده در دفتر باقی می‌ماند.',()=>{c.examList=c.examList.filter(z=>z!==x);toast('آزمون حذف شد');done&&done()});return true}
  return false}
};
DB.classes.forEach(c=>c.examList.forEach(x=>Exam.norm(x)));
