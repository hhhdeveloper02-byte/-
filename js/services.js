// پنل خدمات — هر شورتکات مستقیماً به همان قابلیت اصلی می‌رود (صفحه تکراری ساخته نمی‌شود).
// افزودن خدمت جدید در آینده: فقط یک خط  Services.add(...)  یا  Services.soon(...)
function pickClass(title,cb){
 if(!DB.classes.length)return toast('ابتدا یک کلاس بسازید');
 if(DB.classes.length===1)return cb(DB.classes[0]);
 sheet(title,DB.classes.map(c=>`<button class="mi" data-pc="${c.id}"><i data-lucide="graduation-cap"></i>${esc(c.name)}</button>`).join(''));
 $('#sheetBody').onclick=e=>{const b=e.target.closest('[data-pc]');if(b){closeSheet();cb(cls(b.dataset.pc))}};
}
function pickStudent(title,cb){
 pickClass('انتخاب کلاس',c=>{
  if(!c.students.length)return toast('این کلاس دانش‌آموزی ندارد');
  sheet(title,c.students.map(s=>`<button class="mi" data-ps="${s.id}"><i data-lucide="user-round"></i>${esc(s.name)}</button>`).join(''));
  $('#sheetBody').onclick=e=>{const b=e.target.closest('[data-ps]');if(b){closeSheet();cb(c,c.students.find(s=>s.id==b.dataset.ps))}};
 });
}
const Services={
 cat:'all',items:[],
 cats:[['tools','ابزارهای پیشرفته','wand-sparkles'],['classes','کلاس‌ها','graduation-cap'],['students','دانش‌آموزان','users'],['grades','نمرات و کارنامه','chart-column'],['exams','آزمون، بانک سؤال و تکلیف','clipboard-check'],['attendance','حضور و غیاب','calendar-check'],['reports','گزارش‌ها و نمودار','trending-up'],['comm','ارتباطات','messages-square'],['smart','هوش مصنوعی','sparkles'],['settings','تنظیمات و پروفایل','settings']],
 add(cat,icon,title,run){this.items.push({cat,icon,title,run})},
 soon(cat,icon,title,where){this.items.push({cat,icon,title,soon:where})},
 go:(v,p,after)=>()=>{App.go(v,p);after&&after()},
 tab:(tab,after)=>()=>pickClass('انتخاب کلاس',c=>{Class.tab=tab;App.go('class',c.id);after&&after()}),
 ask:(msg)=>()=>{Assistant.pending=msg;App.go('assistant')}
};
// گزارش روزانه / هفتگی (متنی، قابل دریافت)
const Reports={
 make(kind){
  const L=DB.classes.map(c=>{const t=c.attLog.find(l=>l.date===todayStr()),ab=t?c.students.filter(s=>t.absent.includes(s.id)).map(s=>s.name):[];
   return kind==='daily'
    ?`${c.name}: ${fa(c.students.length-ab.length)} حاضر، ${fa(ab.length)} غایب${ab.length?' ('+ab.join('، ')+')':''} · تکلیف در انتظار بررسی: ${fa(hwPending(c))}`
    :`${c.name}: میانگین ${fmt(cAvg(c))} · حضور ${fa(attPct(c))}٪ · تکالیف تحویلی ${fa(hwStats(c).done)} از ${fa(hwStats(c).total)}`}).join('\n');
  const sch=kind==='daily'?'\n\nبرنامه امروز:\n'+DB.schedule.map(x=>`${x.t} ${cls(x.c)?.name||''} — ${x.topic}`).join('\n'):'';
  const txt=(kind==='daily'?'گزارش روزانه ':'گزارش هفتگی ')+DB.teacher.name+' — '+todayStr()+'\n\n'+L+sch;
  sheet(kind==='daily'?'گزارش روزانه':'گزارش هفتگی',`<p style="white-space:pre-line">${esc(txt)}</p><div class="xbtns"><button class="btn" id="rp-d"><i data-lucide="download"></i>دریافت</button><button class="btn o" id="rp-m"><i data-lucide="send"></i>ارسال به مدیر</button></div>`);
  $('#rp-d').onclick=()=>{download('report-'+kind+'.csv',txt);toast('گزارش دریافت شد')};
  $('#rp-m').onclick=()=>{Comm.th('mgr').push({f:'me',t:txt,d:'اکنون'});closeSheet();toast('گزارش برای مدیر ارسال شد')};
 }
};
const S=Services,click=id=>()=>$(id)&&$(id).click(),foc=id=>()=>{const e=$(id);e&&e.focus()},T=S.tab,G=S.go;
const ST_=(after)=>()=>pickStudent('انتخاب دانش‌آموز',(c,s)=>{App.go('student',s.id);after&&after(c,s)});
const GR=fn=>G('grades',null,fn);
// ───── کلاس‌ها
S.add('classes','plus','درخواست ایجاد کلاس',G('classes',null,click('#newc')));
S.add('classes','list','مشاهده کلاس‌ها',G('classes'));
S.add('classes','inbox','درخواست‌های من از مدیر',G('myreqs'));
S.add('classes','layout-dashboard','نمای کلی کلاس',T('overview'));
S.add('classes','pencil','ویرایش کلاس',()=>pickClass('انتخاب کلاس',c=>Class.edit(c,()=>{})));
S.add('classes','trash-2','درخواست حذف کلاس',()=>pickClass('انتخاب کلاس',c=>Class.remove(c)));
S.add('classes','clock','برنامه تدریس امروز',G('home'));
S.add('classes','house','صفحه خانه',G('home'));
S.add('classes','layers','مدیریت گروه‌ها',T('groups'));
S.add('classes','sparkles','گروه‌بندی هوشمند',T('groups',click('#gp-smart')));
S.add('classes','book-open','دفتر کلاسی',T('journal'));
// ───── دانش‌آموزان
S.add('students','users','فهرست دانش‌آموزان',T('students'));
S.add('students','user-plus','درخواست افزودن دانش‌آموز',T('students',foc('#ns')));
S.add('students','user-minus','درخواست حذف دانش‌آموز',T('students'));
S.add('students','folder-open','پرونده دانش‌آموز',ST_());
S.add('students','pencil','درخواست ویرایش اطلاعات',ST_(()=>click('#ed')()));
S.add('students','notebook-text','یادداشت دبیر',ST_(()=>foc('[data-in=note]')()));
S.add('students','list-checks','برنامه جبرانی',ST_(()=>foc('[data-in=rem]')()));
S.add('students','brain','مهارت‌ها (چه چیزهایی را بلد است)',ST_(()=>foc('[data-in=skills]')()));
S.add('students','triangle-alert','نقاط ضعف دانش‌آموز',ST_(()=>foc('[data-in=weak]')()));
S.add('students','palette','سبک یادگیری',ST_(()=>{const e=$('[data-style]');e&&e.scrollIntoView({block:'center'})}));
S.add('students','message-square','پیام به والدین دانش‌آموز',()=>pickStudent('انتخاب دانش‌آموز',(c,s)=>{Comm.tab='p';Comm.sid=s.id;App.go('comm')}));
S.add('students','sparkles','تحلیل هوشمند دانش‌آموز',()=>pickStudent('انتخاب دانش‌آموز',(c,s)=>{Assistant.pending='تحلیل وضعیت '+s.name;App.go('assistant')}));
S.add('students','chart-line','نمودار پیشرفت دانش‌آموز',()=>pickStudent('انتخاب دانش‌آموز',(c,s)=>{Prog.sc=null;Prog.only=s.id;App.go('progress',c.id)}));
S.add('students','scan-search','آزمون تعیین سطح',ST_(()=>click('#pl')()));
// ───── نمرات
S.add('grades','plus','ثبت نمره',GR(click('#g-add')));
S.add('grades','mic','ثبت صوتی نمره',GR(click('#g-voice')));
S.add('grades','camera','نمره از عکس برگه',GR(click('#g-photo')));
S.add('grades','upload','دریافت فایل نمرات',GR(click('#g-imp')));
S.add('grades','download','خروجی Excel',GR(click('#g-exp')));
S.add('grades','file-text','گزارش تحصیلی',GR(click('#g-rep')));
S.add('grades','sparkles','تحلیل نمرات',GR(click('#g-ai')));
S.add('grades','pencil-line','ویرایش و حذف نمره',GR(click('#g-edit')));
S.add('grades','trophy','رتبه‌بندی کلاس',GR(()=>{Grades.sort='avg';Views.grades($('#view'))}));
S.add('grades','arrow-down-a-z','ترتیب الفبایی',GR(()=>{Grades.sort='name';Views.grades($('#view'))}));
S.add('grades','file-pen','برگه امتحانی',GR(click('#g-sheet')));
S.add('grades','globe','آزمون آنلاین',GR(click('#g-online')));
S.add('grades','chart-line','نمودار پیشرفت',GR(click('#g-prog')));
S.add('grades','percent','ضرایب و نمره نهایی',GR(click('#g-w')));
S.add('grades','file-badge','تولید کارنامه (PDF)',GR(click('#g-card')));
// ───── آزمون، بانک سؤال و تکلیف
S.add('exams','clipboard-plus','آزمون جدید',T('exams',click('#en')));
S.add('exams','clipboard-check','فهرست آزمون‌ها',T('exams'));
S.add('exams','printer','چاپ برگه امتحانی',GR(click('#g-sheet')));
S.add('exams','globe','آزمون آنلاین',GR(click('#g-online')));
S.add('exams','check-check','تصحیح و ثبت آزمون',T('exams',()=>{const b=$('[data-xres]');b?b.click():toast('آزمونی ثبت نشده است')}));
S.add('exams','library','بانک سؤال',G('bank'));
S.add('exams','file-plus','افزودن سؤال به بانک',G('bank',null,click('#bk-add')));
S.add('exams','file-up','ورود گروهی سؤالات',G('bank',null,click('#bk-imp')));
S.add('exams','wand-sparkles','طرح سؤال با دستیار',S.ask('طرح سؤال ۵ تا از بانک'));
S.add('exams','notebook-pen','تکلیف جدید',T('homework',click('#hn')));
S.add('exams','list-todo','بررسی تکالیف',T('homework'));
S.add('exams','send','تکالیف از تلگرام',T('homework',click('#ht')));
// ───── حضور و غیاب
S.add('attendance','calendar-check','ثبت حضور و غیاب',T('attendance'));
S.add('attendance','download','Excel حضور و غیاب',T('attendance',click('#ae')));
S.add('attendance','send','ارسال گزارش به دفتر',T('attendance',click('#as')));
S.add('attendance','bell-ring','اطلاع به والدین غایبان',T('attendance',click('#an')));
S.add('attendance','cpu','دستگاه حضور',T('device'));
S.add('attendance','refresh-cw','همگام‌سازی دستگاه',T('device',click('#ds')));
S.add('attendance','activity','تست دستگاه',T('device',click('#dt')));
S.add('attendance','file-up','ارسال گزارش دستگاه',T('device',click('#dr')));
S.add('attendance','bot','ربات تلگرام',T('telegram'));
S.add('attendance','radio','تست اتصال ربات',T('telegram',click('#ts')));
S.add('attendance','megaphone','اعلان به گروه تلگرام',T('telegram',foc('#am')));
S.add('attendance','link','شناسه گروه تلگرام',T('telegram',foc('#tg')));
S.add('attendance','file-check','گواهی غیبت',T('attendance',click('#ac')));
// ───── گزارش‌ها و نمودار
S.add('reports','chart-line','نمودار پیشرفت دانش‌آموزان',G('progress'));
S.add('reports','trending-up','روند میانگین کلاس',G('progress'));
S.add('reports','sparkles','تحلیل نمرات کلاس',S.ask('تحلیل نمرات'));
S.add('reports','triangle-alert','نیازمند توجه',S.ask('چه کسانی نیازمند توجه‌اند؟'));
S.add('reports','file-clock','گزارش روزانه',()=>Reports.make('daily'));
S.add('reports','calendar-range','گزارش هفتگی',()=>Reports.make('weekly'));
// ───── ارتباطات
S.add('comm','users-round','پیام به والدین',()=>{Comm.tab='p';Comm.sid=null;App.go('comm')});
S.add('comm','building-2','پیام به مدیر',()=>{Comm.tab='m';Comm.sid=null;App.go('comm')});
S.add('comm','handshake','دبیران مدارس دیگر',()=>{Comm.tab='d';Comm.pid=null;App.go('comm')});
S.add('comm','bell','اعلان‌ها',G('notices'));
S.add('comm','check-check','خوانده‌شدن همه اعلان‌ها',G('notices',null,click('#ra')));
S.add('comm','message-square-heart','بازخورد دانش‌آموزان',()=>{Comm.tab='f';App.go('comm')});
// ───── هوش مصنوعی
S.add('smart','sparkles','دستیار هوشمند',G('assistant'));
S.add('smart','mic','فرمان صوتی دستیار',G('assistant',null,click('#mic')));
S.add('smart','wand-sparkles','طرح سؤال از بانک',S.ask('طرح سؤال ۵ تا از بانک'));
S.add('smart','trophy','برترین‌های کلاس',S.ask('رتبه‌بندی کلاس'));
S.add('smart','chart-column','میانگین کلاس‌ها',S.ask('میانگین کلاس‌ها'));
S.add('smart','lightbulb','دستیار تدریس',G('coach'));
// ───── تنظیمات و پروفایل
S.add('settings','user-round','پروفایل',()=>Menu.profile());
S.add('settings','image','تغییر عکس پروفایل',()=>Menu.profile('photo'));
S.add('settings','book-open','درس‌های تدریس',()=>Menu.profile('subjects'));
S.add('settings','school','نام مدرسه',()=>Menu.profile('school'));

