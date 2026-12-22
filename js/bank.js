// بانک سؤالات دبیر + طراحی سؤال توسط دستیار بر اساس بانک
DB.bank=[
 {id:1,cid:1,ch:'مشتق',type:'desc',t:'مشتق تابع f(x) = ۳x² + ۵x − ۷ را به دست آورید.',score:2,lv:'آسان'},
 {id:2,cid:1,ch:'مشتق',type:'mcq',t:'مشتق تابع f(x) = x⁴ کدام است؟',opts:['۴x³','x³','۴x⁴','۳x⁴'],ans:0,score:1,lv:'آسان'},
 {id:3,cid:1,ch:'حد',type:'desc',t:'حد عبارت (x² − ۹)/(x − ۳) را وقتی x به ۳ میل می‌کند بیابید.',score:2,lv:'متوسط'},
 {id:4,cid:2,ch:'تبدیل‌های هندسی',type:'mcq',t:'قرینه نقطه A(۲، ۵) نسبت به محور y ها کدام است؟',opts:['(−۲، ۵)','(۲، −۵)','(−۲، −۵)','(۵، ۲)'],ans:0,score:1,lv:'آسان'},
 {id:5,cid:2,ch:'تشابه',type:'desc',t:'دو مثلث متشابه با نسبت تشابه ۲ به ۳ مفروض است. اگر محیط مثلث کوچک ۱۸ باشد، محیط مثلث بزرگ را بیابید.',score:2,lv:'متوسط'},
 {id:6,cid:3,ch:'احتمال شرطی',type:'desc',t:'از کیسه‌ای با ۴ مهره قرمز و ۶ مهره آبی، دو مهره بدون جایگذاری برمی‌داریم. احتمال قرمز بودن هر دو را بیابید.',score:3,lv:'سخت'},
 {id:7,cid:3,ch:'احتمال شرطی',type:'mcq',t:'اگر P(A) = ۰٫۵ و P(A∩B) = ۰٫۲ باشد، P(B|A) کدام است؟',opts:['۰٫۴','۰٫۲','۰٫۱','۰٫۷'],ans:0,score:1,lv:'متوسط'}

 ,{id:8,cid:1,ch:'مشتق',type:'tf',t:'مشتق تابع ثابت همواره برابر صفر است.',tfa:true,score:0.5,lv:'آسان'}
 ,{id:9,cid:1,ch:'حد',type:'blank',t:'حد تابع f(x) = ۲x + ۱ وقتی x به ۳ میل می‌کند برابر ____ است.',key:'۷',score:1,lv:'آسان'}
 ,{id:10,cid:2,ch:'تشابه',type:'short',t:'نسبت مساحت دو مثلث متشابه با نسبت تشابه ۲ به ۳ را بنویسید.',key:'۴ به ۹',lines:2,ruled:true,score:1,lv:'متوسط'}
 ,{id:11,cid:2,ch:'تبدیل‌های هندسی',type:'draw',t:'مثلث ABC با رئوس A(۱،۱)، B(۴،۱) و C(۲،۳) را رسم و قرینه آن را نسبت به محور x ها ترسیم کنید.',lines:10,ruled:false,score:2,lv:'متوسط'}
 ,{id:12,cid:3,ch:'احتمال شرطی',type:'match',t:'هر مفهوم را به تعریف آن وصل کنید.',pairs:[{a:'پیشامد مستقل',b:'وقوع یکی بر دیگری اثر ندارد'},{a:'پیشامد ناسازگار',b:'اشتراک آن‌ها تهی است'},{a:'احتمال شرطی',b:'احتمال A به شرط وقوع B'}],score:1.5,lv:'متوسط'}
].map(q=>QT.norm(q));
const LV=['آسان','متوسط','سخت'];
const Bank={
 f:{cid:'all',type:'all'},
 for:c=>DB.bank.filter(q=>q.cid==null||q.cid==c.id),
 // قالب: «متن | گزینه۱ | گزینه۲ | گزینه۳ | گزینه۴ | شماره گزینه صحیح» برای تستی؛ هر خط بدون | = تشریحی
 parse(text,cid){
  return text.split(/\r?\n/).map(l=>l.trim()).filter(Boolean).map(l=>{
   const p=l.split('|').map(x=>x.trim()),k=parseInt(en(p[5]||''));
   if(p.length>=6&&k>=1&&k<=4)return{id:NEXT_ID++,cid,ch:'عمومی',type:'mcq',t:p[0],opts:p.slice(1,5),ans:k-1,score:1,lv:'متوسط'};
   return{id:NEXT_ID++,cid,ch:p[1]||'عمومی',type:'desc',t:p[0],opts:['','','',''],ans:0,score:2,lv:'متوسط'}}).filter(q=>q.t)},
 form(q,done){
  const d=QT.norm(q?{...q}:{cid:Bank.f.cid==='all'||Bank.f.cid==='none'?null:+Bank.f.cid,ch:'',type:Bank.f.type==='all'?'desc':Bank.f.type,t:'',score:1,lv:'متوسط'});
  const draw=()=>{
   const sc=($('.sheet-box')||{}).scrollTop||0;
   sheet(q?'ویرایش سؤال':'سؤال جدید',`<div class="field"><label>کلاس</label><select data-k="cid"><option value="">همه کلاس‌ها</option>${DB.classes.map(c=>`<option value="${c.id}" ${c.id==d.cid?'selected':''}>${esc(c.name)}</option>`).join('')}</select></div>
   <div class="field"><label>فصل / مبحث</label><input data-k="ch" value="${esc(d.ch)}" placeholder="مثلاً مشتق"></div>
   <div class="field"><label>نوع سؤال</label>${QForm.typeSel(d,'q')}</div>
   ${QForm.body(d,'q')}
   <div class="xgrid" style="margin-top:10px"><div class="field"><label>سطح</label><select data-k="lv">${LV.map(l=>`<option ${l===d.lv?'selected':''}>${l}</option>`).join('')}</select></div><div class="field"><label>بارم</label><input data-k="score" inputmode="decimal" value="${esc(num(d.score))}"></div></div>
   <button class="btn" id="bk-sv" style="width:100%;justify-content:center">ذخیره در بانک</button>`);
   $('.sheet-box').scrollTop=sc;
   const b=$('#sheetBody');
   b.oninput=e=>{const t=e.target,D=t.dataset;if(D.qi!=null&&!D.act)QForm.input(d,t);else if(D.k==='ch')d.ch=t.value};
   b.onchange=e=>{const t=e.target,D=t.dataset;
    if(D.qi!=null&&!D.act){if(QForm.change(d,t))draw();return}
    if(D.k==='cid')d.cid=t.value?+t.value:null;if(D.k==='lv')d.lv=t.value;if(D.k==='score')d.score=parseFloat(en(t.value).replace('٫','.'))||1};
   b.onclick=e=>{
    const ab=e.target.closest('[data-act]');if(ab){if(QForm.click(d,ab))draw();return}
    if(e.target.closest('#bk-sv')){
     const er=QT.validate(d);if(er)return toast(er);
     d.ch=d.ch.trim()||'عمومی';if(q)Object.assign(q,d);else DB.bank.unshift({id:NEXT_ID++,...d});
     closeSheet();toast('در بانک سؤال ذخیره شد');done&&done()}};
   icons()};
  draw();
 },
 import(done){
  sheet('ورود گروهی سؤالات',`<p class="mu">هر خط یک سؤال. سؤال تستی را به این شکل بنویسید:<br><span class="code">متن | گزینه ۱ | گزینه ۲ | گزینه ۳ | گزینه ۴ | شماره گزینه صحیح</span><br>خط بدون «|» به‌عنوان سؤال تشریحی ثبت می‌شود. می‌توانید فایل متنی (txt/csv) هم انتخاب کنید.</p>
  <div class="field"><label>کلاس</label><select id="bi-c"><option value="">همه کلاس‌ها</option>${DB.classes.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div>
  <textarea class="f-in" id="bi-t" rows="7" placeholder="سؤالات را اینجا بچسبانید..."></textarea>
  <div class="xbtns" style="margin-top:10px"><button class="btn o" id="bi-f"><i data-lucide="file-up"></i>انتخاب فایل</button><button class="btn" id="bi-ok">افزودن به بانک</button></div><input type="file" id="bi-file" accept=".txt,.csv" hidden>`);
  $('#bi-f').onclick=()=>$('#bi-file').click();
  $('#bi-file').onchange=async e=>{const f=e.target.files[0];if(f)$('#bi-t').value=await f.text()};
  $('#bi-ok').onclick=()=>{const l=Bank.parse($('#bi-t').value,$('#bi-c').value?+$('#bi-c').value:null);if(!l.length)return toast('سؤالی پیدا نشد');DB.bank.unshift(...l);closeSheet();toast(fa(l.length)+' سؤال به بانک اضافه شد');done&&done()};
 },
 // انتخاب سؤال از بانک برای آزمون
 pick(c,cb,cancel){
  const L=this.for(c);
  sheet('انتخاب از بانک سؤال',(L.length?L.map(q=>`<label class="row"><span class="rt"><input type="checkbox" data-bp="${q.id}"><span>${esc(q.t)}<small>${esc(q.ch)} · ${esc(QT.badge(q))} · ${esc(q.lv)}</small></span></span></label>`).join(''):'<p class="mu">بانک سؤال این کلاس خالی است.</p>')+
  `<div class="xbtns" style="margin-top:10px"><button class="btn o" id="bp-bk">بازگشت</button>${L.length?'<button class="btn" id="bp-ok">افزودن انتخاب‌شده‌ها</button>':''}</div>`);
  $('#sheetBody').onclick=e=>{
   if(e.target.closest('#bp-bk'))cancel&&cancel();
   if(e.target.closest('#bp-ok')){const ids=$$('[data-bp]:checked').map(x=>+x.dataset.bp);if(!ids.length)return toast('سؤالی انتخاب نشده');cb(L.filter(q=>ids.includes(q.id)).map(q=>QT.norm(q)))}};
 }
};

