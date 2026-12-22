const SUBJECTS=['ریاضی','هندسه','آمار و احتمال','حسابان','فیزیک','شیمی','زیست‌شناسی','علوم تجربی','ادبیات فارسی','عربی','زبان انگلیسی','دین و زندگی','تاریخ','جغرافیا','کامپیوتر','هنر'];
// رمز عبور: در نسخه آزمایشی فقط هش ساده در مرورگر نگه‌داری می‌شود (در نسخه واقعی: بک‌اند)
const Pass={
 hash:s=>{let h=5381;for(const ch of 'mentora:'+s)h=((h<<5)+h+ch.charCodeAt(0))|0;return String(h)},
 has:()=>!!localStorage.getItem('mentora-pass'),
 ok:s=>localStorage.getItem('mentora-pass')===Pass.hash(s),
 set:s=>localStorage.setItem('mentora-pass',Pass.hash(s)),
 clear:()=>localStorage.removeItem('mentora-pass')
};
const Menu={
 // منوی همبرگری پنل دبیر (کشوی کناری مثل بقیه پنل‌ها)
 mount(){
  if($('#drw'))return;
  const bg=document.createElement('div');bg.id='drwbg';bg.className='drw-bg';const d=document.createElement('aside');d.id='drw';d.className='drw';document.body.append(bg,d);
  bg.addEventListener('click',()=>this.close());
  d.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;this.close();const f=this[b.dataset.m];if(typeof f==='function')try{f.call(this)}catch(x){console.error(x);toast('خطا در اجرای دستور')}});
 },
 close(){const d=$('#drw'),g=$('#drwbg');d&&d.classList.remove('open');g&&g.classList.remove('open')},
 open(){
  this.mount();
  const t=DB.teacher,nn=DB.notices.filter(n=>!n.read).length,pr=Perm.mine().filter(r=>r.st==='pending').length;
  const it=(a,i,x,n,o)=>(window.MentoraAccess&&!MentoraAccess.can(a))?'':`<button class="mi ${o||''}" data-m="${a}"><i data-lucide="${i}"></i>${x}${n?`<span class="badge r" style="margin-inline-start:auto">${fa(n)}</span>`:''}</button>`;
  $('#drw').innerHTML=`<div class="drw-u click" data-m="profile"><span class="avatar">${t.photo?`<img src="${t.photo}" alt="">`:esc(t.name[0]||'؟')}</span><div><b>${esc(t.name)}</b><small>دبیر · ${esc(t.school||'')}</small></div></div>
  <div class="grp">ابزارهای تدریس</div>${it('bank','library','بانک سؤالات')+it('records','table-2','مرور و فیلتر اطلاعات')+it('prog','chart-line','نمودار پیشرفت دانش‌آموزان')+it('comm','messages-square','ارتباطات')}
  <div class="grp">ابزارهای پیشرفته</div>${it('charts','chart-spline','نمودارهای تعاملی')+it('calendar','calendar-days','تقویم تعاملی')+it('tasks','list-checks','مدیریت کارها')+it('files','folder-up','مرکز فایل‌ها')}
  <div class="grp">پیام و درخواست</div>${it('msgs','bell','پیام‌ها و اعلان‌ها',nn)+it('myreqs','inbox','درخواست‌های من از مدیر',pr)}
  <div class="grp">حساب کاربری</div>${it('profile','user-round','پروفایل')+it('access','shield-check','سطح دسترسی من')+it('dash','layout-dashboard','شخصی‌سازی داشبورد')}
  <hr>${it('theme',Theme.isDark()?'sun':'moon','تغییر پوسته')+it('out','log-out','خروج از حساب کاربری',0,'out')}`;
  icons();
  requestAnimationFrame(()=>{$('#drw').classList.add('open');$('#drwbg').classList.add('open')});
 },
 myreqs(){App.go('myreqs')},
  docs(){closeSheet();App.go('docs')},
 comm(){closeSheet();App.go('comm')},
 bank(){closeSheet();App.go('bank')},
 prog(){closeSheet();App.go('progress')},
 records(){closeSheet();App.go('records')},
 sheet(){closeSheet();App.go('sheet')},bulk(){closeSheet();App.go('bulk')},charts(){closeSheet();App.go('charts')},compare(){closeSheet();App.go('compare')},calendar(){closeSheet();App.go('calendar')},tasks(){closeSheet();App.go('tasks')},builder(){closeSheet();App.go('builder')},files(){closeSheet();App.go('files')},
 msgs(){closeSheet();App.go('notices')},
 access(){closeSheet();App.go('access')},
 dash(){closeSheet();window.MentoraUI&&MentoraUI.customizeDash()},
 theme(){Theme.toggle()},
 // focus: 'photo' | 'subjects' | 'school'
 profile(focus){
  const t=DB.teacher,d={name:t.name,school:t.school,subjects:[...t.subjects],photo:t.photo};
  const av=()=>d.photo?`<img src="${d.photo}" alt="">`:esc(d.name[0]||'؟');
  const draw=()=>{
   $('#sheetBody').innerHTML=`<div class="pf"><div class="avatar">${av()}</div><div class="xbtns" style="justify-content:center;margin-top:8px"><button class="btn o" id="ph-btn"><i data-lucide="camera"></i>تغییر عکس</button>${d.photo?'<button class="btn o" id="ph-rm"><i data-lucide="trash-2"></i>حذف عکس</button>':''}</div><input type="file" id="ph-file" accept="image/*" hidden></div>
   <div class="field"><label>نام</label><input data-f="name" value="${esc(d.name)}"></div>
   <div class="field"><label>نام مدرسه (روی برگه امتحانی چاپ می‌شود)</label><input id="p-sc" data-f="school" value="${esc(d.school||'')}"></div>
   <div class="field"><label>کد ملی</label><input value="${t.nid}" disabled></div>
   <div class="card" id="sj-box" style="box-shadow:none"><div class="row" style="border:0;padding:0 0 6px"><b>درس‌هایی که تدریس می‌کنید</b><span class="badge ${d.subjects.length?'g':'y'}">${fa(d.subjects.length)} درس</span></div>
   <p class="mu" style="margin:0 0 8px">یک دبیر می‌تواند چند درس داشته باشد؛ هر تعداد که لازم است انتخاب کنید.</p>
   <div class="tags">${SUBJECTS.concat(d.subjects.filter(x=>!SUBJECTS.includes(x))).map(x=>`<button class="chip ${d.subjects.includes(x)?'on':''}" data-sj="${esc(x)}">${esc(x)}</button>`).join('')}</div>
   <div class="inline"><input id="sj-n" placeholder="درس دیگر..."><button class="btn o" id="sj-add"><i data-lucide="plus"></i></button></div></div>
   <button class="btn" id="psv" style="width:100%;justify-content:center">ذخیره</button>`;icons()};
  sheet('پروفایل','');draw();
  const b=$('#sheetBody');
  b.oninput=e=>{const f=e.target.dataset.f;if(f)d[f]=e.target.value};
  b.onchange=e=>{
   if(e.target.id!=='ph-file'||!e.target.files[0])return;
   const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const S=256,k=Math.min(1,S/Math.min(im.width,im.height)),cv=document.createElement('canvas');
     const w=Math.round(im.width*k),h=Math.round(im.height*k);cv.width=S;cv.height=S;const x=cv.getContext('2d'),sz=Math.min(im.width,im.height);
     x.drawImage(im,(im.width-sz)/2,(im.height-sz)/2,sz,sz,0,0,S,S);d.photo=cv.toDataURL('image/jpeg',.82);draw();toast('عکس انتخاب شد؛ برای اعمال، «ذخیره» را بزنید')};im.onerror=()=>toast('فایل تصویر معتبر نیست');im.src=r.result};r.readAsDataURL(e.target.files[0])};
  b.onclick=e=>{
   if(e.target.closest('#ph-btn'))$('#ph-file').click();
   if(e.target.closest('#ph-rm')){d.photo=null;draw()}
   const sj=e.target.closest('[data-sj]');if(sj){const v=sj.dataset.sj;d.subjects=d.subjects.includes(v)?d.subjects.filter(x=>x!==v):[...d.subjects,v];draw()}
   if(e.target.closest('#sj-add')){const v=$('#sj-n').value.trim();if(!v)return;if(!d.subjects.includes(v))d.subjects.push(v);draw()}
   if(e.target.closest('#psv')){
    if(!d.name.trim())return toast('نام را وارد کنید');
    if(!d.subjects.length)return toast('حداقل یک درس انتخاب کنید');
    Object.assign(t,{name:d.name.trim(),school:d.school.trim(),subjects:d.subjects,photo:d.photo});saveTeacher();
    closeSheet();toast('پروفایل ذخیره شد');App.avatar();App.go(App.cur,App.param,'back')}
  };
  if(focus==='photo')$('#ph-file').click();
  if(focus==='subjects')$('#sj-box').scrollIntoView();
  if(focus==='school'){const i=$('#p-sc');i.scrollIntoView();i.focus()}
 },
 out(){Auth.logout()}
};
