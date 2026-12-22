// درخواست دبیر ← تأیید مدیر مدرسه
// دبیر خودش نمی‌تواند کلاس بسازد/حذف کند یا دانش‌آموز اضافه، ویرایش و حذف کند؛ فقط «درخواست» ثبت می‌کند
// و پس از تأیید مدیر مدرسه، تغییر اعمال می‌شود. (نسخه آزمایشی: در مرورگر؛ نسخه واقعی ← بک‌اند + RBAC)
const PK={class_add:'ایجاد کلاس جدید',class_del:'حذف کلاس',stu_add:'افزودن دانش‌آموز',stu_edit:'ویرایش اطلاعات دانش‌آموز',stu_del:'حذف دانش‌آموز',access:'ارتقای سطح دسترسی'};
const Perm={
 K:'mentora-reqs',
 all(){try{return JSON.parse(localStorage.getItem(this.K)||'[]')}catch(e){return[]}},
 save(a){try{localStorage.setItem(this.K,JSON.stringify(a))}catch(e){toast('حافظه مرورگر پر است')}},
 mine(){return this.all().filter(r=>r.by===DB.teacher.nid&&!r.hid)},
 // حذف درخواست از فهرست دبیر: در انتظار ← لغو کامل؛ تأییدشده/ردشده ← فقط از فهرست دبیر پنهان می‌شود (برای مدیر و بازسازی داده‌ها می‌ماند)
 del(id){const a=this.all(),r=a.find(x=>x.id===id&&x.by===DB.teacher.nid);if(!r)return false;
  if(r.st==='pending')this.save(a.filter(x=>x!==r));else{r.hid=true;this.save(a)}return true},
 clearDone(){const a=this.all();a.forEach(r=>{if(r.by===DB.teacher.nid&&r.st!=='pending')r.hid=true});this.save(a)},
 pending(school){return this.all().filter(r=>r.st==='pending'&&(!school||r.school===school)).length},
 has(key){return this.all().some(r=>r.st==='pending'&&r.key===key)},
 // ثبت درخواست دبیر
 ask(kind,data,label,key){
  if(key&&this.has(key)){toast('برای این مورد قبلاً درخواست ثبت شده و منتظر تأیید مدیر است');return false}
  const t=DB.teacher,a=this.all();
  a.push({id:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),kind,label,data,key:key||'',by:t.nid,byName:t.name,school:t.school,st:'pending',at:todayStr()});
  this.save(a);toast('درخواست برای مدیر مدرسه ارسال شد؛ پس از تأیید اعمال می‌شود');return true},
 // اعمال تغییر (پس از تأیید مدیر؛ همچنین هنگام بارگذاری برای بازسازی داده‌های تأییدشده)
 apply(r){
  const d=r.data,c=d.cid!=null?cls(d.cid):null;
  if(r.kind==='class_add'){
   if(DB.classes.some(x=>x.id===d.id))return;
   const n={id:d.id,name:d.name,code:d.code,exams:[],students:[]};DB.classes.push(n);initClass(n);
   n.dev={online:false,last:'—',fw:'1.2.0',rssi:0};n.tgLog=[]}
  else if(r.kind==='class_del'){if(!c)return;DB.classes=DB.classes.filter(x=>x!==c);DB.schedule=DB.schedule.filter(x=>x.c!==c.id);if(window.Grades)Grades.cid=null}
  else if(r.kind==='stu_add'){if(!c||c.students.some(s=>s.id===d.sid))return;const s={id:d.sid,name:d.name,grades:{}};initStudent(s);if(d.nid)s.nid=d.nid;c.students.push(s)}
  else if(r.kind==='stu_del'){if(c)c.students=c.students.filter(s=>s.id!==d.sid)}
  else if(r.kind==='access'){try{localStorage.setItem('mentora-access:'+r.by,d.level)}catch(e){}}
  else if(r.kind==='stu_edit'){const s=c&&c.students.find(x=>x.id===d.sid);if(!s)return;const h=d.ch;
   if(h.name)s.name=h.name;s.nid=h.nid;s.phone=h.phone;s.parent={name:h.pn,phone:h.pp}}},
 // شناسه‌ها هنگام تأیید یک‌بار تعیین و ذخیره می‌شوند تا بعد از بارگذاری مجدد ثابت بمانند
 approve(id,by){
  const a=this.all(),r=a.find(x=>x.id===id);if(!r||r.st!=='pending')return;
  if(r.kind==='class_add'){
   if(DB.classes.some(c=>c.code===r.data.code)){toast('کلاسی با این کد وجود دارد؛ درخواست را رد کنید');return}
   r.data.id=NEXT_ID++}
  if(r.kind==='stu_add')r.data.sid=NEXT_ID++;
  r.st='approved';r.ap=Date.now();r.res=by;this.apply(r);this.save(a);return r},
 reject(id,note,by){const a=this.all(),r=a.find(x=>x.id===id);if(!r||r.st!=='pending')return;r.st='rejected';r.note=note||'';r.res=by;r.ap=Date.now();this.save(a)},
 // ثبت مستقیم توسط مدیر (بدون درخواست دبیر)
 direct(kind,data,label,u){const a=this.all();const r={id:'r'+Date.now().toString(36),kind,label,data,key:'',by:u.id,byName:u.name,school:u.school,st:'approved',at:todayStr(),ap:Date.now(),res:u.name,direct:true};
  if(kind==='class_add')r.data.id=NEXT_ID++;a.push(r);this.apply(r);this.save(a)},
 replay(){const a=this.all().filter(r=>r.st==='approved').sort((x,y)=>(x.ap||0)-(y.ap||0));
  let mx=0;a.forEach(r=>{[r.data.id,r.data.sid].forEach(v=>{if(typeof v==='number')mx=Math.max(mx,v)})});NEXT_ID=Math.max(NEXT_ID,mx+1);
  a.forEach(r=>{try{this.apply(r)}catch(e){}})},
 badge:r=>r.st==='pending'?'<span class="badge y">در انتظار تأیید مدیر</span>':r.st==='approved'?'<span class="badge g">تأیید شد</span>':'<span class="badge r">رد شد</span>',
 // ———— نمای دبیر ————
 newClass(){
  sheet('درخواست ایجاد کلاس جدید',`<p class="mu">کلاس جدید را فقط مدیر مدرسه می‌تواند ثبت کند. مشخصات را بنویسید تا برای مدیر ارسال شود.</p>
  <div class="field"><label>نام کلاس</label><input id="rc-n" placeholder="مثلاً ریاضی یازدهم الف"></div>
  <div class="field"><label>کد اختصاصی کلاس</label><input id="rc-c" style="direction:ltr" placeholder="MTH-11A"></div>
  <button class="btn" id="rc-s" style="width:100%;justify-content:center"><i data-lucide="send"></i>ارسال درخواست به مدیر</button>`);
  $('#rc-s').onclick=()=>{const n=$('#rc-n').value.trim(),k=$('#rc-c').value.trim().toUpperCase();
   if(!n||!k)return toast('نام و کد را وارد کنید');
   if(DB.classes.some(c=>c.code===k)||this.all().some(r=>r.st==='pending'&&r.kind==='class_add'&&r.data.code===k))return toast('این کد قبلاً استفاده شده یا درخواست آن ثبت شده است');
   if(this.ask('class_add',{name:n,code:k},`ایجاد کلاس «${n}» (کد ${k})`,'ca:'+k)){closeSheet();if(App.cur==='classes')App.go('classes',null,'back');else if(App.cur==='myreqs')App.go('myreqs',null,'back')}}},
 delClass(c){
  ask('درخواست حذف کلاس «'+c.name+'» با همه دانش‌آموزان، نمرات و تکالیف آن برای مدیر مدرسه ارسال شود؟',()=>this.ask('class_del',{cid:c.id},`حذف کلاس «${c.name}» (${fa(c.students.length)} دانش‌آموز)`,'cd:'+c.id),{ok:'ارسال درخواست'})},
 addStudent(c,name){return this.ask('stu_add',{cid:c.id,name},`افزودن «${name}» به ${c.name}`,'sa:'+c.id+':'+name)},
 delStudent(c,s,done){ask('درخواست حذف «'+s.name+'» برای مدیر مدرسه ارسال شود؟',()=>{if(this.ask('stu_del',{cid:c.id,sid:s.id},`حذف «${s.name}» از ${c.name}`,'sd:'+s.id)&&done)done()},{ok:'ارسال درخواست'})},
 editStudent(c,s,ch){return this.ask('stu_edit',{cid:c.id,sid:s.id,ch},`ویرایش اطلاعات «${s.name}»`,'se:'+s.id)},
 card(L,title){return`<div class="card"><h3>${title||'درخواست‌های من از مدیر'}${L.some(r=>r.st!=='pending')?'<button class="btn o rq-clr" data-rclr="1"><i data-lucide="eraser"></i>پاک کردن تاریخچه</button>':''}</h3>${L.map(r=>`<div class="row"><span>${esc(r.label)}<small>${PK[r.kind]} · ${r.at}${r.st==='rejected'&&r.note?' · دلیل: '+esc(r.note):''}</small></span><span class="inline" style="gap:8px">${this.badge(r)}<button class="ic sm rq-x" data-rdel="${r.id}" aria-label="${r.st==='pending'?'لغو درخواست':'پاک کردن درخواست'}"><i data-lucide="trash-2"></i></button></span></div>`).join('')||'<p class="mu">درخواستی ثبت نشده است.</p>'}</div>`}
};
Perm.replay();
Views.myreqs=el=>{
 const L=Perm.mine().slice().reverse();
 el.innerHTML=`<div class="sec"><h2>درخواست‌های من</h2></div><p class="mu">ایجاد/حذف کلاس و افزودن، ویرایش یا حذف دانش‌آموز پس از تأیید مدیر مدرسه انجام می‌شود.</p>`+Perm.card(L,'همه درخواست‌ها')};

