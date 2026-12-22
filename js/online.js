// آزمون آنلاین: تنظیمات، لینک اشتراک، پیش‌نمایش از دید دانش‌آموز، نتایج و ثبت در دفتر نمرات
// (در نسخه واقعی، لینک دانش‌آموز و ذخیره پاسخ‌ها توسط بک‌اند انجام می‌شود)
const Online={
 code:()=>Math.random().toString(36).slice(2,8).toUpperCase(),
 url:o=>'https://mentora.app/exam/'+o.code,
 ensure(x){return x.online=x.online||{on:false,code:this.code(),dur:x.dur,res:{}}},
 hasDesc:x=>x.qs.some(q=>!QT.auto(q)),
 mcqScore:(x,a)=>x.qs.reduce((n,q,i)=>n+(QT.auto(q)&&a[i]===QT.right(q)?+q.score||0:0),0),
 autoMax:x=>x.qs.filter(q=>QT.auto(q)).reduce((n,q)=>n+(+q.score||0),0),
 descMax:x=>x.qs.filter(q=>!QT.auto(q)).reduce((n,q)=>n+(+q.score||0),0),
 // نمره نهایی از ۲۰؛ تا زمانی که بخش تشریحی تصحیح نشده null است
 final(x,r){if(this.hasDesc(x)&&r.desc==null)return null;const t=Exam.total(x)||1;return Math.round(((r.mcq||0)+(r.desc||0))/t*20*100)/100},
 sim(c,x){const o=this.ensure(x);let n=0;
  c.students.forEach(s=>{if(o.res[s.id])return;const p=Math.min(.95,Math.max(.2,(sAvg(s)||12)/20)),a={};
   x.qs.forEach((q,i)=>{if(q.type==='mcq')a[i]=Math.random()<p?q.ans:(q.ans+1+Math.floor(Math.random()*3))%4;else if(q.type==='tf')a[i]=Math.random()<p?QT.right(q):1-QT.right(q)});
   o.res[s.id]={a,mcq:this.mcqScore(x,a),desc:null,at:'اکنون'};n++});
  return n},
 open(c,x,done){
  const o=this.ensure(x),dm=this.hasDesc(x);
  const draw=()=>{
   const sc=($('.sheet-box')||{}).scrollTop||0,rows=c.students.map(s=>{const r=o.res[s.id],f=r?this.final(x,r):null;
    return`<div class="row"><span>${esc(s.name)}<small>${!r?'شرکت نکرده':`خودکار: ${num(r.mcq)} از ${num(this.autoMax(x))}${dm?' · تصحیح دستی: '+(r.desc==null?'در انتظار تصحیح':num(r.desc)):''}`}</small></span>
    ${!r?'<span class="badge">—</span>':`<span class="inline" style="gap:6px">${dm?`<input class="sc-in" data-od="${s.id}" placeholder="دستی" value="${r.desc==null?'':r.desc}" inputmode="decimal" title="نمره بخش دستی (از ${num(this.descMax(x))})">`:''}<span class="badge ${f==null?'y':tone(f)}">${f==null?'؟':fmt(f)}</span></span>`}</div>`}).join('');
   const done_=Object.keys(o.res).length;
   sheet('آزمون آنلاین — '+esc(x.title),`<div class="card" style="box-shadow:none"><div class="row" style="border:0"><span>وضعیت آزمون</span><span class="badge ${o.on?'g':''}">${o.on?'فعال — دانش‌آموزان می‌توانند شرکت کنند':'بسته'}</span></div>
   <div class="field"><label>مدت پاسخگویی (دقیقه)</label><input id="ol-d" inputmode="numeric" value="${fa(o.dur)}"></div>
   <div class="row" style="border:0"><span class="code" id="ol-u">${this.url(o)}</span><button class="btn o" id="ol-cp"><i data-lucide="copy"></i>کپی</button></div>
   <p class="mu" style="margin:4px 0 10px">کد ورود به آزمون: <span class="code">${o.code}</span></p>
   <div class="xbtns"><button class="btn" id="ol-t">${o.on?'بستن آزمون':'فعال‌سازی آزمون'}</button><button class="btn o" id="ol-tg"><i data-lucide="send"></i>ارسال به گروه تلگرام</button><button class="btn o" id="ol-pv"><i data-lucide="eye"></i>پیش‌نمایش دانش‌آموز</button></div></div>
   <div class="row" style="border:0"><b>نتایج (${fa(done_)} از ${fa(c.students.length)})</b><button class="btn o" id="ol-sim"><i data-lucide="users"></i>شبیه‌سازی شرکت (آزمایشی)</button></div>${rows}
   <button class="btn" id="ol-reg" style="margin-top:10px;width:100%;justify-content:center"><i data-lucide="check-check"></i>ثبت نمرات در دفتر نمرات</button>`);
   $('.sheet-box').scrollTop=sc;icons();
   const b=$('#sheetBody');
   b.onchange=e=>{
    if(e.target.id==='ol-d'){const v=parseInt(en(e.target.value));if(v>0){o.dur=v}else toast('مدت معتبر نیست')}
    const id=e.target.dataset.od;if(id){const v=parseFloat(en(e.target.value).replace('٫','.')),m=this.descMax(x);
     if(e.target.value.trim()===''){o.res[id].desc=null}else if(isNaN(v)||v<0||v>m)return toast('نمره تشریحی باید بین ۰ و '+num(m)+' باشد');else o.res[id].desc=v;draw()}};
   b.onclick=e=>{
    if(e.target.closest('#ol-cp')){navigator.clipboard&&navigator.clipboard.writeText(this.url(o));toast('لینک کپی شد')}
    if(e.target.closest('#ol-t')){o.on=!o.on;toast(o.on?'آزمون فعال شد':'آزمون بسته شد');done&&done();draw()}
    if(e.target.closest('#ol-tg')){c.tgLog.unshift('آزمون آنلاین «'+x.title+'»: '+this.url(o));toast('لینک در گروه تلگرام ارسال شد (شبیه‌سازی)')}
    if(e.target.closest('#ol-pv')){closeSheet();this.play(c,x)}
    if(e.target.closest('#ol-sim')){toast(fa(this.sim(c,x))+' دانش‌آموز شرکت کردند (آزمایشی)');draw()}
    if(e.target.closest('#ol-reg')){let n=0;c.students.forEach(s=>{const r=o.res[s.id],f=r&&this.final(x,r);if(f!=null){Grades.set(c,s,x.title,f);n++}});
     if(!n)return toast('نتیجه نهایی‌ای برای ثبت وجود ندارد'+(dm?' (ابتدا بخش تشریحی را تصحیح کنید)':''));x.graded=true;toast(fa(n)+' نمره در دفتر ثبت شد');done&&done()}
   };
  };
  draw();
 },
 // کادر پاسخ هر نوع سؤال در نمای دانش‌آموز
 field(q,i){
  if(q.type==='mcq')return q.opts.map((p,k)=>`<label class="opt" data-o="${i}:${k}"><input type="radio" name="q${i}" value="${k}"><span>${Exam.L[k]}) ${esc(p)}</span></label>`).join('');
  if(q.type==='tf')return [[1,'صحیح'],[0,'غلط']].map(([k,l])=>`<label class="opt" data-o="${i}:${k}"><input type="radio" name="q${i}" value="${k}"><span>${l}</span></label>`).join('');
  if(q.type==='blank'||q.type==='short')return `<input class="f-in" data-ta="${i}" placeholder="پاسخ..." style="margin-top:8px">`;
  if(q.type==='match'){const m=QT.mview(QT.norm(q));return `<div style="margin-top:8px">${m.A.map(a=>`<div class="row"><span>${fa(a.n)}) ${esc(a.t)}</span><select class="f-in" data-ta="${i}:${a.n}" style="width:auto"><option value="">—</option>${m.B.map(b=>`<option>${b.l}) ${esc(b.t)}</option>`).join('')}</select></div>`).join('')}</div>`}
  if(q.type==='draw')return `<p class="mu" style="margin:6px 0">شکل را روی کاغذ رسم کنید و برای دبیر بفرستید؛ توضیح کوتاه هم می‌توانید بنویسید.</p><textarea class="f-in" rows="3" data-ta="${i}" placeholder="توضیح..."></textarea>`;
  return `<textarea class="f-in" rows="${Math.max(3,Math.min(12,QT.norm(q).lines))}" data-ta="${i}" placeholder="پاسخ خود را بنویسید..." style="margin-top:8px"></textarea>`},
 // نمای دانش‌آموز (پیش‌نمایش دبیر)
 play(c,x){
  const o=this.ensure(x);let left=(+o.dur||x.dur)*60,submitted=false;
  document.getElementById('player')?.remove();
  const w=document.createElement('div');w.className='player';w.id='player';
  const mm=s=>fa(String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'));
  w.innerHTML=`<div class="pl-in"><div class="pl-h"><button class="ic" id="pl-x" aria-label="خروج"><i data-lucide="x"></i></button><b style="flex:1">${esc(x.title)}</b><span class="pl-t" id="pl-t">${mm(left)}</span></div>
  <div class="sv-note">حالت پیش‌نمایش — همان چیزی که دانش‌آموز می‌بیند؛ نتیجه ثبت نمی‌شود.</div>
  <div id="pl-b">${x.qs.map((q,i)=>`<div class="card"><div class="row" style="border:0;padding:0 0 6px"><b>سؤال ${fa(i+1)}</b><span class="badge">${num(q.score)} نمره</span></div><div>${esc(q.t)}</div>
  ${this.field(q,i)}</div>`).join('')}
  <button class="btn" id="pl-s" style="width:100%;justify-content:center">پایان و ارسال پاسخ‌ها</button></div></div>`;
  document.body.appendChild(w);icons();
  const stop=()=>clearInterval(tm),close=()=>{stop();w.remove()};
  const submit=auto=>{
   if(submitted)return;submitted=true;stop();
   const a={};x.qs.forEach((q,i)=>{if(QT.auto(q)){const r=w.querySelector(`input[name="q${i}"]:checked`);a[i]=r?+r.value:null}});
   const sc=this.mcqScore(x,a),mx=this.autoMax(x);
   $$('.opt',w).forEach(l=>{const[i,k]=l.dataset.o.split(':').map(Number),q=x.qs[i];l.classList.toggle('ok',k===QT.right(q));l.classList.toggle('bad',a[i]===k&&k!==QT.right(q));l.querySelector('input').disabled=true});
   $$('textarea,input.f-in,select',w).forEach(t=>t.disabled=true);$('#pl-s').remove();
   $('#pl-b').insertAdjacentHTML('afterbegin',`<div class="card"><h3>${auto?'زمان تمام شد — ':''}پاسخ‌ها ارسال شد</h3><p style="margin:0">نمره بخش خودکار: <b>${num(sc)}</b> از ${num(mx)}${this.hasDesc(x)?'<br>بقیه سؤال‌ها پس از تصحیح دبیر اعلام می‌شود.':''}</p></div>`);
   w.scrollTop=0;};
  const tm=setInterval(()=>{left--;const t=$('#pl-t',w);if(t){t.textContent=mm(Math.max(0,left));t.classList.toggle('low',left<60)}if(left<=0)submit(true)},1000);
  w.onclick=e=>{
   if(e.target.closest('#pl-x')){if(submitted)close();else ask('از آزمون خارج می‌شوید؟',close,{ok:'خروج'})}
   if(e.target.closest('#pl-s'))submit(false);
  };
 }
};
