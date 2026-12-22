// دستیار تدریس: طرح درس پیشنهادی بر اساس وضعیت کلاس
// (در این نسخه بر پایه قاعده‌های محلی؛ در نسخه واقعی با مدل هوش مصنوعی در بک‌اند)
const Coach={
 cid:null,topic:'',dur:45,goal:'new',plan:null,
 goals:{new:'معرفی مبحث جدید',review:'مرور و رفع اشکال',exam:'آمادگی برای آزمون'},
 tips:{'دیداری':'از نمودار، شکل و رنگ‌های مختلف روی تخته استفاده کنید','شنیداری':'توضیح شفاهی کوتاه و پرسش و پاسخ گروهی داشته باشید','حرکتی':'یک فعالیت عملی یا مدل‌سازی با وسایل ساده بگنجانید','خواندن/نوشتن':'خلاصه‌نویسی و جزوه کوتاه پایان جلسه را در نظر بگیرید'},
 stat(c){
  const sy={},wk={};c.students.forEach(s=>{sy[s.style]=(sy[s.style]||0)+1;s.weak.forEach(w=>wk[w]=(wk[w]||0)+1)});
  const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]);
  return{avg:cAvg(c),low:c.students.filter(s=>sAvg(s)!=null&&sAvg(s)<12),style:(top(sy)[0]||[])[0],weak:top(wk).slice(0,2).map(x=>x[0])};
 },
 make(c){
  const st=this.stat(c),T=this.topic,D=this.dur,G=this.goal,m=p=>Math.max(5,Math.round(D*p/5)*5),last=(c.journal||[])[0];
  const all=Bank.for(c),bq=all.filter(q=>q.ch&&(q.ch.includes(T)||T.includes(q.ch))),qs=(bq.length?bq:all).slice(0,3);
  const S=[
   {h:'شروع و مرور',min:m(.1),it:[last?`مرور کوتاه جلسه قبل: «${last.topic}»`:'پرسش کوتاه از مباحث جلسه قبل',G==='new'?`یک سؤال انگیزشی یا مثال واقعی درباره «${T}»`:`پرسیدن اشکالات دانش‌آموزان درباره «${T}»`]},
   {h:G==='exam'?'مرور نکات کلیدی':'آموزش گام‌به‌گام',min:m(.35),it:G==='new'?[`معرفی تعریف‌ها و مفاهیم اصلی «${T}»`,'حل یک مثال کامل همراه با دلیل هر مرحله','طرح مثالی با تغییر کوچک و حل آن توسط دانش‌آموزان']:[`جمع‌بندی نکات کلیدی «${T}»`,'حل نمونه‌های پرتکرار و بررسی اشتباهات رایج',st.weak.length?'تأکید بر مباحث ضعیف کلاس: '+st.weak.join('، '):'تمرین سؤال‌های چالشی']},
   {h:'فعالیت کلاسی',min:m(.3),it:[c.groups&&c.groups.length?`کار گروهی با ${fa(c.groups.length)} گروه ثبت‌شده؛ هر گروه یک مسئله متفاوت`:'کار گروهی ۳ یا ۴ نفره (از تب «گروه‌ها» می‌توانید گروه‌بندی هوشمند بگیرید)',st.style?`سبک یادگیری غالب کلاس «${st.style}» است: ${this.tips[st.style]}`:'تنوع در روش ارائه']},
   {h:'ارزشیابی کوتاه',min:m(.15),it:qs.length?qs.map(q=>q.t):[`۳ سؤال کوتاه درباره «${T}» (بانک سؤال این کلاس خالی است)`]},
   {h:'جمع‌بندی و تکلیف',min:0,it:['بیان نکته اصلی جلسه توسط یکی از دانش‌آموزان',G==='exam'?'تعیین تمرین مرور برای آزمون':`تعیین تکلیف کوتاه درباره «${T}»`]}];
  S[4].min=Math.max(5,D-S.slice(0,4).reduce((n,x)=>n+x.min,0));
  return{c,T,D,G,st,S,bq:qs,care:st.low.map(s=>s.name+(s.weak[0]?' ('+s.weak[0]+')':'')),hw:G==='exam'?`حل نمونه سؤال‌های مرور «${T}»`:`تمرین‌های «${T}» (۳ مسئله)`};
 },
 text:P=>`طرح درس «${P.T}» — ${P.c.name} (${P.D} دقیقه)\n`+P.S.map(x=>`\n${x.h} (${x.min} دقیقه):\n`+x.it.map(i=>'• '+i).join('\n')).join('\n'),
 html(P){
  const s=P.st;
  return`<div class="kpis"><div class="kpi"><b>${fmt(s.avg)}</b><span>میانگین کلاس</span></div><div class="kpi"><b>${fa(s.low.length)}</b><span>نیازمند توجه</span></div><div class="kpi"><b style="font-size:13px">${esc(s.style||'—')}</b><span>سبک غالب</span></div></div>
  <div class="card"><h3>طرح درس: ${esc(P.T)}</h3><p class="mu" style="margin:0 0 6px">${fa(P.D)} دقیقه · ${this.goals[P.G]}</p>
  ${P.S.map(x=>`<div class="row" style="display:block"><div style="display:flex;justify-content:space-between"><b>${x.h}</b><span class="badge">${fa(x.min)} دقیقه</span></div><ul style="margin:6px 0 0;padding-inline-start:18px">${x.it.map(i=>`<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')}</div>
  ${P.care.length?`<div class="card"><h3>نیازمند توجه ویژه</h3><p class="mu" style="margin:0">${esc(P.care.join('، '))}</p></div>`:''}
  <div class="xbtns"><button class="btn" id="co-jn"><i data-lucide="book-open"></i>ذخیره در دفتر کلاسی</button><button class="btn o" id="co-ex"><i data-lucide="clipboard-plus"></i>آزمون کوتاه از بانک</button><button class="btn o" id="co-cp"><i data-lucide="copy"></i>کپی طرح</button></div>`;
 }
};
Views.coach=el=>{
 if(!cls(Coach.cid))Coach.cid=DB.classes[0]?.id;
 const c=cls(Coach.cid);
 if(!c){el.innerHTML='<p class="mu">ابتدا یک کلاس بسازید.</p>';return}
 if(!Coach.topic){const sc=DB.schedule.find(x=>x.c===c.id);Coach.topic=sc?sc.topic:''}
 const draw=()=>{
  const P=Coach.plan;
  el.innerHTML=`<div class="sec"><h2>دستیار تدریس</h2></div><p class="mu" style="margin:0 0 8px">طرح درس پیشنهادی بر اساس نمرات، نقاط ضعف و سبک یادگیری دانش‌آموزان کلاس شما.</p>
  <div class="chips">${DB.classes.map(x=>`<button class="chip ${x.id==c.id?'on':''}" data-cc="${x.id}">${esc(x.name)}</button>`).join('')}</div>
  <div class="card"><div class="field"><label>موضوع جلسه</label><input id="co-t" value="${esc(Coach.topic)}" placeholder="مثلاً مشتق — قواعد"></div>
  <div class="xgrid"><div class="field"><label>مدت کلاس</label><select id="co-d">${[45,60,90].map(v=>`<option value="${v}" ${v===Coach.dur?'selected':''}>${fa(v)} دقیقه</option>`).join('')}</select></div>
  <div class="field"><label>هدف جلسه</label><select id="co-g">${Object.entries(Coach.goals).map(g=>`<option value="${g[0]}" ${g[0]===Coach.goal?'selected':''}>${g[1]}</option>`).join('')}</select></div></div>
  <button class="btn" id="co-mk" style="width:100%;justify-content:center"><i data-lucide="lightbulb"></i>ساخت طرح درس</button></div>${P&&P.c===c?Coach.html(P):''}`;
  icons();
 };
 draw();
 el.onclick=e=>{
  const cc=e.target.closest('[data-cc]');if(cc){Coach.cid=+cc.dataset.cc;Coach.topic='';Coach.plan=null;return Views.coach(el)}
  if(e.target.closest('#co-mk')){
   Coach.topic=$('#co-t').value.trim();Coach.dur=+$('#co-d').value;Coach.goal=$('#co-g').value;
   if(!Coach.topic)return toast('موضوع جلسه را وارد کنید');
   Coach.plan=Coach.make(c);draw();return;
  }
  const P=Coach.plan;if(!P)return;
  if(e.target.closest('#co-jn')){c.journal=c.journal||[];c.journal.unshift({id:NEXT_ID++,date:todayStr(),topic:P.T,st:'طبق برنامه',sum:P.S.map(x=>x.h).join(' ← '),hw:P.hw,note:'برگرفته از طرح دستیار تدریس',att:null});toast('در دفتر کلاسی ذخیره شد')}
  if(e.target.closest('#co-ex')){
   if(!P.bq.length)return toast('بانک سؤال این کلاس خالی است');
   const x={title:'آزمون کوتاه — '+P.T,date:todayStr(),dur:15,kind:'کوئیز',qs:P.bq.map(q=>Exam.q(q))};Exam.spread(x);Exam.build(c,null,()=>{},x)}
  if(e.target.closest('#co-cp')){navigator.clipboard&&navigator.clipboard.writeText(Coach.text(P));toast('طرح درس کپی شد')}
 };
};
