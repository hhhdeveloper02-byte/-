// ثبت‌نام و ورود چندکاربره (نسخه آزمایشی: در مرورگر؛ نسخه واقعی ← بک‌اند + JWT/RBAC)
const hs=Pass.hash;
const Users={
 all(){try{return JSON.parse(localStorage.getItem('mentora-users')||'null')||this.seed()}catch(e){return this.seed()}},
 save(a){localStorage.setItem('mentora-users',JSON.stringify(a))},
 seed(){const sc=SCHOOL,a=[
  {role:'teacher',id:'0012345678',name:'سارا احمدی',pw:hs('1234'),school:sc},
  {role:'student',id:'1234507919',name:'علی رضایی',pw:hs('1234'),school:sc},
  {role:'parent',id:'0987654321',name:'آقای رضایی',pw:hs('1234'),child:'1234507919'},
  {role:'admin',kind:'school',id:'0099999999',name:'مدیر نمونه',pw:hs('1234'),school:sc},
  {role:'admin',kind:'super',id:'0011111111',name:'مدیر کل منتورا',pw:hs('1234')}];this.save(a);return a},
 find(role,id,kind){return this.all().find(u=>u.role===role&&u.id===id&&(role!=='admin'||u.kind===kind))},
 of(role,school){return this.all().filter(u=>u.role===role&&(!school||u.school===school))},
 add(u){const a=this.all();a.push(u);this.save(a)},
 upd(u){this.save(this.all().map(x=>x.role===u.role&&x.id===u.id&&x.kind===u.kind?u:x))}
};
(()=>{try{if(localStorage.getItem('mentora-mig')==='11')return;
 let u=JSON.parse(localStorage.getItem('mentora-users')||'null');
 if(u){u=u.filter(x=>!(x.role==='parent'&&!/^\d{10}$/.test(String(x.id))));u.forEach(x=>{if(x.school)x.school=SCHOOL});
  if(!u.some(x=>x.role==='parent'&&x.id==='0987654321'))u.push({role:'parent',id:'0987654321',name:'آقای رضایی',pw:Pass.hash('1234'),child:'1234507919'});
  localStorage.setItem('mentora-users',JSON.stringify(u))}
 localStorage.setItem('mentora-schools',JSON.stringify([{name:SCHOOL,on:true,ok:true}]));
 localStorage.setItem('mentora-mig','11')}catch(e){}})();