S.add('settings','moon','تغییر پوسته',()=>Theme.toggle());
S.add('settings','log-out','خروج از حساب',()=>Auth.logout());

Views.services=el=>{
 const q=$('#q');q.placeholder='جستجوی خدمات...';
 const grid=()=>{
  const t=q.value.trim(),list=S.items.filter(i=>(S.cat==='all'||i.cat===S.cat)&&(!t||i.title.includes(t))&&!(i.need&&window.MentoraAccess&&!MentoraAccess.can(i.need)));
  $('#svgrid').innerHTML=S.cats.map(c=>{
   const xs=list.filter(i=>i.cat===c[0]);
   return xs.length?`<h2 class="sv-sec"><i data-lucide="${c[2]}"></i>${c[1]}</h2><div class="sv-grid">${xs.map(i=>`<button class="sv ${i.soon?'soon':''}" data-i="${S.items.indexOf(i)}"><span class="sv-ic"><i data-lucide="${i.icon}"></i>${i.soon?'<em class="sv-b">به‌زودی</em>':''}</span><span>${i.title}</span></button>`).join('')}</div>`:'';
  }).join('')||'<div class="sv-empty">خدمتی با این نام پیدا نشد</div>';
  icons();
 };
 el.innerHTML=`<div class="sv-head"><h1>خدمات</h1></div>
 <div class="chips"><button class="chip on" data-cat="all"><i data-lucide="layout-grid"></i>همه</button>${S.cats.map(c=>`<button class="chip" data-cat="${c[0]}"><i data-lucide="${c[2]}"></i>${c[1]}</button>`).join('')}</div>
 <div id="svgrid"></div>`;
 S.cat='all';q.oninput=grid;grid();
 el.onclick=e=>{
  const c=e.target.closest('[data-cat]');if(c){S.cat=c.dataset.cat;$$('[data-cat]',el).forEach(x=>x.classList.toggle('on',x===c));grid()}
  const b=e.target.closest('[data-i]');if(!b)return;const i=S.items[b.dataset.i];
  if(i.soon)sheet(i.title,`<p>این قابلیت هنوز پیاده‌سازی نشده است و در مرحله بعدی توسعه به محل اصلی خودش اضافه می‌شود تا شورتکات مستقیماً به همان‌جا برود.</p><div class="sv-note">محل نهایی: ${i.soon}</div>`);
  else i.run();
 };
};
