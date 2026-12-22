// ضرایب آزمون‌ها و نمره نهایی + کارنامه قابل چاپ (PDF)
const Weights={
 on:c=>!!c.w,
 of:(c,e)=>c.w&&c.w[e]!=null?c.w[e]:1,
 pass:c=>c.pass??10,
 final(c,s,w){let a=0,b=0;c.exams.forEach(e=>{const g=s.grades[e];if(g!=null){const k=w?(w[e]??1):this.of(c,e);a+=g*k;b+=k}});return b?a/b:null},
 open(c,done){
  if(!c.exams.length)return toast('ابتدا برای کلاس نمره یا آزمونی ثبت کنید');
  const d={w:Object.fromEntries(c.exams.map(e=>[e,this.of(c,e)]))},pv=()=>fmt(avg(c.students.map(s=>this.final(c,s,d.w))));
  const draw=()=>{
   sheet('ضرایب و نمره نهایی',`<p class="mu">ضریب هر آزمون را مشخص کنید؛ نمره نهایی، میانگین وزنی نمرات است.</p>
   <div class="chips"><button class="chip" data-pr="eq">همه برابر</button><button class="chip" data-pr="last">آخرین آزمون ×۲</button><button class="chip" data-pr="mid">میان‌ترم و نوبت‌ها ×۲</button></div>
   ${c.exams.map(e=>`<div class="row"><span>${esc(e)}</span><input class="sc-in" data-w="${esc(e)}" inputmode="decimal" value="${esc(num(d.w[e]))}"></div>`).join('')}
   <div class="row"><span>حدنصاب قبولی (از ۲۰)</span><input class="sc-in" id="wt-p" inputmode="decimal" value="${esc(num(this.pass(c)))}"></div>
   <div class="card" style="box-shadow:none;margin:10px 0 0"><div class="mu">میانگین نهایی کلاس با این ضرایب</div><b id="wt-pv" style="font-size:20px">${pv()}</b></div>
   <button class="btn" id="wt-ok" style="width:100%;justify-content:center;margin-top:10px">ذخیره ضرایب</button>`);
   const b=$('#sheetBody');
   b.oninput=e=>{const k=e.target.dataset.w;if(k!=null){const v=parseFloat(en(e.target.value).replace('٫','.'));d.w[k]=isNaN(v)?0:v;$('#wt-pv').textContent=pv()}};
   b.onclick=e=>{
    const p=e.target.closest('[data-pr]');
    if(p){const k=p.dataset.pr;c.exams.forEach((x,i)=>d.w[x]=k==='eq'?1:k==='last'?(i===c.exams.length-1?2:1):(/میان‌ترم|نوبت/.test(x)?2:1));draw()}
    if(e.target.closest('#wt-ok')){
     const p2=parseFloat(en($('#wt-p').value).replace('٫','.'));
     if(c.exams.some(x=>!(d.w[x]>0)))return toast('ضریب همه آزمون‌ها باید بیشتر از صفر باشد');
     if(isNaN(p2)||p2<0||p2>20)return toast('حدنصاب قبولی معتبر نیست');
     c.w={...d.w};c.pass=p2;closeSheet();toast('ضرایب ذخیره شد');done&&done()}
   };icons()};
  draw();
 }
};
const Card={
 st:(c,f)=>f==null?['—','']:f>=Weights.pass(c)?['قبول','g']:['نیازمند جبرانی','r'],
 rank(c,s){const v=x=>Weights.final(c,x)??-1;return 1+c.students.filter(x=>v(x)>v(s)).length},
 note(c,s){
  const f=Weights.final(c,s);if(f==null)return '';
  return(f>=17?'عملکرد درخشان و قابل تقدیر است؛ ادامه همین مسیر توصیه می‌شود.':f>=14?'عملکرد خوب است و با کمی تمرین بیشتر بهتر هم می‌شود.':f>=Weights.pass(c)?'عملکرد قابل قبول است؛ تمرین منظم و مرور مباحث پایه لازم است.':'نیاز به تلاش و برنامه جبرانی جدی دارد؛ پیگیری خانواده و دبیر ضروری است.')+(f<17&&s.weak[0]?` تمرکز بیشتر روی «${s.weak[0]}» پیشنهاد می‌شود.`:'');
 },
 paper(c,s,note){
  const t=DB.teacher,f=Weights.final(c,s),st=this.st(c,f),on=Weights.on(c),ab=c.attLog.filter(l=>l.absent.includes(s.id)).length,hd=c.homework.filter(h=>h.subs[s.id]).length;
  const rows=c.exams.map((e,i)=>`<tr><td class="xc">${fa(i+1)}</td><td>${esc(e)}</td>${on?`<td class="xc">${num(Weights.of(c,e))}</td>`:''}<td class="xc"><b>${s.grades[e]==null?'—':num(s.grades[e])}</b></td><td class="xc">${fmt(avg(c.students.map(z=>z.grades[e])))}</td></tr>`).join('');
  return`<div class="xp" style="min-height:0"><div class="xp-fr"><div class="xp-bism">به نام خدا</div>
  <div class="xp-hd"><div class="r">جمهوری اسلامی ایران<br>وزارت آموزش و پرورش<br>${esc(t.school||'')}</div><div class="c"><div class="xp-ttl">کارنامه تحصیلی درس ${esc(Exam.subj(c))}</div><div class="xp-sub">پایه ${esc(Exam.lvl(c))}</div></div><div class="l">تاریخ صدور: ${todayStr()}<br>نام دبیر: ${esc(t.name)}</div></div>
  <table class="xp-id"><tr><td>نام و نام خانوادگی: <b>${esc(s.name)}</b></td><td>کد ملی: ${esc(fa(s.nid))}</td><td>کلاس: ${esc(c.name)}</td></tr></table>
  <table class="xp-q"><thead><tr><th class="xc">ردیف</th><th>آزمون</th>${on?'<th class="xc">ضریب</th>':''}<th class="xc">نمره</th><th class="xg">میانگین کلاس</th></tr></thead><tbody>${rows||`<tr><td colspan="${on?5:4}" style="text-align:center">نمره‌ای ثبت نشده است</td></tr>`}</tbody></table>
  <div class="xp-ft"><span>${on?'نمره نهایی':'میانگین'}: <b>${fmt(f)}</b></span><span>رتبه در کلاس: ${fa(this.rank(c,s))} از ${fa(c.students.length)}</span><span>وضعیت: <b>${st[0]}</b></span></div>
  <div class="xp-ft" style="margin-top:6px"><span>غیبت: ${fa(ab)} جلسه</span><span>تکالیف تحویلی: ${fa(hd)} از ${fa(c.homework.length)}</span><span>حدنصاب قبولی: ${num(Weights.pass(c))}</span></div>
  <div style="margin-top:10px;border:1px solid #000;padding:8px 10px;min-height:70px;font-size:12px"><b>توضیحات دبیر:</b> ${esc(note||'')}</div>
  <div class="xp-ft" style="margin-top:10px"><span>امضای دبیر: ..........</span><span>مهر و امضای مدیر: ..........</span><span>امضای ولی: ..........</span></div></div></div>`;
 },
 open(c){
  if(!c.students.length)return toast('این کلاس دانش‌آموزی ندارد');
  Exam.css();const d={sid:c.students[0].id};
  const draw=()=>{
   const s=c.students.find(x=>x.id==d.sid);if(s.cardNote==null)s.cardNote=this.note(c,s);
   sheet('کارنامه — '+esc(c.name),`<div class="field"><label>دانش‌آموز</label><select id="cd-s">${c.students.map(x=>`<option value="${x.id}" ${x.id==d.sid?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div>
   <div class="field"><label>توضیحات دبیر (روی کارنامه چاپ می‌شود)</label><textarea class="f-in" rows="2" id="cd-n">${esc(s.cardNote)}</textarea></div>
   <div class="xp-scroll"><div id="xp-prev"></div></div>
   <div class="xbtns" style="margin-top:10px"><button class="btn" id="cd-p"><i data-lucide="printer"></i>چاپ / ذخیره PDF</button><button class="btn o" id="cd-a"><i data-lucide="files"></i>کارنامه همه دانش‌آموزان</button><button class="btn o" id="cd-m"><i data-lucide="send"></i>ارسال به والدین</button></div>`);
   $('.sheet-box').style.width='min(860px,100%)';
   const pv=()=>{$('#xp-prev').innerHTML=this.paper(c,s,s.cardNote);$('#xp-prev .xp').style.zoom=Math.min(1,($('#sheetBody').clientWidth-2)/794)};pv();
   const b=$('#sheetBody');
   b.oninput=e=>{if(e.target.id==='cd-n'){s.cardNote=e.target.value;pv()}};
   b.onchange=e=>{if(e.target.id==='cd-s'){d.sid=e.target.value;draw()}};
   b.onclick=e=>{
    if(e.target.closest('#cd-p'))Exam.print(this.paper(c,s,s.cardNote));
    if(e.target.closest('#cd-a'))Exam.print(c.students.map(x=>`<div style="break-after:page">${this.paper(c,x,x.cardNote??this.note(c,x))}</div>`).join(''));
    if(e.target.closest('#cd-m')){const f=Weights.final(c,s);Comm.th('p'+s.id).push({f:'me',t:`کارنامه ${s.name} (${c.name}): ${Weights.on(c)?'نمره نهایی':'میانگین'} ${fmt(f)}، رتبه ${fa(this.rank(c,s))} از ${fa(c.students.length)}، وضعیت: ${this.st(c,f)[0]}. ${s.cardNote||''}`,d:'اکنون'});toast('کارنامه برای والدین ارسال شد')}
   };icons()};
  draw();
 }
};
