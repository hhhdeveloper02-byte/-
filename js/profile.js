// پروفایل دانش‌آموز — هم‌ویژگی با پروفایل دبیر: عکس، نام، مدرسه، کد ملی، درس‌ها و رمز عبور
const SPf={
 open(){
  const u=Auth.me(),f=Panel.child();if(!u||!f)return;const{s,c}=f;
  const d={name:u.name,photo:u.photo||null,subjects:[...(u.subjects||[])]};
  const av=()=>d.photo?`<img src="${d.photo}" alt="">`:esc(d.name[0]||'؟');
  const draw=()=>{
   $('#sheetBody').innerHTML=`<div class="pf"><div class="avatar">${av()}</div><div class="xbtns" style="justify-content:center;margin-top:8px"><button class="btn o" id="ph-btn"><i data-lucide="camera"></i>تغییر عکس</button>${d.photo?'<button class="btn o" id="ph-rm"><i data-lucide="trash-2"></i>حذف عکس</button>':''}</div><input type="file" id="ph-file" accept="image/*" hidden></div>
   <div class="field"><label>نام</label><input data-f="name" value="${esc(d.name)}"></div>
   <div class="field"><label>نام مدرسه</label><input value="${esc(u.school||SCHOOL)}" disabled></div>
   <div class="field"><label>کلاس</label><input value="${esc(c.name)}" disabled></div>
   <div class="field"><label>کد ملی</label><input value="${esc(u.id)}" disabled></div>
   <div class="card" style="box-shadow:none"><div class="row" style="border:0;padding:0 0 6px"><b>درس‌هایی که می‌خوانید</b><span class="badge ${d.subjects.length?'g':'y'}">${fa(d.subjects.length)} درس</span></div>
   <p class="mu" style="margin:0 0 8px">هر تعداد درس که لازم است انتخاب کنید.</p>
   <div class="tags">${SUBJECTS.concat(d.subjects.filter(x=>!SUBJECTS.includes(x))).map(x=>`<button class="chip ${d.subjects.includes(x)?'on':''}" data-sj="${esc(x)}">${esc(x)}</button>`).join('')}</div>
   <div class="inline"><input id="sj-n" placeholder="درس دیگر..."><button class="btn o" id="sj-add"><i data-lucide="plus"></i></button></div></div>
   <div class="card" style="box-shadow:none"><b>رمز عبور</b><p class="mu" style="margin:2px 0 8px">برای تغییر رمز، رمز فعلی و رمز جدید را وارد کنید.</p>
   <div class="field"><label>رمز فعلی</label><input id="pw-o" type="password" autocomplete="current-password"></div>
   <div class="field"><label>رمز جدید (حداقل ۴ نویسه)</label><input id="pw-n" type="password" autocomplete="new-password"></div>
   <div class="field"><label>تکرار رمز جدید</label><input id="pw-r" type="password" autocomplete="new-password"></div></div>
   <button class="btn" id="psv" style="width:100%;justify-content:center">ذخیره</button>`;icons()};
  sheet('پروفایل','');draw();
  const b=$('#sheetBody');
  b.oninput=e=>{const k=e.target.dataset.f;if(k)d[k]=e.target.value};
  b.onchange=e=>{
   if(e.target.id!=='ph-file'||!e.target.files[0])return;
   const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const S=256,cv=document.createElement('canvas');cv.width=S;cv.height=S;const x=cv.getContext('2d'),sz=Math.min(im.width,im.height);
    x.drawImage(im,(im.width-sz)/2,(im.height-sz)/2,sz,sz,0,0,S,S);d.photo=cv.toDataURL('image/jpeg',.82);draw();toast('عکس انتخاب شد؛ برای اعمال، «ذخیره» را بزنید')};im.onerror=()=>toast('فایل تصویر معتبر نیست');im.src=r.result};r.readAsDataURL(e.target.files[0])};
  b.onclick=e=>{
   if(e.target.closest('#ph-btn'))$('#ph-file').click();
   if(e.target.closest('#ph-rm')){d.photo=null;draw()}
   const sj=e.target.closest('[data-sj]');if(sj){const v=sj.dataset.sj;d.subjects=d.subjects.includes(v)?d.subjects.filter(x=>x!==v):[...d.subjects,v];draw()}
   if(e.target.closest('#sj-add')){const v=$('#sj-n').value.trim();if(!v)return;if(!d.subjects.includes(v))d.subjects.push(v);draw()}
   if(e.target.closest('#psv')){
    const o=$('#pw-o').value,n=$('#pw-n').value,r=$('#pw-r').value;
    if(!d.name.trim())return toast('نام را وارد کنید');
    if(n||r||o){
     if(u.pw!==Pass.hash(o))return toast('رمز فعلی نادرست است');
     if(n.length<4)return toast('رمز باید حداقل ۴ نویسه باشد');
     if(n!==r)return toast('تکرار رمز با رمز جدید یکسان نیست');
     u.pw=Pass.hash(n)}
    u.name=d.name.trim();u.photo=d.photo;u.subjects=d.subjects;s.name=u.name;
    try{Users.upd(u)}catch(x){return toast('حافظه مرورگر پر است؛ عکس کوچک‌تری انتخاب کنید')}
    closeSheet();toast('پروفایل ذخیره شد');Panel.avatarSet(u);Panel.drawerBuild(u);App.go(App.cur,App.param,'back')}
  };
 }
};