Views.bank=el=>{
 const F=Bank.f,q0=$('#q');q0.placeholder='جستجو در بانک سؤال...';
 const draw=()=>{
  const L=DB.bank.filter(q=>(F.cid==='all'||(F.cid==='none'?q.cid==null:q.cid==F.cid))&&(F.type==='all'||q.type===F.type));
  el.innerHTML=`<div class="sec"><h2>بانک سؤالات <span class="mu">(${fa(DB.bank.length)} سؤال)</span></h2></div>
  <div class="tools two"><button class="btn" id="bk-add"><i data-lucide="plus"></i>سؤال جدید</button><button class="btn o" id="bk-imp"><i data-lucide="file-up"></i>ورود گروهی</button><button class="btn o" id="bk-ai"><i data-lucide="wand-sparkles"></i>طرح سؤال با دستیار</button></div>
  <div class="chips"><button class="chip ${F.cid==='all'?'on':''}" data-fc="all">همه کلاس‌ها</button>${DB.classes.map(c=>`<button class="chip ${F.cid==c.id?'on':''}" data-fc="${c.id}">${esc(c.name)}</button>`).join('')}<button class="chip ${F.cid==='none'?'on':''}" data-fc="none">عمومی</button></div>
  <div class="chips"><button class="chip ${F.type==='all'?'on':''}" data-ft="all">همه نوع‌ها</button>${QT.keys.map(k=>`<button class="chip ${F.type===k?'on':''}" data-ft="${k}">${QT.sn(k)}</button>`).join('')}</div>
  ${L.map(q=>{const c=q.cid?cls(q.cid):null;return`<div class="card searchable">${QForm.show(q)}
  <div class="chips" style="margin:8px 0 0;padding:0"><span class="badge">${c?esc(c.name):'عمومی'}</span><span class="badge">${esc(q.ch)}</span><span class="badge ${q.lv==='آسان'?'g':q.lv==='سخت'?'r':'y'}">${q.lv}</span><span class="badge">${esc(QT.badge(q))} · ${num(q.score)} نمره</span>
  <button class="ic sm" data-be="${q.id}" aria-label="ویرایش"><i data-lucide="pencil"></i></button><button class="ic sm" data-bd="${q.id}" aria-label="حذف"><i data-lucide="trash-2"></i></button></div></div>`}).join('')||'<p class="mu">سؤالی در این بخش نیست. با «سؤال جدید» یا «ورود گروهی» بانک خود را بسازید.</p>'}`;
  icons()};
 draw();
 el.onclick=e=>{
  const fc=e.target.closest('[data-fc]'),ft=e.target.closest('[data-ft]'),be=e.target.closest('[data-be]'),bd=e.target.closest('[data-bd]');
  if(fc){F.cid=fc.dataset.fc;draw()}if(ft){F.type=ft.dataset.ft;draw()}
  if(be)Bank.form(DB.bank.find(q=>q.id==be.dataset.be),draw);
  if(bd)ask('این سؤال از بانک حذف شود؟',()=>{DB.bank=DB.bank.filter(q=>q.id!=bd.dataset.bd);draw();toast('حذف شد')});
  if(e.target.closest('#bk-add'))Bank.form(null,draw);
  if(e.target.closest('#bk-imp'))Bank.import(draw);
  if(e.target.closest('#bk-ai')){Assistant.pending='طرح سؤال ۵ تا از بانک';App.go('assistant')}
 };
};