// ———— نمای مدیر مدرسه ————
PANELS.school.tabs.push(['reqs','درخواست‌ها','inbox',['بررسی درخواست‌های دبیران','تأیید یا رد ساخت کلاس','تأیید یا رد افزودن، ویرایش و حذف دانش‌آموز','ایجاد مستقیم کلاس توسط مدیر']]);
DRW.school.groups[0][1].unshift(['reqs','','درخواست‌های دبیران']);
SV.cats.school.unshift(['reqs','درخواست دبیران','inbox']);
SV.items.school.unshift(['reqs','inbox','درخواست‌های در انتظار','reqs',''],['reqs','school','ایجاد کلاس جدید (مدیر)','reqs','ایجاد کلاس جدید'],['reqs','history','سابقه درخواست‌ها','reqs','سابقه']);
R.school.reqs=(el,u)=>Page(el,()=>{
 const A=Perm.all().filter(r=>r.school===u.school),P=A.filter(r=>r.st==='pending').reverse(),H=A.filter(r=>r.st!=='pending').reverse().slice(0,15);
 const det=r=>{const d=r.data;if(r.kind==='access')return `<small>سطح درخواستی: ${esc({basic:'دبیر پایه',standard:'دبیر استاندارد',full:'دسترسی کامل'}[d.level]||d.level)}${d.why?' · '+esc(d.why):''}</small>`;if(r.kind==='stu_edit')return `<small>کد ملی ${esc(d.ch.nid||'—')} · تلفن ${esc(d.ch.phone||'—')} · والد ${esc(d.ch.pn||'—')} ${esc(d.ch.pp||'')}</small>`;return''};
 return{html:HD('درخواست‌های دبیران')+C('در انتظار تأیید ('+fa(P.length)+')',P.map(r=>`<div class="row" style="align-items:flex-start"><span>${esc(r.label)}<small>${PK[r.kind]} · ${esc(r.byName)} · ${r.at}</small>${det(r)}</span><span class="inline" style="gap:6px"><button class="btn" data-ok="${r.id}">تأیید</button><button class="btn o" data-no="${r.id}">رد</button></span></div>`).join('')||EMP('درخواستی در انتظار نیست'))+
 C('ایجاد کلاس جدید',`<p class="mu">مدیر مدرسه می‌تواند مستقیم کلاس ثبت کند.</p><div class="field"><label>نام کلاس</label><input class="f-in" id="ac-n"></div><div class="field"><label>کد اختصاصی کلاس</label><input class="f-in" id="ac-c" style="direction:ltr"></div><button class="btn" id="ac-s"><i data-lucide="plus"></i>ایجاد کلاس</button>`)+
 C('سابقه',H.map(r=>RW(`${esc(r.label)}<small>${r.direct?'ثبت مستقیم مدیر':esc(r.byName)} · ${r.at}${r.note?' · دلیل: '+esc(r.note):''}</small>`,Perm.badge(r))).join('')||EMP('—')),
 on(e,d){const ok=e.target.closest('[data-ok]'),no=e.target.closest('[data-no]');
  if(ok){if(Perm.approve(ok.dataset.ok,u.name)){toast('تأیید شد و اعمال گردید');d()}}
  if(no)askInput('دلیل رد (اختیاری)',n=>{Perm.reject(no.dataset.no,n.trim(),u.name);toast('درخواست رد شد');d()},{ok:'رد درخواست',ph:'دلیل...'});
  if(e.target.closest('#ac-s')){const n=V('ac-n'),k=V('ac-c').toUpperCase();if(!n||!k)return toast('نام و کد را وارد کنید');if(DB.classes.some(c=>c.code===k))return toast('این کد قبلاً استفاده شده');
   Perm.direct('class_add',{name:n,code:k},`ایجاد کلاس «${n}» (کد ${k})`,u);toast('کلاس ایجاد شد');d()}}}});