const Schools={
 all(){try{return JSON.parse(localStorage.getItem('mentora-schools')||'null')||this.seed()}catch(e){return this.seed()}},
 save(a){localStorage.setItem('mentora-schools',JSON.stringify(a))},
 seed(){const a=[{name:SCHOOL,on:true,ok:true}];this.save(a);return a}
};
const Auth={
 role:'teacher',kind:null,mode:'in',
 roles:[['student','دانش‌آموز','backpack'],['teacher','دبیر','presentation'],['admin','مدیر','shield-check'],['parent','والدین','users-round']],
 user:()=>localStorage.getItem('mentora-auth'),
 me(){return Users.find(localStorage.getItem('mentora-role'),localStorage.getItem('mentora-auth'),localStorage.getItem('mentora-kind')||undefined)},
 render(){
  const r=this.role,p=r==='parent',adm=r==='admin',reg=this.mode==='up',L=$('#login');
  const head=`<div class="logo">م</div><h1>${reg?'ثبت‌نام در':'ورود به'} منتورا</h1>`;
  if(adm&&!this.kind){
   L.innerHTML=`<div class="login-box">${head}<p class="mu">نوع مدیریت را انتخاب کنید</p>
   <button class="mi" data-k="super"><i data-lucide="server-cog"></i>مدیریت کل سیستم</button><button class="mi" data-k="school"><i data-lucide="school"></i>مدیر مدرسه</button>
   <button class="btn o" id="bk" style="width:100%;justify-content:center;margin-top:10px">بازگشت</button></div>`;icons();
   $$('[data-k]').forEach(b=>b.onclick=()=>{this.kind=b.dataset.k;this.render()});$('#bk').onclick=()=>{this.role='teacher';this.render()};return}
  const sch=[{name:SCHOOL}],needSch=reg&&(r==='teacher'||r==='student'||(adm&&this.kind==='school'));
  L.innerHTML=`<div class="login-box">${head}${adm?`<p class="mu">${this.kind==='super'?'مدیریت کل سیستم':'مدیر مدرسه'} · <a class="link" id="chg">تغییر</a></p>`:'<p class="mu">نقش خود را انتخاب کنید</p>'}
  <div class="roles">${this.roles.map(x=>`<button class="role ${x[0]===r?'on':''}" data-role="${x[0]}"><i data-lucide="${x[2]}"></i>${x[1]}</button>`).join('')}</div>
  <div class="seg"><button class="${reg?'':'on'}" data-m="in">ورود</button><button class="${reg?'on':''}" data-m="up">ثبت‌نام</button></div>
  ${reg?'<div class="field"><label>نام و نام خانوادگی</label><input id="lnm"></div>':''}
  <div class="field"><label>${p?'کد ملی والد':'کد ملی'}</label><input id="lid" inputmode="numeric" maxlength="10"></div>
  ${needSch?`<div class="field"><label>مدرسه</label><select id="lsc">${sch.map(s=>`<option>${esc(s.name)}</option>`).join('')}</select></div>`:''}
  ${reg&&p?'<div class="field"><label>کد ملی فرزند (ثبت‌نام‌شده در منتورا)</label><input id="lch" inputmode="numeric" maxlength="10"></div>':''}
  <div class="field"><label>رمز عبور</label><input id="lpw" type="password"></div>
  ${reg?'<div class="field"><label>تکرار رمز</label><input id="lp2" type="password"></div>':''}
  <button class="btn" id="go">${reg?'ایجاد حساب':'ورود'}</button><p class="mu" style="text-align:center">نمونه: کد ملی دمو با رمز ۱۲۳۴ — دبیر ۰۰۱۲۳۴۵۶۷۸ · دانش‌آموز ۱۲۳۴۵۰۷۹۱۹ · والد ۰۹۸۷۶۵۴۳۲۱ · مدیر مدرسه ۰۰۹۹۹۹۹۹۹۹ · مدیر کل ۰۰۱۱۱۱۱۱۱۱</p></div>`;
  icons();
  $$('.role').forEach(b=>b.onclick=()=>{this.role=b.dataset.role;this.kind=null;this.render()});
  $$('[data-m]').forEach(b=>b.onclick=()=>{this.mode=b.dataset.m;this.render()});
  const c=$('#chg');if(c)c.onclick=()=>{this.kind=null;this.render()};
  $('#go').onclick=()=>reg?this.signup():this.login();
 },
 val(i){const e=$(i);return e?e.value.trim():''},
 check(){const v=en(this.val('#lid'));
  if(!/^\d{10}$/.test(v))return toast('کد ملی ۱۰ رقمی را وارد کنید'),null;return v},
 login(){
  const v=this.check();if(!v)return;const u=Users.find(this.role,v,this.kind);
  if(!u)return toast('حسابی با این مشخصات نیست؛ ابتدا ثبت‌نام کنید');
  if(u.blocked)return toast('این حساب مسدود شده است');
  if(u.pw!==hs($('#lpw').value))return toast('رمز عبور نادرست است');
  this.enter(u)},
 signup(){
  const v=this.check();if(!v)return;const n=this.val('#lnm'),pw=$('#lpw').value,r=this.role,k=this.kind;
  if(n.length<3)return toast('نام را وارد کنید');if(pw.length<4)return toast('رمز باید حداقل ۴ نویسه باشد');
  if(pw!==$('#lp2').value)return toast('تکرار رمز یکسان نیست');
  if(Users.find(r,v,k))return toast('این کد ملی قبلاً ثبت‌نام کرده است');
  const u={role:r,id:v,name:n,pw:hs(pw)};if(k)u.kind=k;
  if($('#lsc')){u.school=$('#lsc').value;if(!u.school)return toast('مدرسه‌ای فعال نیست')}
  if(r==='admin'&&k==='school'&&Users.all().some(x=>x.kind==='school'&&x.school===u.school))return toast('برای این مدرسه قبلاً مدیر ثبت شده است');
  if(r==='parent'){const ch=en(this.val('#lch'));if(!Users.find('student',ch)&&!DB.classes.some(c=>c.students.some(s=>s.nid===ch)))return toast('دانش‌آموزی با این کد ملی یافت نشد');u.child=ch}
  Users.add(u);this.enter(u)},
 enter(u){
  localStorage.removeItem('mentora-sid');
  const nid=u.role==='student'?u.id:u.child;
  if(nid){let f=DB.classes.flatMap(c=>c.students).find(s=>s.nid===nid);
   if(!f&&u.role==='student'){f={id:NEXT_ID++,name:u.name,grades:{}};DB.classes[0].students.push(f);initStudent(f);f.nid=nid}
   if(f)localStorage.setItem('mentora-sid',f.id)}
  if(u.role==='teacher'){DB.teacher.name=u.name;DB.teacher.nid=u.id;if(u.school)DB.teacher.school=u.school}
  localStorage.setItem('mentora-role',u.role);localStorage.setItem('mentora-kind',u.kind||'');
  localStorage.setItem('mentora-auth',u.id);App.start()},
 logout(){['auth','sid','role','kind'].forEach(k=>localStorage.removeItem('mentora-'+k));closeSheet();['drw','drwbg'].forEach(i=>{const o=$('#'+i);if(o)o.remove()});$('#menuBtn').innerHTML='<i data-lucide="menu"></i>';$('#nav').style.gridTemplateColumns='';App.stop()}
};
