// منوی همبرگری، ۴ دکمه پایین و تب «خدمات» برای پنل‌های دانش‌آموز/والدین/مدیر مدرسه/مدیر کل
const NAV={student:['dash','hw','exams'],parent:['dash','perf','hw'],school:['dash','teachers','classes'],super:['dash','schools','users']};
const ROLE_FA={student:'دانش‌آموز',parent:'والد',school:'مدیر مدرسه',super:'مدیر کل منتورا'};
const SV={cats:{},items:{}};
const sv_=(k,cats,items)=>{SV.cats[k]=cats;SV.items[k]=items};
// [دسته, آیکون, عنوان, تب, کلیدواژه کارت]
sv_('student',[['dash','خانه و اعلان‌ها','house'],['lessons','درس‌ها و منابع','book-open'],['exams','آزمون‌ها و ارزیابی','clipboard-check'],['hw','تکالیف','notebook-pen'],['study','برنامه مطالعاتی','alarm-clock'],['groups','گروه و مطالعه گروهی','users'],['fb','بازخورد و انگیزه','heart'],['profile','پروفایل و غیبت','user-round'],['set','تنظیمات','settings']],[
['dash','layout-dashboard','داشبورد من','dash',''],['dash','calendar-clock','برنامه روزانه','dash','برنامه'],['dash','notebook-pen','تکالیف باقیمانده','dash','تکالیف'],['dash','clipboard-check','آزمون‌های پیشرو','dash','آزمون'],['dash','activity','فعالیت‌های اخیر','dash','فعالیت'],['dash','message-square-heart','بازخوردهای دبیر','dash','بازخورد'],['dash','bell','اعلان‌ها','dash','اعلان'],
['lessons','book-open','مشاهده درس‌ها','lessons',''],['lessons','library','منابع مطالعاتی','lessons','منابع'],['lessons','gauge','وضعیت هر درس','lessons',''],
['exams','clipboard-list','فهرست آزمون‌ها','exams','فهرست'],['exams','pencil-line','شرکت در آزمون','exams','فهرست'],['exams','chart-column','نتایج و نمرات','exams','نمرات'],['exams','target','نقاط قوت و ضعف','exams','نقاط'],
['hw','notebook-pen','مشاهده تکالیف','hw',''],['hw','send','ارسال پاسخ تکلیف','hw',''],['hw','upload','بارگذاری فایل','hw',''],['hw','message-square-text','نمره و بازخورد','hw',''],
['study','alarm-clock','ثبت ساعت مطالعه','study','ثبت مطالعه'],['study','flag','اهداف مطالعاتی','study','هدف'],['study','calendar-clock','برنامه روزانه مطالعه','study','برنامه'],['study','history','سوابق مطالعه','study','سوابق'],['study','bell-ring','یادآوری مطالعه','study','هدف'],
['groups','user-plus','ایجاد گروه','groups','ایجاد'],['groups','log-in','عضویت در گروه','groups','عضویت'],['groups','shuffle','گروه‌بندی پیشنهادی دبیر','groups','پیشنهادی'],['groups','users','هم‌کلاسی‌ها','groups','هم‌کلاسی'],
['fb','message-square-heart','بازخورد رفتار کلاسی','fb','رفتار'],['fb','trending-up','نکات قابل بهبود','fb','نکات'],['fb','star','بازخورد روزانه تدریس','fb','روزانه'],['fb','chart-line','روند پیشرفت شخصی','fb','روند'],
['profile','id-card','مشخصات فردی','profile','مشخصات'],['profile','graduation-cap','سوابق تحصیلی','profile','سوابق'],['profile','calendar-check','حضور و غیاب','profile','حضور'],['profile','file-up','ارسال گواهی غیبت','profile','گواهی'],['profile','history','اطلاعات سال قبل',()=>App.go('sp_prev')],['profile','calendar-check','اطلاعات امسال',()=>App.go('sp_cur')],
['set','moon','تغییر پوسته',()=>Theme.toggle()],['set','log-out','خروج از حساب',()=>Auth.logout()]]);
sv_('parent',[['dash','خلاصه وضعیت فرزند','house'],['perf','عملکرد تحصیلی','chart-column'],['hw','تکالیف و حضور','calendar-check'],['fb','بازخورد و ارزیابی','message-square-heart'],['set','تنظیمات','settings']],[
['dash','gauge','خلاصه وضعیت فرزند','dash',''],['dash','activity','فعالیت‌های اخیر','dash','فعالیت'],['dash','bell','اعلان‌های مهم','dash','اعلان'],['dash','trending-up','وضعیت کلی پیشرفت','dash','پیشرفت'],
['perf','chart-column','نمرات و میانگین','perf','نمرات'],['perf','chart-line','روند پیشرفت','perf','نمرات'],['perf','target','نقاط قوت و ضعف','perf','نقاط'],['perf','download','گزارش عملکرد','perf',''],
['hw','notebook-pen','تکالیف انجام‌شده و باقیمانده','hw','تکالیف'],['hw','message-square-text','بازخورد دبیر','hw','تکالیف'],['hw','calendar-check','سوابق حضور','hw','حضور'],['hw','user-x','غیبت‌ها و تأخیرها','hw','حضور'],['hw','bell-ring','اطلاعیه غیبت','hw','اطلاعیه'],
['fb','message-square','ثبت نظر برای دبیر','fb','ثبت ارزیابی'],['fb','lightbulb','ارسال پیشنهاد','fb','ثبت ارزیابی'],['fb','star','امتیاز عملکرد فرزند','fb','ثبت ارزیابی'],['fb','history','سابقه ارزیابی','fb','سابقه'],
['set','moon','تغییر پوسته',()=>Theme.toggle()],['set','log-out','خروج از حساب',()=>Auth.logout()]]);
sv_('school',[['dash','داشبورد','layout-dashboard'],['teachers','دبیران و کلاس‌ها','presentation'],['att','حضور و غیاب','calendar-check'],['perf','عملکرد آموزشی','trending-up'],['notices','اطلاع‌رسانی','megaphone'],['settings','تنظیمات مدرسه','settings']],[
['dash','layout-dashboard','داشبورد مدیریتی','dash',''],['dash','calendar-check','وضعیت حضور و غیاب','dash','حضور'],['dash','bell','اعلان‌های مهم','dash','اعلان'],
['teachers','presentation','فهرست دبیران','teachers','دبیران'],['teachers','graduation-cap','کلاس‌های هر دبیر','teachers','کلاس'],['teachers','school','کلاس‌های مدرسه','classes',''],
['att','chart-pie','آمار حضور دانش‌آموزان','att','آمار'],['att','user-x','غیبت‌ها و تأخیرها','att','غیبت'],['att','download','گزارش غیبت‌های پرتکرار','att','غیبت'],
['perf','chart-column','میانگین کلی نمرات','perf',''],['perf','trending-up','پیشرفت کلاس‌ها','perf','پیشرفت'],['perf','triangle-alert','کلاس‌های نیازمند توجه','perf','توجه'],
['notices','megaphone','ارسال اطلاعیه عمومی','notices','ارسال'],['notices','bell','اطلاعیه‌های مهم','notices','اطلاعیه'],['notices','triangle-alert','هشدارهای مدیریتی','notices','هشدار'],
['settings','pencil','ویرایش اطلاعات مدرسه','settings',''],['settings','calendar-days','سال تحصیلی','settings',''],
['settings','moon','تغییر پوسته',()=>Theme.toggle()],['settings','log-out','خروج از حساب',()=>Auth.logout()]]);
sv_('super',[['dash','داشبورد','layout-dashboard'],['schools','مدارس','school'],['users','کاربران','users'],['ai','هوش مصنوعی','sparkles'],['tg','ربات تلگرام','send'],['dev','دستگاه‌های حضور و غیاب','fingerprint'],['rep','گزارش‌ها و آمار','chart-line'],['sys','تنظیمات سامانه','settings']],[
['dash','gauge','وضعیت کلی سامانه','dash','وضعیت'],['dash','layout-dashboard','آمار کلی','dash',''],
['schools','school','مدارس ثبت‌شده','schools',''],['schools','school','افزودن مدرسه جدید','schools','مدارس'],['schools','check-check','تأیید یا رد عضویت','schools','مدارس'],['schools','power','فعال/غیرفعال کردن مدرسه','schools','مدارس'],
['users','users','مدیریت حساب‌ها','users',''],['users','ban','مسدودسازی و فعال‌سازی','users',''],['users','key-round','نقش‌ها و دسترسی‌ها','users',''],
['ai','sparkles','عملکرد دستیار هوشمند','ai','وضعیت'],['ai','sliders-horizontal','تنظیمات هوش مصنوعی','ai','وضعیت'],['ai','triangle-alert','خطاهای پردازش','ai','خطا'],['ai','gauge','کنترل میزان استفاده','ai','استفاده'],
['tg','plug-zap','وضعیت اتصال ربات','tg','وضعیت'],['tg','triangle-alert','خطاهای ربات','tg','خطا'],['tg','users','گروه‌های کلاسی متصل','tg','گروه'],
['dev','fingerprint','وضعیت دستگاه‌های ESP32','dev',''],['dev','wifi','بررسی اتصال دستگاه‌ها','dev',''],['dev','triangle-alert','خطاهای ثبت حضور','dev','خطا'],
['rep','chart-pie','آمار استفاده از سامانه','rep','فعالیت'],['rep','chart-column','فعالیت مدارس','rep','فعالیت'],['rep','chart-line','استفاده از قابلیت‌ها','rep','استفاده'],['rep','bug','گزارش خطاها','rep','خطا'],
['sys','settings','تنظیمات عمومی','sys','عمومی'],['sys','shield-check','امنیت و دسترسی‌ها','sys','عمومی'],['sys','git-branch','نسخه‌های سامانه','sys','نسخه'],['sys','database-backup','پشتیبان‌گیری و بازیابی','sys','پشتیبان'],
['sys','moon','تغییر پوسته',()=>Theme.toggle()],['sys','log-out','خروج از حساب',()=>Auth.logout()]]);

