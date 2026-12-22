// بارگذاری مدارک دبیر — خدمات ← مدارک من
// فایل‌ها در IndexedDB مرورگر ذخیره می‌شوند (نسخه آزمایشی؛ در نسخه واقعی ← بک‌اند/فضای ابری).
// قابلیت‌ها: بارگذاری چندفایلی، نام‌گذاری، دسته‌بندی، تاریخ مدرک (شمسی)، جستجو با نام،
// فیلتر دسته و بازه تاریخ، مرتب‌سازی، مشاهده/دریافت، تغییر نام و حذف.
const DocDB={
 p:null,
 open(){return this.p||(this.p=new Promise((ok,no)=>{
  if(!window.indexedDB)return no(new Error('no-idb'));
  const r=indexedDB.open('mentora-docs',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('files',{keyPath:'id'});
  r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}))},
 async tx(mode,fn){const db=await this.open();return new Promise((ok,no)=>{
  const t=db.transaction('files',mode),r=fn(t.objectStore('files'));
  t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>no(t.error);t.onabort=()=>no(t.error)})},
 all(){return this.tx('readonly',s=>s.getAll())},
 put(d){return this.tx('readwrite',s=>s.put(d))},
 del(id){return this.tx('readwrite',s=>s.delete(id))}
};
const Docs={
 CATS:['مدرک تحصیلی','حکم و قرارداد','گواهی دوره و تشویق‌نامه','هویتی (شناسنامه / کارت ملی)','طرح درس و محتوای آموزشی','سایر'],
 MAX:15*1024*1024,
 f:{q:'',cat:'all',from:'',to:'',sort:'new'},
 list:[],pend:[],
 // تاریخ شمسی امروز به‌صورت عدد yyyymmdd (مثلاً ۱۴۰۵۰۸۲۵ → 14050825)
 today(){const p=new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn',{year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date()),g=t=>+p.find(x=>x.type===t).value;
  return g('year')*10000+g('month')*100+g('day')},
 // ورودی کاربر مثل «۱۴۰۵/۸/۲۵» یا «1405-08-25» ← عدد، یا null اگر نامعتبر
 parse(s){s=en(String(s||'')).trim();if(!s)return null;const m=s.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/);if(!m)return NaN;
  const y=+m[1],mo=+m[2],d=+m[3];if(mo<1||mo>12||d<1||d>(mo<=6?31:30)||y<1300||y>1500)return NaN;return y*10000+mo*100+d},
 show(k){k=String(k);return fa(k.slice(0,4)+'/'+k.slice(4,6)+'/'+k.slice(6,8))},
 size(b){return b<1024?fa(b)+' بایت':b<1048576?fa((b/1024).toFixed(0))+' کیلوبایت':fa((b/1048576).toFixed(1))+' مگابایت'},
 icon(d){const m=d.mime||'',n=(d.fname||'').toLowerCase();
  return m.startsWith('image/')?'image':m==='application/pdf'?'file-text':/\.(docx?|odt)$/.test(n)?'file-type':/\.(xlsx?|csv)$/.test(n)?'sheet':/\.(zip|rar|7z)$/.test(n)?'archive':m.startsWith('video/')?'film':'file'},
 owner(){return DB.teacher.nid||DB.teacher.name},
 async load(){try{this.list=(await DocDB.all()).filter(d=>d.owner===this.owner())}catch(e){this.list=[];this.err=true}},
 filtered(){
  const f=this.f,q=f.q.trim(),a=this.parse(f.from),b=this.parse(f.to);
  let L=this.list.filter(d=>(!q||(d.title+' '+d.fname+' '+d.cat).includes(q))&&(f.cat==='all'||d.cat===f.cat)&&(!a||d.dkey>=a)&&(!b||d.dkey<=b));
  const s={new:(x,y)=>y.dkey-x.dkey||y.added-x.added,old:(x,y)=>x.dkey-y.dkey||x.added-y.added,name:(x,y)=>x.title.localeCompare(y.title,'fa'),big:(x,y)=>y.size-x.size};
  return L.sort(s[f.sort]||s.new)},
 item(d){return`<div class="dc-it searchable" data-id="${d.id}"><span class="it"><i data-lucide="${this.icon(d)}"></i></span>
  <div class="dc-m"><b>${esc(d.title)}</b><small>${esc(d.cat)} · ${this.show(d.dkey)} · ${this.size(d.size)}</small><small class="dc-fn">${esc(d.fname)}</small></div>
  <div class="dc-a"><button class="ic sm" data-dv="${d.id}" aria-label="مشاهده"><i data-lucide="eye"></i></button><button class="ic sm" data-dd="${d.id}" aria-label="دریافت"><i data-lucide="download"></i></button><button class="ic sm" data-dr="${d.id}" aria-label="تغییر نام"><i data-lucide="pencil-line"></i></button><button class="ic sm dc-x" data-dx="${d.id}" aria-label="حذف"><i data-lucide="trash-2"></i></button></div></div>`},
 drawList(){
  const L=this.filtered(),box=$('#dc-list');if(!box)return;
  const a=this.parse(this.f.from),b=this.parse(this.f.to);
  $('#dc-sum').innerHTML=this.err?'حافظه مرورگر در دسترس نیست؛ مدارک ذخیره نمی‌شوند.':a!==a||b!==b?'<span style="color:var(--r)">قالب تاریخ باید مثل ۱۴۰۵/۰۸/۲۵ باشد.</span>':`${fa(L.length)} مدرک از ${fa(this.list.length)}`;
  box.innerHTML=L.map(d=>this.item(d)).join('')||`<div class="dc-empty"><i data-lucide="folder-open"></i><p>${this.list.length?'مدرکی با این فیلترها پیدا نشد':'هنوز مدرکی بارگذاری نکرده‌اید'}</p></div>`;
  icons()},
 view(el){
  const f=this.f,cats=['all',...this.CATS];
  el.innerHTML=`<div class="sec"><h2>مدارک من</h2><button class="btn" id="dc-up"><i data-lucide="file-up"></i>بارگذاری مدرک</button></div>
  <p class="mu">مدارک شخصی و شغلی خود را اینجا نگه دارید؛ با نام‌گذاری، دسته و تاریخ مدرک می‌توانید سریع پیدایشان کنید.</p>
  <div class="card dc-f"><h3><i data-lucide="list-filter"></i>فیلتر و جستجو</h3>
   <label class="search dc-s"><i data-lucide="search"></i><input id="dc-q" placeholder="جستجو در نام مدرک..." value="${esc(f.q)}"></label>
   <div class="xgrid" style="margin-top:10px"><div class="field"><label>از تاریخ</label><input class="f-in" id="dc-from" inputmode="numeric" placeholder="۱۴۰۵/۰۱/۰۱" value="${esc(f.from)}" dir="ltr"></div>
   <div class="field"><label>تا تاریخ</label><input class="f-in" id="dc-to" inputmode="numeric" placeholder="۱۴۰۵/۱۲/۲۹" value="${esc(f.to)}" dir="ltr"></div></div>
   <div class="chips" id="dc-cats">${cats.map(c=>`<button class="chip ${f.cat===c?'on':''}" data-cat2="${esc(c)}">${c==='all'?'همه دسته‌ها':esc(c)}</button>`).join('')}</div>
   <div class="dc-row2"><select class="f-in" id="dc-sort">${[['new','جدیدترین'],['old','قدیمی‌ترین'],['name','نام (الفبایی)'],['big','حجم (بزرگ‌ترین)']].map(o=>`<option value="${o[0]}" ${f.sort===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select>
   <button class="btn o" id="dc-reset"><i data-lucide="rotate-ccw"></i>پاک کردن فیلترها</button></div></div>
  <div class="mu" id="dc-sum" style="margin:6px 4px"></div><div id="dc-list"></div>`;
  this.drawList();
  const re=()=>this.drawList();
  el.oninput=e=>{const t=e.target;if(t.id==='dc-q')f.q=t.value;else if(t.id==='dc-from')f.from=t.value;else if(t.id==='dc-to')f.to=t.value;else return;re()};
  el.onchange=e=>{if(e.target.id==='dc-sort'){f.sort=e.target.value;re()}};
  el.onclick=e=>{
   const g=s=>e.target.closest(s);
   if(g('#dc-up'))return this.upload();
   const c=g('[data-cat2]');if(c){f.cat=c.dataset.cat2;$$('[data-cat2]',el).forEach(x=>x.classList.toggle('on',x===c));return re()}
   if(g('#dc-reset')){Object.assign(f,{q:'',cat:'all',from:'',to:'',sort:'new'});return this.view(el)}
   const v=g('[data-dv]'),d=g('[data-dd]'),r=g('[data-dr]'),x=g('[data-dx]');
   if(v)this.preview(v.dataset.dv);if(d)this.get(d.dataset.dd);if(r)this.rename(r.dataset.dr);if(x)this.remove(x.dataset.dx)}},
 rec(id){return this.list.find(d=>d.id===id)},
 get(id){const d=this.rec(id);if(!d)return;const u=URL.createObjectURL(d.blob),a=document.createElement('a');a.href=u;a.download=d.fname;a.click();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('دریافت شد')},
 preview(id){const d=this.rec(id);if(!d)return;const u=URL.createObjectURL(d.blob),m=d.mime||'';
  const body=m.startsWith('image/')?`<img src="${u}" alt="" style="max-width:100%;border-radius:14px;display:block;margin:auto">`:m==='application/pdf'?`<iframe src="${u}" style="width:100%;height:60dvh;border:0;border-radius:14px"></iframe>`:`<p class="mu">پیش‌نمایش این نوع فایل ممکن نیست؛ آن را دریافت کنید.</p>`;
  sheet(esc(d.title),`${body}<div class="xbtns" style="margin-top:12px"><button class="btn" id="dc-pd"><i data-lucide="download"></i>دریافت فایل</button></div>`);
  $('#dc-pd').onclick=()=>this.get(id)},
 rename(id){const d=this.rec(id);if(!d)return;
  sheet('نام‌گذاری مدرک',`<div class="field"><label>نام مدرک</label><input class="f-in" id="dc-rn" value="${esc(d.title)}"></div>
  <div class="field"><label>دسته</label><select class="f-in" id="dc-rc">${this.CATS.map(c=>`<option ${c===d.cat?'selected':''}>${c}</option>`).join('')}</select></div>
  <div class="field"><label>تاریخ مدرک (شمسی)</label><input class="f-in" id="dc-rd" dir="ltr" inputmode="numeric" value="${this.show(d.dkey)}"></div>
  <button class="btn" id="dc-rs" style="width:100%;justify-content:center"><i data-lucide="check"></i>ذخیره</button>`);
  $('#dc-rs').onclick=async()=>{const t=$('#dc-rn').value.trim(),k=this.parse($('#dc-rd').value);
   if(!t)return toast('نام مدرک را وارد کنید');if(!k)return toast('تاریخ را مثل ۱۴۰۵/۰۸/۲۵ وارد کنید');
   d.title=t;d.cat=$('#dc-rc').value;d.dkey=k;try{await DocDB.put(d)}catch(e){return toast('ذخیره نشد')}
   closeSheet();this.drawList();toast('ذخیره شد')}},
 remove(id){const d=this.rec(id);if(!d)return;ask('مدرک «'+d.title+'» حذف شود؟',()=>this.doRemove(id))},
 async doRemove(id){
  try{await DocDB.del(id)}catch(e){return toast('حذف نشد')}
  this.list=this.list.filter(x=>x.id!==id);this.drawList();toast('مدرک حذف شد')},
 upload(){
  this.pend=[];
  sheet('بارگذاری مدرک',`<label class="dc-drop" for="dc-file"><i data-lucide="cloud-upload"></i><b>انتخاب فایل</b><small>می‌توانید چند فایل را با هم انتخاب کنید · حداکثر ${fa(15)} مگابایت برای هر فایل</small></label>
  <input type="file" id="dc-file" multiple hidden accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip">
  <div id="dc-pend"></div>
  <div class="xgrid"><div class="field"><label>دسته</label><select class="f-in" id="dc-uc">${this.CATS.map(c=>`<option>${c}</option>`).join('')}</select></div>
  <div class="field"><label>تاریخ مدرک (شمسی)</label><input class="f-in" id="dc-ud" dir="ltr" inputmode="numeric" value="${this.show(this.today())}"></div></div>
  <button class="btn" id="dc-us" style="width:100%;justify-content:center" disabled><i data-lucide="check"></i>ذخیره مدارک</button>`);
  const draw=()=>{$('#dc-pend').innerHTML=this.pend.map((p,i)=>`<div class="dc-pf"><span class="it"><i data-lucide="${this.icon({mime:p.f.type,fname:p.f.name})}"></i></span><div style="flex:1;min-width:0"><input class="f-in" data-pn="${i}" value="${esc(p.title)}" aria-label="نام مدرک"><small class="mu dc-fn">${esc(p.f.name)} · ${this.size(p.f.size)}</small></div><button class="ic sm" data-px="${i}" aria-label="حذف از فهرست"><i data-lucide="x"></i></button></div>`).join('');
   $('#dc-us').disabled=!this.pend.length;icons()};
  $('#dc-file').onchange=e=>{[...e.target.files].forEach(f=>{if(f.size>this.MAX)return toast('«'+f.name+'» بزرگ‌تر از ۱۵ مگابایت است');
    this.pend.push({f,title:f.name.replace(/\.[^.]+$/,'')})});e.target.value='';draw()};
  const sb=$('#sheetBody');
  sb.oninput=e=>{const i=e.target.dataset.pn;if(i!=null)this.pend[i].title=e.target.value};
  sb.onclick=e=>{const x=e.target.closest('[data-px]');if(x){this.pend.splice(+x.dataset.px,1);draw()}};
  $('#dc-us').onclick=async()=>{
   const k=this.parse($('#dc-ud').value);if(!k)return toast('تاریخ را مثل ۱۴۰۵/۰۸/۲۵ وارد کنید');
   if(this.pend.some(p=>!p.title.trim()))return toast('برای هر مدرک یک نام بنویسید');
   const cat=$('#dc-uc').value;let n=0;
   for(const p of this.pend){const d={id:'d'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),owner:this.owner(),title:p.title.trim(),fname:p.f.name,mime:p.f.type,size:p.f.size,cat,dkey:k,added:Date.now(),blob:p.f};
    try{await DocDB.put(d);this.list.push(d);n++}catch(e){toast('ذخیره «'+p.f.name+'» ممکن نشد')}}
   closeSheet();if(App.cur!=='docs')App.go('docs');else this.drawList();if(n)toast(fa(n)+' مدرک ذخیره شد')}}
};
Views.docs=async el=>{$('#q').placeholder='جستجوی مدارک...';await Docs.load();if(App.cur==='docs')Docs.view(el)};

S.cats.splice(S.cats.length-1,0,['docs','مدارک من','folder-open']);
S.add('docs','file-up','بارگذاری مدارک',G('docs',null,()=>Docs.upload()));
S.add('docs','folder-open','مدارک من',G('docs'));
S.add('docs','search','جستجو با نام مدرک',G('docs',null,()=>setTimeout(()=>{const e=$('#dc-q');e&&e.focus()},400)));
S.add('docs','calendar-search','فیلتر با تاریخ',G('docs',null,()=>setTimeout(()=>{const e=$('#dc-from');e&&e.focus()},400)));
S.add('docs','pencil-line','نام‌گذاری مدارک',G('docs'));
