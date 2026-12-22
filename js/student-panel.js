// پنل دانش‌آموز: ثبت اطلاعات «سال قبل» (فقط توسط خود دانش‌آموز) و «امسال» (مشترک با دبیر و دستیار)
const SP={
 me(){return studentOf(localStorage.getItem('mentora-sid'))},
 start(){
  const f=this.me();$('#login').hidden=true;$('#app').hidden=false;
  const n=$('#nav');n.classList.add('two');
  n.innerHTML='<div class="brand"><b>م</b>منتورا</div><button data-go="sp_prev" data-root="1"><i data-lucide="history"></i>سال قبل</button><button data-go="sp_cur" data-root="1"><i data-lucide="calendar-check"></i>امسال</button>';
  $('#avatarBtn').textContent=f.s.name[0];$('#avatarBtn').onclick=()=>toast(f.s.name+' · '+f.c.name);
  $('#menuBtn').onclick=()=>{
   sheet('منو','<button class="mi" data-m="t"><i data-lucide="moon"></i>تغییر پوسته</button><button class="mi out" data-m="o"><i data-lucide="log-out"></i>خروج از حساب کاربری</button>');
   $('#sheetBody').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;if(b.dataset.m==='t'){Theme.toggle();closeSheet()}else Auth.logout()};
  };
  App.hist=[];App.cur=null;App.go('sp_cur',null,'reset');
 }
};
const spNum=v=>parseFloat(en(String(v)).replace('٫','.'));
Views.sp_prev=el=>{
 const{s,c}=SP.me(),d={school:s.prev,avg:s.prevAvg,items:(s.prevYear?s.prevYear.items:Place.topicsFor(c).map(t=>({t,v:null}))).map(x=>({...x}))};
 const draw=()=>{
  el.innerHTML=`<div class="sec"><h2>سال قبل</h2></div><p class="mu">اطلاعات تحصیلی سال گذشته را وارد کنید. دبیر آن را می‌بیند ولی نمی‌تواند تغییرش دهد.</p>
  <div class="card"><div class="field"><label>مدرسه قبلی</label><input data-k="school" value="${esc(d.school)}"></div><div class="field"><label>معدل سال قبل (از ۲۰)</label><input data-k="avg" inputmode="decimal" value="${esc(d.avg)}"></div></div>
  <div class="card"><h3>نمره مباحث سال قبل (۰ تا ۲۰)</h3>${d.items.map((x,i)=>`<div class="row"><span>${esc(x.t)}</span><input class="sc-in" data-v="${i}" inputmode="decimal" value="${x.v==null?'':x.v}"></div>`).join('')}
  <div class="inline" style="margin-top:8px"><input id="sp-n" placeholder="مبحث دیگر..."><button class="btn o" id="sp-add" aria-label="افزودن"><i data-lucide="plus"></i></button></div></div>
  <button class="btn" id="sp-ok" style="width:100%;justify-content:center">ذخیره</button>`;icons();
 };
 draw();
 el.oninput=e=>{const D=e.target.dataset;if(D.k)d[D.k]=e.target.value;if(D.v!=null){const v=spNum(e.target.value);d.items[D.v].v=isNaN(v)?null:v}};
 el.onclick=e=>{
  if(e.target.closest('#sp-add')){const v=$('#sp-n').value.trim();if(v){d.items.push({t:v,v:null});draw()}}
  if(e.target.closest('#sp-ok')){
   const a=spNum(d.avg),it=d.items.filter(x=>x.v!=null);
   if(!String(d.school).trim())return toast('نام مدرسه قبلی را وارد کنید');
   if(isNaN(a)||a<0||a>20)return toast('معدل باید بین ۰ و ۲۰ باشد');
   if(it.some(x=>x.v<0||x.v>20))return toast('نمره مباحث باید بین ۰ و ۲۰ باشد');
   s.prev=String(d.school).trim();s.prevAvg=a;s.prevYear={items:it,at:todayStr()};toast('اطلاعات سال قبل ذخیره شد');
  }
 };
};
Views.sp_cur=el=>{
 const{s,c}=SP.me();
 let L=(s.place?s.place.items:[]).map(x=>({...x}));
 const draw=()=>{
  const p=s.place;
  el.innerHTML=`<div class="sec"><h2>امسال</h2></div><p class="mu">${esc(c.name)} — نمره مباحث را شما، دبیر و دستیار هوشمند ثبت می‌کنید. موارد ثبت‌شده توسط دبیر و دستیار فقط قابل مشاهده است.</p>
  ${p&&p.avg!=null?`<div class="kpis"><div class="kpi"><b>${fmt(p.avg)}</b><span>میانگین مباحث</span></div><div class="kpi"><b style="font-size:13px">${Place.level(p.avg)[0]}</b><span>سطح</span></div><div class="kpi"><b>${fa(s.weak.length)}</b><span>نقطه ضعف</span></div></div>`:''}
  <div class="card"><h3>مباحث امسال</h3>${L.map((x,i)=>`<div class="row"><span>${esc(x.t)}<small>${Place.src[x.by||'teacher']}${x.note?' · '+esc(x.note):''}</small></span>${x.by==='student'?`<input class="sc-in" data-v="${i}" inputmode="decimal" value="${x.v==null?'':x.v}">`:`<span class="badge ${x.v==null?'':tone(x.v)}">${x.v==null?'—':fa(x.v)}</span>`}</div>`).join('')||'<p class="mu">هنوز موردی ثبت نشده است.</p>'}
  <div class="inline" style="margin:8px 0"><input id="sp-t" placeholder="مبحث"><input id="sp-v" class="sc-in" placeholder="نمره" inputmode="decimal"><button class="btn o" id="sp-add" aria-label="افزودن"><i data-lucide="plus"></i></button></div>
  <button class="btn" id="sp-ok" style="width:100%;justify-content:center">ذخیره</button></div>
  <div class="card"><h3>نقاط قوت و ضعف</h3><div class="tags">${s.skills.map(x=>`<span class="tag t-g">${esc(x)}</span>`).join('')}${s.weak.map(x=>`<span class="tag t-r">${esc(x)}</span>`).join('')||''}</div></div>
  <div class="card"><h3>برنامه جبرانی</h3>${s.remedial.map((r,i)=>`<label class="row"><span class="${r.done?'done':''}">${esc(r.t)}</span><input type="checkbox" data-rem="${i}" ${r.done?'checked':''}></label>`).join('')||'<p class="mu">برنامه‌ای ثبت نشده است.</p>'}</div>`;icons();
 };
 draw();
 el.oninput=e=>{const i=e.target.dataset.v;if(i!=null){const v=spNum(e.target.value);L[i].v=isNaN(v)?null:v}};
 el.onchange=e=>{const i=e.target.dataset.rem;if(i!=null){s.remedial[i].done=e.target.checked;draw()}};
 el.onclick=e=>{
  if(e.target.closest('#sp-add')){const t=$('#sp-t').value.trim(),v=spNum($('#sp-v').value);
   if(!t||isNaN(v)||v<0||v>20)return toast('نام مبحث و نمره (۰ تا ۲۰) را وارد کنید');L.push({t,v,by:'student'});draw()}
  if(e.target.closest('#sp-ok')){
   const it=L.filter(x=>x.v!=null||x.k);
   if(!it.length)return toast('حداقل یک مبحث ثبت کنید');
   if(it.some(x=>x.v!=null&&(x.v<0||x.v>20)))return toast('نمره‌ها باید بین ۰ و ۲۰ باشند');
   Place.save(s,it);L=s.place.items.map(x=>({...x}));toast('ذخیره شد');draw()}
 };
};
