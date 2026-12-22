// پرونده تحصیلی دانش‌آموز: «سال قبل» (ثبت توسط دانش‌آموز، فقط‌خواندنی برای دبیر) و «امسال» (دانش‌آموز، دبیر و دستیار)
const Place={
 topics:{'ریاضی':['اعداد صحیح و گویا','معادله و نامعادله خطی','عبارت‌های جبری و اتحادها','نسبت و تناسب','هندسه: تالس و تشابه','آمار و احتمال مقدماتی'],
  'هندسه':['زاویه‌ها و خطوط موازی','مثلث و همنهشتی','چندضلعی‌ها و مساحت','دایره','تبدیل‌های هندسی','استدلال و اثبات'],
  'آمار':['نمایش داده‌ها','شاخص‌های مرکزی','شاخص‌های پراکندگی','احتمال مقدماتی','شمارش']},
 base:['مفاهیم پایه ۱','مفاهیم پایه ۲','مفاهیم پایه ۳','مهارت حل مسئله'],
 src:{teacher:'ثبت دبیر',student:'ثبت دانش‌آموز',assistant:'مشاهده دستیار'},
 topicsFor:c=>Place.topics[Exam.subj(c)]||Place.base,
 level:v=>v>=17?['عالی','g']:v>=14?['خوب','g']:v>=10?['متوسط','y']:['نیازمند تقویت','r'],
 prevLow:s=>((s.prevYear&&s.prevYear.items)||[]).filter(x=>x.v<10).map(x=>x.t),
 // ذخیره‌ی مشترک (دبیر / دانش‌آموز / دستیار): نتیجه + به‌روزرسانی قوت‌ها، ضعف‌ها و برنامه جبرانی
 save(s,items,rem=true){
  const sc=items.filter(x=>x.v!=null);
  s.place={date:todayStr(),items,avg:sc.length?avg(sc.map(x=>x.v)):null};
  items.forEach(x=>{
   const low=x.k==='weak'||(x.v!=null&&x.v<10),hi=x.k==='skill'||(x.v!=null&&x.v>=16);
   if(low){if(!s.weak.includes(x.t))s.weak.push(x.t);const r='مرور «'+x.t+'»';if(rem&&!s.remedial.some(y=>y.t===r))s.remedial.push({t:r,done:false})}
   else if(hi&&!s.skills.includes(x.t))s.skills.push(x.t)});
 },
 // پیشنهاد دستیار بر اساس ویژگی‌های ثبت‌شده‌ی دانش‌آموز (ضعف‌ها و قوت‌ها) و مقایسه با سال قبل
 suggest(s){
  const have=new Set(((s.place&&s.place.items)||[]).map(x=>x.t)),pl=this.prevLow(s);
  return[...s.weak.map(t=>({t,v:null,k:'weak',by:'assistant',note:'ضعف'+(pl.includes(t)?' (ادامه ضعف سال قبل)':'')})),...s.skills.map(t=>({t,v:null,k:'skill',by:'assistant',note:'نقطه قوت'}))].filter(x=>!have.has(x.t));
 },
 card(s){
  const p=s.prevYear,q=s.place,l=q&&q.avg!=null&&this.level(q.avg);
  return`<div class="card"><div class="row" style="border:0;padding:0 0 6px"><h3 style="margin:0">سال قبل</h3><span class="badge">فقط‌خواندنی</span></div>
  <p class="mu" style="margin:0 0 6px">این بخش را خود دانش‌آموز در پنل خودش وارد می‌کند و دبیر نمی‌تواند آن را تغییر دهد.</p>
  ${[['مدرسه قبلی',s.prev],['معدل سال قبل',fa(s.prevAvg)]].map(x=>`<div class="row"><span class="mu">${x[0]}</span><span>${esc(x[1])}</span></div>`).join('')}
  ${p&&p.items.length?`<div class="tags" style="margin-top:8px">${p.items.map(i=>`<span class="tag t-${tone(i.v)}">${esc(i.t)}: ${fa(i.v)}</span>`).join('')}</div>`:'<p class="mu" style="margin:6px 0 0">دانش‌آموز هنوز نمره مباحث سال قبل را وارد نکرده است.</p>'}</div>
  <div class="card"><div class="row" style="border:0;padding:0 0 6px"><h3 style="margin:0">امسال</h3><button class="btn o" id="pl"><i data-lucide="scan-search"></i>${q?'ویرایش':'ثبت سطح'}</button></div>
  ${q?`<div class="row" style="border:0"><span class="mu">آخرین به‌روزرسانی · ${q.date}</span>${l?`<span class="badge ${l[1]}">${l[0]} · ${fmt(q.avg)}</span>`:''}</div><div class="tags">${q.items.map(i=>`<span class="tag t-${i.v==null?'':tone(i.v)}">${esc(i.t)}: ${i.v==null?esc(i.note||'—'):fa(i.v)} · ${this.src[i.by||'teacher']}</span>`).join('')}</div>`:'<p class="mu" style="margin:0">هنوز مبحثی برای امسال ثبت نشده است؛ دانش‌آموز، دبیر و دستیار هوشمند می‌توانند ثبت کنند.</p>'}</div>`;
 },
 open(c,s,done){
  const d={items:s.place?s.place.items.map(i=>({...i})):this.topicsFor(c).map(t=>({t,v:null,by:'teacher'}))};
  const draw=()=>{
   sheet('سطح امسال — '+esc(s.name),`<p class="mu">نمره هر مبحث را (۰ تا ۲۰) وارد کنید. موارد ثبت‌شده توسط دانش‌آموز و دستیار را هم می‌توانید اصلاح کنید.</p>
   <div class="xbtns" style="margin-bottom:10px"><button class="btn o" id="pl-ex"><i data-lucide="printer"></i>ساخت برگه آزمون از بانک</button></div>
   ${d.items.map((x,i)=>`<div class="row"><span>${esc(x.t)}<small>${this.src[x.by||'teacher']}${x.note?' · '+esc(x.note):''}</small></span><input class="sc-in" data-v="${i}" inputmode="decimal" value="${x.v==null?'':x.v}"></div>`).join('')}
   <div class="inline" style="margin:10px 0"><input id="pl-n" placeholder="مبحث دیگر..."><button class="btn o" id="pl-add" aria-label="افزودن"><i data-lucide="plus"></i></button></div>
   <label class="row"><span>افزودن مباحث ضعیف به برنامه جبرانی</span><input type="checkbox" id="pl-rem" checked></label>
   <button class="btn" id="pl-ok" style="width:100%;justify-content:center;margin-top:8px">ثبت</button>`);
   const b=$('#sheetBody');
   b.oninput=e=>{const i=e.target.dataset.v;if(i!=null){const v=parseFloat(en(e.target.value).replace('٫','.'));d.items[i].v=isNaN(v)?null:v;d.items[i].by='teacher';delete d.items[i].k}};
   b.onclick=e=>{
    if(e.target.closest('#pl-add')){const v=$('#pl-n').value.trim();if(v){d.items.push({t:v,v:null,by:'teacher'});draw()}}
    if(e.target.closest('#pl-ex')){const q=Bank.for(c).slice(0,6);if(!q.length)return toast('بانک سؤال این کلاس خالی است');
     const x={title:'تعیین سطح — '+s.name,date:todayStr(),dur:45,kind:'کوئیز',qs:q.map(z=>Exam.q(z))};Exam.spread(x);Exam.build(c,null,()=>done&&done(),x)}
    if(e.target.closest('#pl-ok')){
     const it=d.items.filter(x=>x.v!=null||x.k);
     if(!it.length)return toast('حداقل نمره یک مبحث را وارد کنید');
     if(it.some(x=>x.v!=null&&(x.v<0||x.v>20)))return toast('نمره‌ها باید بین ۰ و ۲۰ باشند');
     this.save(s,it,$('#pl-rem').checked);closeSheet();toast('ثبت شد و پرونده دانش‌آموز به‌روز شد');done&&done()}
   };icons()};
  draw();
 }
};
