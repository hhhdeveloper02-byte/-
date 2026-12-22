// بازخورد ناشناس دانش‌آموزان درباره کلاس (تب «بازخورد» در ارتباطات)
// در نسخه واقعی، لینک فرم و ذخیره پاسخ‌ها توسط بک‌اند انجام می‌شود
const Feed={
 cid:null,only:false,
 cats:[['clr','وضوح تدریس'],['spd','سرعت تدریس'],['hw','حجم و کیفیت تکالیف'],['env','فضای کلاس']],
 code:()=>Math.random().toString(36).slice(2,8).toUpperCase(),
 get(c){return c.fb=c.fb||{on:true,code:this.code(),items:[]}},
 rate:i=>(i.r.clr+i.r.spd+i.r.hw+i.r.env)/4,
 stars:v=>'★'.repeat(Math.round(v))+'☆'.repeat(5-Math.round(v)),
 html(){
  if(!DB.classes.length)return'<p class="mu">ابتدا یک کلاس بسازید.</p>';
  if(!cls(this.cid))this.cid=DB.classes[0].id;
  const c=cls(this.cid),f=this.get(c),L=f.items.filter(i=>!this.only||!i.re),n=f.items.length,m=n?avg(f.items.map(i=>this.rate(i))):null,un=f.items.filter(i=>!i.re).length;
  return`<div class="chips">${DB.classes.map(x=>`<button class="chip ${x.id==c.id?'on':''}" data-fc="${x.id}">${esc(x.name)}</button>`).join('')}</div>
  <div class="kpis"><div class="kpi"><b>${fa(n)}</b><span>بازخورد</span></div><div class="kpi"><b>${m==null?'—':fa(m.toFixed(1))+' از ۵'}</b><span>میانگین امتیاز</span></div><div class="kpi"><b>${fa(un)}</b><span>بدون پاسخ</span></div></div>
  <div class="card"><div class="row" style="border:0;padding:0 0 6px"><span><b>فرم بازخورد ناشناس</b><small>هویت دانش‌آموز ثبت نمی‌شود</small></span><span class="badge ${f.on?'g':''}">${f.on?'باز':'بسته'}</span></div>
  <div class="row" style="border:0"><span class="code">https://mentora.app/feedback/${f.code}</span><button class="btn o" data-fcp="1"><i data-lucide="copy"></i>کپی</button></div>
  <div class="xbtns"><button class="btn" data-fon="1">${f.on?'بستن فرم':'باز کردن فرم'}</button><button class="btn o" data-fpv="1"><i data-lucide="eye"></i>پیش‌نمایش دانش‌آموز</button><button class="btn o" data-ftg="1"><i data-lucide="send"></i>ارسال به گروه تلگرام</button></div></div>
  ${n?`<div class="card"><h3>میانگین هر محور</h3>${this.cats.map(k=>{const v=avg(f.items.map(i=>i.r[k[0]]));return`<div class="row" style="display:block"><div style="display:flex;justify-content:space-between"><span>${k[1]}</span><span class="badge ${v>=4?'g':v>=3?'y':'r'}">${fa(v.toFixed(1))}</span></div><div class="bar"><i style="width:${v*20}%"></i></div></div>`}).join('')}</div>`:''}
  <div class="sec"><h2>بازخوردهای دریافتی</h2><button class="chip ${this.only?'on':''}" data-fonly="1">فقط بدون پاسخ</button></div>
  ${L.map(i=>`<div class="card"><div class="row" style="border:0;padding:0 0 6px"><span class="stars">${this.stars(this.rate(i))}</span><span class="mu">${i.d} · ناشناس</span></div><p style="margin:0 0 8px">${esc(i.t||'بدون توضیح متنی')}</p>
  ${i.re?`<div class="sv-note">پاسخ شما: ${esc(i.re)}</div>`:`<div class="inline"><input data-fri="${i.id}" placeholder="پاسخ به کلاس..."><button class="btn o" data-fre="${i.id}" aria-label="ارسال پاسخ"><i data-lucide="send"></i></button></div>`}
  <div class="xbtns" style="margin-top:8px"><button class="ic sm" data-fdel="${i.id}" aria-label="حذف"><i data-lucide="trash-2"></i></button></div></div>`).join('')||'<p class="mu">بازخوردی وجود ندارد.</p>'}`;
 },
 click(e,draw){
  const T=k=>e.target.closest(`[data-${k}]`);
  const x=T('fc');if(x){this.cid=+x.dataset.fc;draw();return true}
  const c=cls(this.cid);if(!c||Comm.tab!=='f')return false;
  const f=this.get(c);
  if(T('fonly')){this.only=!this.only;draw();return true}
  if(T('fon')){f.on=!f.on;toast(f.on?'فرم باز شد':'فرم بسته شد');draw();return true}
  if(T('fcp')){navigator.clipboard&&navigator.clipboard.writeText('https://mentora.app/feedback/'+f.code);toast('لینک کپی شد');return true}
  if(T('ftg')){c.tgLog.unshift('فرم بازخورد ناشناس کلاس: https://mentora.app/feedback/'+f.code);toast('لینک در گروه تلگرام ارسال شد (شبیه‌سازی)');return true}
  if(T('fpv')){this.preview(c,draw);return true}
  const re=T('fre');if(re){const v=$(`[data-fri="${re.dataset.fre}"]`).value.trim();if(!v){toast('متن پاسخ را بنویسید');return true}f.items.find(i=>i.id==re.dataset.fre).re=v;draw();toast('پاسخ برای کلاس ثبت شد');return true}
  const dl=T('fdel');if(dl){ask('این بازخورد حذف شود؟',()=>{f.items=f.items.filter(i=>i.id!=dl.dataset.fdel);draw()});return true}
  return false;
 },
 preview(c,done){
  const f=this.get(c),d={clr:0,spd:0,hw:0,env:0,t:''};
  if(!f.on)return sheet('پیش‌نمایش فرم','<p class="mu">فرم بازخورد بسته است و دانش‌آموزان نمی‌توانند ارسال کنند. ابتدا فرم را باز کنید.</p>');
  const draw=()=>{
   sheet('بازخورد ناشناس — '+esc(c.name),`<p class="mu">نظر شما بدون نام ثبت می‌شود و فقط دبیر آن را می‌بیند.</p>
   ${this.cats.map(k=>`<div class="field"><label>${k[1]}</label><div class="chips">${[1,2,3,4,5].map(v=>`<button class="chip ${d[k[0]]===v?'on':''}" data-rv="${k[0]}:${v}">${fa(v)}</button>`).join('')}</div></div>`).join('')}
   <div class="field"><label>توضیح (اختیاری)</label><textarea class="f-in" rows="3" id="fb-t">${esc(d.t)}</textarea></div>
   <button class="btn" id="fb-ok" style="width:100%;justify-content:center">ارسال ناشناس</button>`);
   const b=$('#sheetBody');
   b.oninput=e=>{if(e.target.id==='fb-t')d.t=e.target.value};
   b.onclick=e=>{
    const r=e.target.closest('[data-rv]');if(r){const[k,v]=r.dataset.rv.split(':');d[k]=+v;draw()}
    if(e.target.closest('#fb-ok')){
     if(this.cats.some(k=>!d[k[0]]))return toast('همه محورها را امتیاز دهید');
     f.items.unshift({id:NEXT_ID++,d:'اکنون',r:{clr:d.clr,spd:d.spd,hw:d.hw,env:d.env},t:d.t.trim(),re:''});
     closeSheet();toast('بازخورد ثبت شد');done&&done()}
   };icons()};
  draw();
 }
};
// نمونه آزمایشی
DB.classes.forEach((c,k)=>{if(k<2)Feed.get(c).items.push(
 {id:NEXT_ID++,d:'دیروز',r:{clr:4,spd:3,hw:2,env:5},t:'توضیحات کلاس واضح است ولی حجم تکالیف کمی زیاد است.',re:''},
 {id:NEXT_ID++,d:'۲ روز پیش',r:{clr:5,spd:4,hw:4,env:5},t:'ممنون از مثال‌هایی که حل می‌کنید؛ کاش وقت بیشتری برای تمرین در کلاس باشد.',re:''})});