// ---- منوی همبرگری هر پنل (هرکدام ویژگی‌های خودش را دارد؛ موارد نوار پایین تکرار نمی‌شوند) ----
const DRW={
 student:{sub:u=>{const f=Panel.child();return 'دانش‌آموز'+(f?' · '+esc(f.c.name):'')},groups:[
  ['درس و مطالعه',[['lessons','','درس‌ها و منابع'],['study','','برنامه مطالعه'],['groups','','گروه من'],['fb','','بازخورد و انگیزه']]],
  ['پرونده من',[['profile','','حضور و غیاب و مدارک'],['@prev','history','اطلاعات سال قبل'],['@cur','calendar-check','اطلاعات امسال'],['@office','bell','اعلان‌های دفتر'],['@me','id-card','ویرایش پروفایل']]]],
  act:{'@prev':()=>App.go('sp_prev'),'@cur':()=>App.go('sp_cur'),'@office':()=>Panel.jump('dash','اعلان‌های دفتر'),'@me':()=>SPf.open()}},
 parent:{sub:u=>{const f=Panel.child();return 'والد'+(f?' '+esc(f.s.name):'')},groups:[
  ['ارتباط با مدرسه',[['fb','','ارزیابی و نظر من'],['@abs','bell-ring','اطلاعیه غیبت']]],
  ['فرزند من',[['@kid','id-card','مشخصات و وضعیت فرزند'],['@rep','download','گزارش عملکرد']]]],
  act:{'@abs':()=>Panel.jump('hw','اطلاعیه'),'@rep':()=>Panel.jump('perf','نمرات'),'@kid':()=>{const L=Panel.info('',Panel.me());sheet('فرزند من',L.map(x=>`<div class="log">${esc(x)}</div>`).join(''))}}},
 school:{sub:u=>esc(u.school||''),groups:[
  ['نظارت و مدیریت',[['att','','نظارت بر حضور و غیاب'],['perf','','عملکرد آموزشی'],['notices','','اطلاعیه‌ها'],['settings','','تنظیمات مدرسه']]],
  ['میان‌بر مدیریتی',[['@send','megaphone','ارسال اطلاعیه عمومی'],['@abs','user-x','غیبت‌های پرتکرار'],['@att2','triangle-alert','کلاس‌های نیازمند توجه']]]],
  act:{'@send':()=>Panel.jump('notices','ارسال اطلاعیه'),'@abs':()=>Panel.jump('att','غیبت‌های پرتکرار'),'@att2':()=>Panel.jump('perf','نیازمند توجه')}},
 super:{sub:()=>'مدیریت کل سامانه',groups:[
  ['زیرسامانه‌ها',[['ai','','هوش مصنوعی'],['tg','','ربات تلگرام'],['dev','','دستگاه‌های حضور و غیاب']]],
  ['گزارش و سامانه',[['rep','','گزارش‌ها و آمار'],['sys','','تنظیمات سامانه'],['@bk','database-backup','پشتیبان‌گیری و بازیابی'],['@err','bug','خطاهای سامانه']]]],
  act:{'@bk':()=>Panel.jump('sys','پشتیبان'),'@err':()=>Panel.jump('rep','خطاها')}}
};
Object.assign(Panel,{
 jump(tab,kw){App.go('pn',tab);if(!kw)return;setTimeout(()=>{const h=$$('#view .card').find(c=>c.textContent.includes(kw));if(h){h.scrollIntoView({block:'center',behavior:'smooth'});h.classList.add('flash');setTimeout(()=>h.classList.remove('flash'),1700)}},60)},
 services(el){
  const k=this.key,cats=SV.cats[k],items=SV.items[k],q=$('#q');let cat='all';q.placeholder='جستجوی خدمات...';
  const grid=()=>{const t=q.value.trim(),L=items.filter(i=>(cat==='all'||i[0]===cat)&&(!t||i[2].includes(t)));
   $('#svgrid').innerHTML=cats.map(c=>{const xs=L.filter(i=>i[0]===c[0]);return xs.length?`<h2 class="sv-sec">${c[1]}</h2><div class="sv-grid">${xs.map(i=>`<button class="sv" data-i="${items.indexOf(i)}"><span class="sv-ic"><i data-lucide="${i[1]}"></i></span><span>${i[2]}</span></button>`).join('')}</div>`:''}).join('')||'<div class="sv-empty">خدمتی با این نام پیدا نشد</div>';icons()};
  el.innerHTML=`<div class="sv-head"><h1>خدمات</h1></div><div class="chips"><button class="chip on" data-cat="all">همه</button>${cats.map(c=>`<button class="chip" data-cat="${c[0]}">${c[1]}</button>`).join('')}</div><div id="svgrid"></div>`;
  q.oninput=grid;grid();
  el.onclick=e=>{const c=e.target.closest('[data-cat]');if(c){cat=c.dataset.cat;$$('[data-cat]',el).forEach(x=>x.classList.toggle('on',x===c));return grid()}
   const b=e.target.closest('[data-i]');if(!b)return;const i=items[b.dataset.i];typeof i[3]==='function'?i[3]():this.jump(i[3],i[4])}
 },
 drawer(open){$('#drw').classList.toggle('open',open);$('#drwbg').classList.toggle('open',open)},
 avatarHTML(u){return u.photo?`<img src="${u.photo}" alt="">`:esc(u.name[0])},
 start(role,kind){
  const k=this.key=role==='admin'?kind:role,P=PANELS[k],u=Auth.me();if(!u)return Auth.logout();
  $('#login').hidden=true;$('#app').hidden=false;const n=$('#nav');n.classList.remove('two');n.style.gridTemplateColumns='repeat(4,1fr)';
  const tb=id=>P.tabs.find(t=>t[0]===id);
  n.innerHTML=`<div class="brand"><b>م</b>منتورا</div>`+NAV[k].map(id=>{const t=tb(id);return`<button data-go="pn" data-p="${id}"><i data-lucide="${t[2]}"></i>${t[1]}</button>`}).join('')+`<button data-go="pn" data-p="svc"><i data-lucide="layout-grid"></i>خدمات</button>`;
  $('#menuBtn').innerHTML='<i data-lucide="menu"></i>';$('#menuBtn').setAttribute('aria-label','منو');
  ['drw','drwbg'].forEach(i=>{const o=$('#'+i);if(o)o.remove()});
  const bg=document.createElement('div');bg.id='drwbg';bg.className='drw-bg';const d=document.createElement('aside');d.id='drw';d.className='drw';document.body.append(bg,d);
  this.drawerBuild(u);
  bg.onclick=()=>this.drawer(false);
  $('#menuBtn').onclick=()=>{$$('#drw .mi[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===App.param));this.drawer(true)};
  this.avatarSet(u);
  App.hist=[];App.cur=null;App.go('pn','dash','reset');icons();
 },
 avatarSet(u){u=u||Auth.me();const b=$('#avatarBtn');b.innerHTML=this.avatarHTML(u);b.onclick=this.key==='student'?()=>SPf.open():()=>this.drawer(true)},
 // منوی همبرگری مخصوص هر پنل: فقط بخش‌هایی که در نوار پایین نیستند + امکانات اختصاصی همان پنل
 drawerBuild(u){
  const k=this.key,D=DRW[k],d=$('#drw'),P=PANELS[k],tb=id=>P.tabs.find(t=>t[0]===id);
  const sub=D.sub(u),mi=x=>x[0][0]==='@'?`<button class="mi" data-x="${x[0]}"><i data-lucide="${x[1]}"></i>${x[2]}</button>`:`<button class="mi" data-t="${x[0]}"><i data-lucide="${tb(x[0])[2]}"></i>${x[2]||tb(x[0])[1]}</button>`;
  d.innerHTML=`<div class="drw-u ${k==='student'?'click':''}" ${k==='student'?'data-x="@me"':''}><span class="avatar">${this.avatarHTML(u)}</span><div><b>${esc(u.name)}</b><small>${sub}</small></div></div>`+
   D.groups.map(g=>`<div class="grp">${g[0]}</div>`+g[1].map(mi).join('')).join('')+
   `<hr><button class="mi" data-x="@theme"><i data-lucide="moon"></i>تغییر پوسته</button><button class="mi out" data-x="@out"><i data-lucide="log-out"></i>خروج از حساب کاربری</button>`;
  d.onclick=e=>{const t=e.target.closest('[data-t]'),x=e.target.closest('[data-x]');
   if(t){this.drawer(false);App.go('pn',t.dataset.t,'reset')}
   if(x){this.drawer(false);const a=x.dataset.x;a==='@theme'?Theme.toggle():a==='@out'?Auth.logout():(D.act[a]||(()=>{}))(u)}};
  icons()}
});
(old=>{Panel.view=(el,id)=>id==='svc'?Panel.services(el):old(el,id)})(Panel.view);
