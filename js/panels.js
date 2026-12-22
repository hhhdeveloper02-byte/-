// پنل‌های دانش‌آموز، والدین، مدیر مدرسه و مدیر کل — هر امکان یک ردیف قابل‌باز‌شدن است؛ ثبت‌ها per-user در مرورگر ذخیره می‌شوند.
const REC=/^(ثبت|ارسال|بارگذاری|ایجاد|تعیین|عضویت|شرکت|تقسیم|تکمیل|افزودن|تأیید|مسدود|ویرایش|اتصال)/;
const PANELS={
student:{title:'پنل دانش‌آموز',tabs:[
 ['dash','خانه','house',['داشبورد اختصاصی','نمایش میزان پیشرفت تحصیلی','نمایش درصد پیشرفت','نمایش فعالیت‌های اخیر','نمایش برنامه روزانه','نمایش تکالیف باقیمانده','نمایش آزمون‌های پیشرو','نمایش ساعت مطالعه','نمایش بازخوردهای دبیر','دریافت اعلان‌ها']],
 ['lessons','درس‌ها','book-open',['مشاهده درس‌ها','مشاهده محتوای آموزشی','مشاهده وضعیت هر درس','دسترسی به منابع مطالعاتی','دریافت منابع معرفی‌شده توسط دبیر','مشاهده منابع تکمیلی','دسته‌بندی منابع بر اساس درس و موضوع']],
 ['exams','آزمون‌ها','clipboard-check',['مشاهده آزمون‌ها','دسته‌بندی آزمون‌ها','شرکت در آزمون','مشاهده نتایج','مشاهده نمرات','مشاهده نقاط قوت و ضعف','پیگیری پیشرفت آزمونی']],
 ['hw','تکالیف','notebook-pen',['مشاهده تکالیف','مشاهده مهلت تحویل','ارسال پاسخ تکلیف','بارگذاری فایل','مشاهده وضعیت بررسی','مشاهده نمره','دریافت بازخورد دبیر']],
 ['study','مطالعه','alarm-clock',['ثبت ساعت مطالعه','ثبت زمان مطالعه هر درس','تعیین اهداف مطالعاتی','ایجاد برنامه روزانه','مشاهده سوابق مطالعه','بررسی میزان تحقق اهداف','دریافت یادآوری مطالعه']],
 ['groups','گروه من','users',['ایجاد گروه مطالعاتی','عضویت در گروه','مشاهده اعضای گروه','تقسیم وظایف','ثبت فعالیت اعضا','گزارش هفتگی گروه','مشاهده وضعیت انجام وظایف','همکاری با هم‌کلاسی‌ها','مشاهده گروه‌بندی پیشنهادی دبیر']],
 ['fb','بازخورد','heart',['دریافت بازخورد دبیر درباره رفتار کلاسی','مشاهده نکات قابل بهبود','ثبت بازخورد روزانه درباره تدریس','ارزیابی کیفیت درس همان روز','مشخص کردن موضوعات نیازمند تمرین','ثبت تجربه پیدا کردن انگیزه','مشاهده روند پیشرفت شخصی']],
 ['profile','پروفایل','user-round',['ثبت مشخصات فردی','ثبت اطلاعات مدرسه قبلی','ثبت معدل','ثبت اطلاعات کارنامه','مشاهده سوابق تحصیلی','تکمیل پروفایل آموزشی','مشاهده سوابق غیبت','مشاهده وضعیت حضور و غیاب','بارگذاری گواهی غیبت','ارسال مستندات غیبت برای دبیر']]]},
parent:{title:'پنل والدین',tabs:[
 ['dash','خانه','house',['مشاهده خلاصه وضعیت فرزند','مشاهده فعالیت‌های اخیر','مشاهده اعلان‌های مهم','مشاهده وضعیت کلی پیشرفت']],
 ['perf','عملکرد','chart-column',['مشاهده نمرات','مشاهده میانگین نمرات','مشاهده روند پیشرفت','مشاهده نقاط قوت و ضعف','مشاهده گزارش عملکرد']],
 ['hw','تکالیف و حضور','calendar-check',['مشاهده تکالیف انجام‌شده','مشاهده تکالیف باقیمانده','مشاهده وضعیت تحویل','مشاهده بازخورد دبیر','مشاهده سوابق حضور','مشاهده غیبت‌ها','مشاهده تأخیرها','دریافت اطلاعیه غیبت']],
 ['fb','ارزیابی','message-square-heart',['ثبت نظر برای دبیر','ارسال پیشنهاد','ثبت بازخورد درباره عملکرد فرزند','ثبت امتیاز عملکرد','مشاهده سابقه ارزیابی','ارسال نظر درباره روند پیشرفت']]]},
school:{title:'پنل مدیر مدرسه',tabs:[
 ['dash','داشبورد','layout-dashboard',['تعداد دبیران مدرسه','تعداد دانش‌آموزان','تعداد کلاس‌ها','وضعیت کلی حضور و غیاب','اعلان‌های مهم مدرسه']],
 ['teachers','دبیران','presentation',['مشاهده فهرست دبیران','مشاهده اطلاعات کلی هر دبیر','مشاهده کلاس‌های تحت تدریس هر دبیر']],
 ['classes','کلاس‌ها','graduation-cap',['مشاهده کلاس‌های مدرسه','مشاهده تعداد دانش‌آموزان هر کلاس','مشاهده دبیران هر کلاس']],
 ['att','حضور و غیاب','calendar-check',['مشاهده آمار حضور دانش‌آموزان','مشاهده غیبت‌ها و تأخیرها','دریافت گزارش غیبت‌های پرتکرار']],
 ['perf','عملکرد آموزشی','trending-up',['مشاهده میانگین کلی نمرات','بررسی وضعیت پیشرفت تحصیلی کلاس‌ها','مشاهده آمار کلی امتحانات','شناسایی کلاس‌های نیازمند توجه بیشتر']],
 ['notices','اطلاعیه‌ها','megaphone',['ارسال اطلاعیه عمومی به مدرسه','مشاهده اطلاعیه‌های مهم','دریافت هشدارهای مدیریتی']],
 ['settings','تنظیمات','settings',['ویرایش اطلاعات مدرسه','مشاهده سال تحصیلی','مدیریت اطلاعات پایه مدرسه']]]},
super:{title:'پنل مدیر کل منتورا',tabs:[
 ['dash','داشبورد','layout-dashboard',['تعداد کل مدارس عضو','تعداد کل دبیران، دانش‌آموزان و والدین','تعداد کاربران فعال','وضعیت کلی عملکرد سامانه']],
 ['schools','مدارس','school',['مشاهده مدارس ثبت‌شده','افزودن مدرسه جدید','تأیید یا رد درخواست عضویت مدارس','فعال یا غیرفعال کردن مدرسه']],
 ['users','کاربران','users',['مدیریت حساب مدیران مدارس','مدیریت دسترسی کاربران','مسدودسازی یا فعال‌سازی حساب‌ها','مدیریت نقش‌های کاربری']],
 ['ai','هوش مصنوعی','sparkles',['بررسی عملکرد دستیار هوشمند','مدیریت تنظیمات هوش مصنوعی','بررسی خطاهای پردازش درخواست‌ها','کنترل میزان استفاده از هوش مصنوعی','اتصال به Agent AI','اتصال Agent AI به داده‌های آموزشی']],
 ['tg','ربات تلگرام','send',['بررسی وضعیت اتصال ربات','مشاهده خطاهای ربات','بررسی عملکرد دریافت و تصحیح تکالیف','مدیریت ارتباط ربات با سامانه','اتصال ربات به گروه‌های کلاسی','دریافت سؤالات چالشی و خلاصه‌سازی آن‌ها','ارسال اعلان‌ها و یادآوری جلسات']],
 ['dev','دستگاه‌ها','fingerprint',['مشاهده وضعیت دستگاه‌های ESP32','بررسی اتصال دستگاه‌ها','مشاهده خطاهای ثبت حضور و غیاب','ثبت اثر انگشت و شناسایی هویت دانش‌آموز','ارسال اطلاعات حضور به سرور']],
 ['rep','گزارش‌ها','chart-line',['آمار استفاده از سامانه','میزان فعالیت مدارس','میزان استفاده از قابلیت‌های مختلف','گزارش خطاها و مشکلات سیستم']],
 ['sys','تنظیمات','settings',['مدیریت تنظیمات عمومی','مدیریت امنیت و دسترسی‌ها','مدیریت نسخه‌های سامانه','پشتیبان‌گیری و بازیابی اطلاعات','ثبت رویدادهای سیستمی','کنترل خطاها و اعتبارسنجی داده‌ها','مدیریت جریان اطلاعات و API']]]}
};
const Panel={
 key:null,
 start(role,kind){
  const k=this.key=role==='admin'?kind:role,P=PANELS[k],u=Auth.me();
  if(!u)return Auth.logout();
  $('#login').hidden=true;$('#app').hidden=false;const n=$('#nav');n.classList.remove('two');
  const main=P.tabs.slice(0,4),more=P.tabs.slice(4);
  n.style.gridTemplateColumns='repeat(5,1fr)';
  n.innerHTML=`<div class="brand"><b>م</b>منتورا</div>`+main.map(t=>`<button data-go="pn" data-p="${t[0]}"><i data-lucide="${t[2]}"></i>${t[1]}</button>`).join('')+
   more.map(t=>`<button class="dmore" data-go="pn" data-p="${t[0]}"><i data-lucide="${t[2]}"></i>${t[1]}</button>`).join('')+`<button id="moreBtn" class="mmore"><i data-lucide="grid-2x2"></i>بیشتر</button>`;
  const st=document.createElement('style');st.textContent='.dmore{display:none!important}@media(min-width:900px){.dmore{display:flex!important}.mmore{display:none!important}}';document.head.append(st);
  $('#moreBtn').onclick=()=>{sheet('بخش‌ها',more.map(t=>`<button class="mi" data-go="pn" data-p="${t[0]}"><i data-lucide="${t[2]}"></i>${t[1]}</button>`).join(''));$('#sheetBody').onclick=e=>{const b=e.target.closest('[data-go]');if(b){closeSheet();App.go('pn',b.dataset.p,'reset')}}};
  $('#avatarBtn').textContent=u.name[0];$('#avatarBtn').onclick=()=>toast(u.name+' · '+P.title);
  $('#menuBtn').onclick=()=>{sheet('منو','<button class="mi" data-m="t"><i data-lucide="moon"></i>تغییر پوسته</button><button class="mi out" data-m="o"><i data-lucide="log-out"></i>خروج از حساب کاربری</button>');
   $('#sheetBody').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;b.dataset.m==='t'?(Theme.toggle(),closeSheet()):Auth.logout()}};
  App.hist=[];App.cur=null;App.go('pn','dash','reset');
 },
 me(){return Auth.me()},
 child(){return SP.me()},
 kpis(k,u){
  const f=this.child(),K=(b,s)=>`<div class="stat"><b>${b}</b><span>${s}</span></div>`;
  if(k==='student'||k==='parent'){if(!f)return'';const a=sAvg(f.s);return K(fmt(a),'میانگین نمرات')+K(fa(attPct(f.c)),'درصد حضور کلاس')+K(fa(hwPending(f.c)),'تکلیف در انتظار')+K(esc(f.c.name),k==='parent'?'کلاس '+esc(f.s.name):'کلاس شما')}
  if(k==='school'){const sc=u.school,t=Users.of('teacher',sc).length;return K(fa(t),'دبیر')+K(fa(total()),'دانش‌آموز')+K(fa(DB.classes.length),'کلاس')+K(fa(Math.round(DB.classes.reduce((n,c)=>n+attPct(c),0)/DB.classes.length))+'٪','میانگین حضور')}
  const A=Users.all();return K(fa(Schools.all().filter(s=>s.ok&&s.on).length),'مدرسه فعال')+K(fa(A.filter(x=>x.role==='teacher').length),'دبیر')+K(fa(A.filter(x=>x.role==='student').length),'دانش‌آموز')+K(fa(A.filter(x=>x.role==='parent').length),'والد')
 },
 info(t,u){const f=this.child(),k=this.key;
  if(f&&(k==='student'||k==='parent')){const c=f.c,s=f.s;return[`دانش‌آموز: ${s.name} · ${c.name}`,`میانگین: ${fmt(sAvg(s))}`,`نمرات: ${Object.entries(s.grades).map(([a,b])=>a+' '+fa(b)).join('، ')||'—'}`,`نقاط قوت: ${s.skills.join('، ')}`,`نقاط ضعف: ${s.weak.join('، ')}`,`تکالیف در انتظار: ${fa(hwPending(c))} · حضور کلاس: ${fa(attPct(c))}٪`]}
  if(k==='school')return DB.classes.map(c=>`${c.name}: ${fa(c.students.length)} دانش‌آموز · میانگین ${fmt(cAvg(c))} · حضور ${fa(attPct(c))}٪`);
  return[`مدارس فعال: ${fa(Schools.all().filter(s=>s.on).length)}`,`کل کاربران: ${fa(Users.all().length)}`,'وضعیت سامانه: عادی (نمونه)'];
 },
 open(t,u){
  const key='mentora-log:'+this.key+':'+u.id+':'+t,L=()=>JSON.parse(localStorage.getItem(key)||'[]'),rec=REC.test(t);
  const draw=()=>{$('#sheetBody').innerHTML=(rec?'':this.info(t,u).map(x=>`<div class="log">${esc(x)}</div>`).join(''))+
   L().map(x=>`<div class="log">${esc(x.v)}<small class="mu" style="display:block">${x.d}</small></div>`).join('')+
   `<div class="inline" style="margin-top:8px"><input id="pl-v" placeholder="${rec?'مقدار / توضیح...':'یادداشت...'}"><button class="btn" id="pl-ok"><i data-lucide="plus"></i></button></div>`;icons();
   $('#pl-ok').onclick=()=>{const v=$('#pl-v').value.trim();if(!v)return;localStorage.setItem(key,JSON.stringify([...L(),{v,d:todayStr()}]));toast('ثبت شد');draw()}};
  sheet(t,'');draw()
 },
 view(el,id){
  const k=this.key,P=PANELS[k],T=P.tabs.find(x=>x[0]===id),u=this.me(),sp=T[0]==='schools'||T[0]==='users'||(k==='school'&&T[0]==='teachers');
  el.innerHTML=`<div class="sec"><h2>${T[1]}</h2></div>${T[0]==='dash'?`<div class="kg">${this.kpis(k,u)}</div>`:''}
  ${T[0]==='profile'&&k==='student'?'<div class="xbtns"><button class="btn o" data-go="sp_prev"><i data-lucide="history"></i>سال قبل</button><button class="btn o" data-go="sp_cur"><i data-lucide="calendar-check"></i>امسال</button></div>':''}
  <div id="pn-sp"></div>
  <div class="card"><h3>امکانات این بخش</h3>${T[3].map((t,i)=>`<button class="ft" data-i="${i}"><span>${esc(t)}</span><i data-lucide="chevron-left"></i></button>`).join('')}</div>`;
  if(sp)this[T[0]](el.querySelector('#pn-sp'),u);
  el.onclick=e=>{const b=e.target.closest('[data-i]');if(b)this.open(T[3][b.dataset.i],u)};
 },
 schools(box){
  const draw=()=>{const A=Schools.all();box.innerHTML=`<div class="card"><h3>مدارس (${fa(A.length)})</h3>${A.map((s,i)=>{const adm=Users.all().find(x=>x.kind==='school'&&x.school===s.name);
   return`<div class="row"><span>${esc(s.name)}<small>${adm?'مدیر: '+esc(adm.name):'بدون مدیر'} · ${fa(Users.of('teacher',s.name).length)} دبیر</small></span><span>${s.ok?`<button class="badge ${s.on?'g':'r'}" data-t="${i}">${s.on?'فعال':'غیرفعال'}</button>`:`<button class="badge y" data-a="${i}">تأیید</button> <button class="badge r" data-r="${i}">رد</button>`}</span></div>`}).join('')}
   <div class="inline" style="margin-top:8px"><input id="sc-n" placeholder="نام مدرسه جدید..."><button class="btn" id="sc-add"><i data-lucide="plus"></i></button></div></div>`;icons()};
  draw();box.onclick=e=>{const A=Schools.all(),g=a=>e.target.closest(a);let i;
   if(g('[data-t]')){i=g('[data-t]').dataset.t;A[i].on=!A[i].on}else if(g('[data-a]')){i=g('[data-a]').dataset.a;A[i].ok=A[i].on=true}else if(g('[data-r]')){A.splice(g('[data-r]').dataset.r,1)}
   else if(g('#sc-add')){const v=$('#sc-n').value.trim();if(!v)return;if(A.some(x=>x.name===v))return toast('این مدرسه ثبت شده است');A.push({name:v,on:true,ok:true})}else return;
   Schools.save(A);draw()}},
 users(box){
  const draw=()=>{const A=Users.all();box.innerHTML=`<div class="card"><h3>کاربران (${fa(A.length)})</h3>${A.map((x,i)=>`<div class="row"><span>${esc(x.name)}<small>${{student:'دانش‌آموز',teacher:'دبیر',parent:'والد',admin:x.kind==='super'?'مدیر کل':'مدیر مدرسه'}[x.role]}${x.school?' · '+esc(x.school):''} · ${fa(x.id)}</small></span>${x.kind==='super'?'':`<button class="badge ${x.blocked?'r':'g'}" data-b="${i}">${x.blocked?'مسدود':'فعال'}</button>`}</div>`).join('')}</div>`};
  draw();box.onclick=e=>{const b=e.target.closest('[data-b]');if(!b)return;const A=Users.all();A[b.dataset.b].blocked=!A[b.dataset.b].blocked;Users.save(A);draw()}},
 teachers(box,u){const A=Users.of('teacher',u.school);box.innerHTML=`<div class="card"><h3>دبیران ${esc(u.school)} (${fa(A.length)})</h3>${A.map(t=>`<div class="row"><span>${esc(t.name)}<small>${DB.teacher.nid===t.id?DB.teacher.subject:'درس: ثبت نشده'}</small></span></div>`).join('')||'<p class="mu">دبیری ثبت‌نام نکرده است.</p>'}</div>`}
};
Views.pn=(el,id)=>Panel.view(el,id);