// طراحی سؤال توسط دستیار: ۱) بانک دبیر ۲) تغییر عددهای سؤال‌های تشریحی بانک ۳) قالب‌های ریاضی جدید
const Qgen={
 rnd:(a,b)=>a+Math.floor(Math.random()*(b-a+1)),
 shuf:a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},
 pw:n=>n===1?'x':n===2?'x²':n===3?'x³':'x^'+fa(n),
 term(c,p){if(p===0)return fa(c);return(c===1?'':fa(c))+this.pw(p)},
 mk(t,right,wrongs){const w=[...new Set(wrongs.filter(x=>x!==right))].slice(0,3);while(w.length<3)w.push(right+'،'+w.length);const o=this.shuf([right,...w]);return{t,type:'mcq',opts:o,ans:o.indexOf(right),score:1}},
 vary(q){
  if(q.type!=='desc')return{...q,src:'بانک'};
  let ch=false;const t=q.t.replace(/[۰-۹]+/g,m=>{const n=+en(m);if(n<2)return m;ch=true;return fa(Math.max(2,n+this.rnd(1,3)*(Math.random()<.5?-1:1)))});
  return ch?{...q,t,src:'بر اساس بانک'}:{...q,src:'بانک'}},
 T:[
  ()=>{const a=Qgen.rnd(2,9),n=Qgen.rnd(2,5),r=Qgen.term(a*n,n-1);return Qgen.mk(`مشتق تابع f(x) = ${Qgen.term(a,n)} کدام است؟`,r,[Qgen.term(a,n-1),Qgen.term(a*n,n),Qgen.term(a*(n-1),n-1),Qgen.term(n,n-1)])},
  ()=>{const s=Qgen.rnd(3,12),p=Qgen.rnd(2,20);return Qgen.mk(`مجموع ریشه‌های معادله x² − ${fa(s)}x + ${fa(p)} = ۰ چند است؟`,fa(s),[fa(p),fa(-s),fa(s+p),fa(s*2)])},
  ()=>{const a=Qgen.rnd(2,7),k=Qgen.rnd(2,9),b=Qgen.rnd(1,9);return{t:`معادله ${fa(a)}x + ${fa(b)} = ${fa(a*k+b)} را حل کنید.`,type:'desc',opts:['','','',''],ans:0,score:2}},
  ()=>{const r=Qgen.rnd(2,6),b=Qgen.rnd(2,6);return{t:`درون کیسه‌ای ${fa(r)} مهره قرمز و ${fa(b)} مهره آبی است. یک مهره تصادفی خارج می‌کنیم؛ احتمال قرمز بودن آن را بیابید.`,type:'desc',opts:['','','',''],ans:0,score:2}},
  ()=>{const k=Qgen.rnd(1,5);return Qgen.mk(`در مثلث قائم‌الزاویه‌ای اضلاع قائمه ${fa(3*k)} و ${fa(4*k)} است. اندازه وتر کدام است؟`,fa(5*k),[fa(7*k),fa(6*k),fa(12*k),fa(5*k+1)])},
  ()=>{const x=Qgen.rnd(1,9),y=Qgen.rnd(1,9);return Qgen.mk(`قرینه نقطه A(${fa(x)}، ${fa(y)}) نسبت به محور x ها کدام است؟`,`(${fa(x)}، ${fa(-y)})`,[`(${fa(-x)}، ${fa(y)})`,`(${fa(-x)}، ${fa(-y)})`,`(${fa(y)}، ${fa(x)})`])}
 ],
 math:c=>/ریاضی|هندسه|آمار|حسابان|جبر/.test(c.name),
 stop:'طرح سوال سؤال بساز بده تستی تشریحی از بانک برای کلاس درباره مبحث تا عدد تعداد آزمون با بر اساس را یک لطفا لطفاً ریاضی هندسه آمار دهم یازدهم دوازدهم'.split(' '),
 gen(c,text){
  const t=en(text),n=Math.min(15,Math.max(1,+(t.match(/\d+/)||[5])[0]||5)),type=/تستی|چهارگزینه/.test(t)?'mcq':/تشریحی/.test(t)?'desc':null;
  const toks=t.replace(/[\d؟?،,.]/g,' ').split(/\s+/).filter(w=>w.length>2&&!this.stop.includes(w)&&!c.name.includes(w));
  let pool=Bank.for(c).filter(q=>!type||q.type===type);
  const m=pool.filter(q=>toks.some(w=>(q.ch+q.t).includes(w)));if(toks.length&&m.length)pool=m;
  const out=this.shuf(pool).slice(0,n).map(q=>this.vary(q));
  if(out.length<n&&this.math(c)){let i=0;const idx=this.shuf(this.T.map((_,k)=>k));
   while(out.length<n&&i<n*3){const q=this.T[idx[i%idx.length]]();i++;if(type&&q.type!==type)continue;if(out.some(o=>o.t===q.t))continue;out.push({...q,ch:'طرح جدید',lv:'متوسط',src:'طرح جدید'})}}
  return out}
};