// نشان تعداد درخواست‌ها در منوی همبرگری و داشبورد مدیر
(od=>{Panel.drawer=function(open){
 if(open&&this.key==='school'){const u=Auth.me(),b=$('#drw [data-t="reqs"]');if(b&&u){const n=Perm.pending(u.school);const o=b.querySelector('.cnt');if(o)o.remove();if(n)b.insertAdjacentHTML('beforeend',`<span class="badge r cnt" style="margin-inline-start:auto">${fa(n)}</span>`)}}
 return od.call(this,open)}})(Panel.drawer);
(od=>{R.school.dash=(el,u)=>{od(el,u);const n=Perm.pending(u.school);
 if(n)el.insertAdjacentHTML('afterbegin',`<button class="card" data-go="pn" data-p="reqs" style="width:100%;text-align:right;border-color:var(--rose-d)"><div class="row" style="border:0;padding:0"><span><b>${fa(n)} درخواست از دبیران منتظر تأیید شماست</b><small>ایجاد کلاس و افزودن، ویرایش یا حذف دانش‌آموز</small></span><i data-lucide="chevron-left"></i></div></button>`);icons()}})(R.school.dash);

// حذف درخواست‌ها (دبیر) — در همه جاهایی که فهرست درخواست‌ها نمایش داده می‌شود
document.addEventListener('click',e=>{
 const x=e.target.closest('[data-rdel]'),c=e.target.closest('[data-rclr]');if(!x&&!c)return;
 const redraw=()=>{if(App.cur==='class'||App.cur==='classes'||App.cur==='myreqs')App.go(App.cur,App.param,'back');icons()};
 if(x){const r=Perm.all().find(q=>q.id===x.dataset.rdel);if(!r)return;
  ask(r.st==='pending'?'این درخواست لغو و پاک شود؟ مدیر دیگر آن را نمی‌بیند.':'این درخواست از فهرست شما پاک شود؟',()=>{if(Perm.del(r.id)){toast(r.st==='pending'?'درخواست لغو شد':'درخواست پاک شد');redraw()}})}
 else ask('همه درخواست‌های بررسی‌شده (تأیید یا رد شده) از فهرست شما پاک شود؟ درخواست‌های در انتظار می‌مانند.',()=>{Perm.clearDone();toast('تاریخچه پاک شد');redraw()})
});
