// گروه‌ها (دستی + گروه‌بندی هوشمند) و دفتر کلاسی — تب‌های جدید صفحه کلاس
Class.list.splice(2,0,['groups','گروه‌ها','layers']);
Class.list.splice(6,0,['journal','دفتر کلاسی','book-open']);
function askText(title,label,val,cb){
 sheet(title,`<div class="field"><label>${label}</label><input id="at-v" value="${esc(val||'')}"></div><button class="btn" id="at-ok">ذخیره</button>`);
 const i=$('#at-v');i.focus();$('#at-ok').onclick=()=>{const v=i.value.trim();if(!v)return toast('مقدار را وارد کنید');closeSheet();cb(v)};
}
const Groups={
 av:(c,ids)=>avg(ids.map(i=>{const s=c.students.find(x=>x.id===i);return s&&sAvg(s)})),
 make(c,n,mode){
  const S=[...c.students],v=s=>sAvg(s)??0,out=Array.from({length:n},()=>[]),k=Math.ceil(S.length/n);
  if(mode==='style'){S.sort((a,b)=>a.style.localeCompare(b.style,'fa')||v(b)-v(a));S.forEach((s,i)=>out[Math.min(n-1,Math.floor(i/k))].push(s.id))}
  else if(mode==='level'){S.sort((a,b)=>v(b)-v(a));S.forEach((s,i)=>out[Math.min(n-1,Math.floor(i/k))].push(s.id))}
  else{S.sort((a,b)=>v(b)-v(a));S.forEach((s,i)=>{const r=Math.floor(i/n),j=i%n;out[r%2?n-1-j:j].push(s.id)})}
  return out.filter(g=>g.length).map((m,i)=>({id:NEXT_ID++,name:'گروه '+fa(i+1),m}));
 },
 smart(c,done){
  if(c.students.length<2)return toast('حداقل دو دانش‌آموز لازم است');
  const d={n:Math.min(3,Math.max(2,Math.round(c.students.length/4))),mode:'balanced'},modes=[['balanced','متوازن (ترکیب قوی و ضعیف)'],['level','هم‌سطح (تقویتی / پیشرفته)'],['style','هم‌سبک یادگیری']];
  let res=[];
  const draw=()=>{res=this.make(c,d.n,d.mode);
   sheet('گروه‌بندی هوشمند',`<p class="mu">بر اساس میانگین نمرات و سبک یادگیری ثبت‌شده در پروفایل دانش‌آموزان.</p>
   <div class="chips">${modes.map(m=>`<button class="chip ${d.mode===m[0]?'on':''}" data-md="${m[0]}">${m[1]}</button>`).join('')}</div>
   <div class="field"><label>تعداد گروه</label><select id="gs-n">${[2,3,4,5,6].filter(k=>k<=c.students.length).map(k=>`<option value="${k}" ${k===d.n?'selected':''}>${fa(k)}</option>`).join('')}</select></div>
   ${res.map(g=>`<div class="row"><span><b>${esc(g.name)}</b><small>${g.m.map(i=>esc(c.students.find(s=>s.id===i).name)).join('، ')}</small></span><span class="badge ${tone(this.av(c,g.m))}">${fmt(this.av(c,g.m))}</span></div>`).join('')}
   <button class="btn" id="gs-ok" style="margin-top:10px;width:100%;justify-content:center">${c.groups&&c.groups.length?'جایگزینی گروه‌های فعلی':'ثبت گروه‌ها'}</button>`);
   const b=$('#sheetBody');
   b.onclick=e=>{const m=e.target.closest('[data-md]');if(m){d.mode=m.dataset.md;draw()}if(e.target.closest('#gs-ok')){c.groups=res;closeSheet();toast('گروه‌ها ثبت شد');done&&done()}};
   b.onchange=e=>{if(e.target.id==='gs-n'){d.n=+e.target.value;draw()}};
  };
  draw();
 }
};
Class.tabs.groups=(c,b,draw)=>{
 c.groups=c.groups||[];
 const nm=id=>c.students.find(s=>s.id===id);c.groups.forEach(g=>g.m=g.m.filter(nm));
 const used=new Set(c.groups.flatMap(g=>g.m)),free=c.students.filter(s=>!used.has(s.id));
 b.innerHTML=`<div class="tools two"><button class="btn" id="gp-new"><i data-lucide="plus"></i>گروه جدید</button><button class="btn o" id="gp-smart"><i data-lucide="sparkles"></i>گروه‌بندی هوشمند</button><button class="btn o" id="gp-exp"><i data-lucide="download"></i>Excel</button></div>
 ${c.groups.map(g=>{const a=Groups.av(c,g.m);return`<div class="card"><div class="row" style="border:0;padding:0 0 8px"><span class="rt"><span class="it"><i data-lucide="layers"></i></span><span><b>${esc(g.name)}</b><small>${fa(g.m.length)} نفر</small></span></span><span><span class="badge ${tone(a)}">${fmt(a)}</span> <button class="ic sm" data-gren="${g.id}" aria-label="تغییر نام"><i data-lucide="pencil"></i></button> <button class="ic sm" data-gdel="${g.id}" aria-label="حذف گروه"><i data-lucide="trash-2"></i></button></span></div>
 <div class="tags">${g.m.map(i=>`<span class="tag">${esc(nm(i).name)}<button data-grm="${g.id}:${i}" aria-label="حذف از گروه"><i data-lucide="x"></i></button></span>`).join('')||'<span class="mu">عضوی نیست</span>'}</div></div>`}).join('')||'<p class="mu">هنوز گروهی ساخته نشده؛ دستی بسازید یا «گروه‌بندی هوشمند» را بزنید.</p>'}
 <div class="card"><h3>بدون گروه (${fa(free.length)})</h3><div class="tags">${free.map(s=>`<button class="chip" data-gadd="${s.id}">${esc(s.name)}</button>`).join('')||'<span class="mu">همه دانش‌آموزان گروه دارند</span>'}</div></div>`;
 b.onclick=e=>{
  const T=k=>e.target.closest(`[data-${k}]`);
  if(e.target.closest('#gp-new'))askText('گروه جدید','نام گروه','',v=>{c.groups.push({id:NEXT_ID++,name:v,m:[]});draw()});
  if(e.target.closest('#gp-smart'))Groups.smart(c,draw);
  if(e.target.closest('#gp-exp'))download(`groups-${c.code}.csv`,'گروه,دانش‌آموز,میانگین\n'+c.groups.flatMap(g=>g.m.map(i=>`${g.name},${nm(i).name},${sAvg(nm(i))?.toFixed(2)??''}`)).join('\n'));
  const r=T('gren');if(r){const g=c.groups.find(x=>x.id==r.dataset.gren);askText('تغییر نام گروه','نام گروه',g.name,v=>{g.name=v;draw()})}
  const d=T('gdel');if(d){const g=c.groups.find(x=>x.id==d.dataset.gdel);ask('گروه «'+g.name+'» حذف شود؟ دانش‌آموزان بدون گروه می‌شوند.',()=>{c.groups=c.groups.filter(x=>x!==g);draw()})}
  const m=T('grm');if(m){const[gi,si]=m.dataset.grm.split(':'),g=c.groups.find(x=>x.id==gi);g.m=g.m.filter(x=>x!=si);draw()}
  const a=T('gadd');if(a){if(!c.groups.length)return toast('ابتدا یک گروه بسازید');const id=+a.dataset.gadd;
   sheet('افزودن به گروه',c.groups.map(g=>`<button class="mi" data-gt="${g.id}"><i data-lucide="layers"></i>${esc(g.name)}</button>`).join(''));
   $('#sheetBody').onclick=ev=>{const k=ev.target.closest('[data-gt]');if(k){c.groups.find(g=>g.id==k.dataset.gt).m.push(id);closeSheet();draw()}}}
 };
};
const Journal={
 sts:['طبق برنامه','عقب‌تر از برنامه','جلوتر از برنامه','تشکیل نشد'],
 form(c,j,done){
  const sc=DB.schedule.find(x=>x.c===c.id),t=c.attLog.find(l=>l.date===todayStr());
  const d=j?{...j}:{id:NEXT_ID++,date:todayStr(),topic:sc?sc.topic:'',st:'طبق برنامه',sum:'',hw:'',note:'',att:t?{p:c.students.length-t.absent.length,a:t.absent.length}:null};
  sheet(j?'ویرایش جلسه':'ثبت جلسه جدید',`<div class="field"><label>تاریخ</label><input data-k="date" value="${esc(d.date)}"></div>
  <div class="field"><label>موضوع تدریس</label><input data-k="topic" value="${esc(d.topic)}"></div>
  <div class="field"><label>وضعیت نسبت به برنامه</label><select data-k="st">${this.sts.map(s=>`<option ${s===d.st?'selected':''}>${s}</option>`).join('')}</select></div>
  <div class="field"><label>خلاصه تدریس</label><textarea class="f-in" rows="3" data-k="sum">${esc(d.sum)}</textarea></div>
  <div class="field"><label>تکلیف داده‌شده</label><input data-k="hw" value="${esc(d.hw)}"></div>
  <div class="field"><label>یادداشت (مشکلات و نکات مهم)</label><input data-k="note" value="${esc(d.note)}"></div>
  ${d.att?`<p class="mu">حضور و غیاب ثبت‌شده: ${fa(d.att.p)} حاضر · ${fa(d.att.a)} غایب</p>`:''}
  ${!j?'<label class="row"><span>ثبت تکلیف در بخش تکالیف کلاس</span><input type="checkbox" id="jn-hw" checked></label>':''}
  <button class="btn" id="jn-ok" style="width:100%;justify-content:center;margin-top:8px">ذخیره</button>`);
  $('#sheetBody').oninput=$('#sheetBody').onchange=e=>{const k=e.target.dataset.k;if(k)d[k]=e.target.value};
  $('#jn-ok').onclick=()=>{
   if(!d.topic.trim())return toast('موضوع تدریس را وارد کنید');
   if(j)Object.assign(j,d);else{c.journal.unshift(d);if(d.hw.trim()&&$('#jn-hw').checked)c.homework.push({id:NEXT_ID++,title:d.hw.trim(),due:'—',subs:{}})}
   closeSheet();toast('جلسه ذخیره شد');done&&done()};
 }
};
Class.tabs.journal=(c,b,draw)=>{
 c.journal=c.journal||[];
 const ok=c.journal.filter(j=>j.st==='طبق برنامه').length;
 b.innerHTML=`<div class="kpis"><div class="kpi"><b>${fa(c.journal.length)}</b><span>جلسه ثبت‌شده</span></div><div class="kpi"><b>${c.journal.length?fa(Math.round(100*ok/c.journal.length))+'٪':'—'}</b><span>طبق برنامه</span></div><div class="kpi"><b>${fa(c.journal.filter(j=>j.hw).length)}</b><span>تکلیف داده‌شده</span></div></div>
 <div class="tools two"><button class="btn" id="jn-new"><i data-lucide="plus"></i>ثبت جلسه</button><button class="btn o" id="jn-exp"><i data-lucide="download"></i>Excel</button></div>
 ${c.journal.map(j=>`<div class="card"><div class="row" style="border:0;padding:0 0 6px"><span class="rt"><span class="it"><i data-lucide="book-open"></i></span><span><b>${esc(j.topic)}</b><small>${esc(j.date)}${j.att?` · ${fa(j.att.p)} حاضر، ${fa(j.att.a)} غایب`:''}</small></span></span><span class="badge ${j.st==='طبق برنامه'?'g':j.st==='تشکیل نشد'?'r':'y'}">${esc(j.st)}</span></div>
 ${j.sum?`<p style="margin:0 0 6px">${esc(j.sum)}</p>`:''}${j.hw?`<div class="mu">تکلیف: ${esc(j.hw)}</div>`:''}${j.note?`<div class="mu">یادداشت: ${esc(j.note)}</div>`:''}
 <div class="xbtns" style="margin-top:8px"><button class="btn o" data-jed="${j.id}"><i data-lucide="pencil"></i>ویرایش</button><button class="ic sm" data-jdel="${j.id}" aria-label="حذف"><i data-lucide="trash-2"></i></button></div></div>`).join('')||'<p class="mu">هنوز جلسه‌ای در دفتر ثبت نشده است.</p>'}`;
 b.onclick=e=>{
  const T=k=>e.target.closest(`[data-${k}]`);
  if(e.target.closest('#jn-new'))Journal.form(c,null,draw);
  const a=T('jed');if(a)Journal.form(c,c.journal.find(x=>x.id==a.dataset.jed),draw);
  const r=T('jdel');if(r)ask('این جلسه از دفتر حذف شود؟',()=>{c.journal=c.journal.filter(x=>x.id!=r.dataset.jdel);draw()});
  if(e.target.closest('#jn-exp'))download(`journal-${c.code}.csv`,'تاریخ,موضوع,وضعیت,خلاصه,تکلیف\n'+c.journal.map(j=>[j.date,j.topic,j.st,j.sum,j.hw].map(x=>'"'+String(x||'').replace(/"/g,'""')+'"').join(',')).join('\n'));
 };
};
