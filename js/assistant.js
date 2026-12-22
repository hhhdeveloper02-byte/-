const Assistant={
 log:[{who:'bot',text:'سلام! من دستیار منتورا هستم. می‌توانم بر اساس بانک سؤالات شما سؤال طرح کنم، نمره ثبت کنم، میانگین بگیرم، دانش‌آموزان نیازمند توجه را پیدا کنم و گزارش بسازم.'}],
 pending:null,
 reply(text){
  const t=en(text);
  const c=DB.classes.find(c=>t.includes(c.name.split(' ')[0]))||cls(Grades.cid)||DB.classes[0];
  if(!c)return {text:'ابتدا یک کلاس بسازید.'};
  if(/طرح درس|برنامه جلسه|دستیار تدریس|روش تدریس/.test(t))return {text:'برای ساخت طرح درس پیشنهادی (زمان‌بندی، فعالیت کلاسی، ارزشیابی کوتاه و تکلیف) بر اساس وضعیت '+c.name+' دستیار تدریس را باز کنید.',act:{label:'باز کردن دستیار تدریس',run:()=>{Coach.cid=c.id;Coach.plan=null;Coach.topic='';App.go('coach');return ''}}};
  const g=/ثبت|نمره/.test(t)?Grades.parse(t,c):null;
  if(g)return {text:`می‌خواهید نمره ${fa(g.v)} برای ${g.s.name} (${c.name}) ثبت شود؟`,act:{label:'تأیید و ثبت',run:()=>{Grades.set(c,g.s,c.exams.at(-1)||'نمره جدید',g.v);return 'ثبت شد.'}}};
  if(/طرح|بساز|تولید|بده/.test(t)&&/س[ؤو]ال|آزمون|بانک/.test(t)&&!/نمره|تحلیل/.test(t))return Assistant.design(t,c);
  const st=DB.classes.flatMap(k=>k.students).find(x=>t.includes(x.name));
  if(st&&/پرونده|تعیین سطح|سطح امسال/.test(t)){const f=studentOf(st.id),P=Place.suggest(st);
   if(!P.length)return {text:'پرونده امسال '+st.name+' به‌روز است؛ مورد جدیدی برای افزودن نمی‌بینم.'};
   return {text:'بر اساس ویژگی‌های ثبت‌شده، این موارد را برای پرونده امسال '+st.name+' پیشنهاد می‌کنم:\n'+P.map(x=>'• '+x.t+' — '+x.note).join('\n')+'\nبا تأیید، موارد ثبت و برنامه جبرانی مباحث ضعیف هم ساخته می‌شود.',acts:[{label:'تأیید و ثبت در پرونده',run:()=>{Place.save(st,[...(st.place?st.place.items:[]),...P]);return 'پرونده امسال '+st.name+' به‌روز شد.'}},{label:'مشاهده پروفایل',run:()=>{App.go('student',st.id);return ''}}]}}
  if(st&&/تحلیل|وضعیت|روند/.test(t)){const v=Object.entries(st.grades);return {text:`${st.name}\nمیانگین: ${fmt(sAvg(st))}\nنقاط قوت: ${st.skills.join('، ')}\nنقاط ضعف: ${st.weak.join('، ')}\nپیشنهاد: تمرین هدفمند روی «${st.weak[0]}» متناسب با سبک یادگیری ${st.style}.`,act:{label:'مشاهده پروفایل',run:()=>{App.go('student',st.id);return ''}}}}
  if(/ضعیف|توجه|افت|نیازمند/.test(t)){const l=DB.classes.flatMap(k=>k.students.filter(s=>sAvg(s)!=null&&sAvg(s)<12).map(s=>`${s.name} (${k.name}): ${fmt(sAvg(s))}`));
   return {text:l.length?'دانش‌آموزان نیازمند توجه:\n'+l.join('\n')+'\nپیشنهاد: مرور مباحث پایه و تمرین جبرانی کوتاه.':'همه دانش‌آموزان وضعیت قابل‌قبولی دارند.'}}
  if(/رتبه|برتر|بهترین/.test(t))return {text:'برترین‌های '+c.name+':\n'+Grades.ranked(c).slice(0,3).map((s,i)=>`${fa(i+1)}. ${s.name} — ${fmt(sAvg(s))}`).join('\n')};
  if(/گزارش.?ساز|گزارش اختصاصی|گزارش پویا/.test(t))return {text:'با گزارش‌ساز پویا ستون‌ها، فیلتر و گروه‌بندی دلخواه را انتخاب کنید و خروجی Excel یا چاپ بگیرید.',act:{label:'باز کردن گزارش‌ساز پویا',run:()=>{App.go('builder');return ''}}};
  if(/گزارش/.test(t))return {text:Grades.report(c),act:{label:'دریافت Excel',run:()=>{$('.nav [data-go=grades]').click();return 'به بخش نمرات بروید و «ساخت Excel» را بزنید.'}}};
  if(/میانگین|تحلیل|روند|مقایسه/.test(t)){
   const last=c.exams.at(-1),prev=c.exams.at(-2);let trend='';
   if(prev){const d=avg(c.students.map(s=>s.grades[last]))-avg(c.students.map(s=>s.grades[prev]));trend=`\nروند: ${d>=0?'پیشرفت':'افت'} ${fa(Math.abs(d).toFixed(1))} نمره نسبت به «${prev}».`}
   return {text:`میانگین ${c.name}: ${fmt(cAvg(c))}${trend}\nمیانگین کلاس‌ها:\n`+DB.classes.map(k=>`${k.name}: ${fmt(cAvg(k))}`).join('\n')};
  }
  return {text:'مثال‌ها:\n• طرح سؤال ۵ تستی از بانک\n• ثبت نمره علی رضایی ۱۸\n• میانگین کلاس ریاضی\n• چه کسانی نیازمند توجه‌اند؟\n• رتبه‌بندی کلاس'};
 }
};
Assistant.design=(t,c)=>{
 const qs=Qgen.gen(c,t);
 if(!qs.length)return{text:`بانک سؤال برای «${c.name}» خالی است و برای این درس قالب آماده ندارم. ابتدا چند سؤال در بانک سؤالات وارد کنید تا بر اساس آن‌ها سؤال طرح کنم.`,acts:[{label:'رفتن به بانک سؤالات',run:()=>{App.go('bank');return ''}}]};
 const fromBank=qs.filter(q=>q.src!=='طرح جدید').length;
 const txt=`${fa(qs.length)} سؤال برای ${c.name} طرح شد (${fa(fromBank)} مورد بر پایه بانک شما):\n\n`+qs.map((q,i)=>`${fa(i+1)}. ${q.t}${q.type==='mcq'?'\n'+q.opts.map((o,k)=>`   ${Exam.L[k]}) ${o}${k===q.ans?' ✓':''}`).join('\n'):''}\n   [${q.src}]`).join('\n\n');
 const fresh=qs.filter(q=>q.src!=='بانک');
 const acts=[{label:'ساخت آزمون با این سؤالات',run:()=>{const x=Exam.norm({id:NEXT_ID++,title:'آزمون پیشنهادی دستیار',date:todayStr(),dur:45,kind:'کوئیز',qs:qs.map(q=>Exam.q(q)),graded:false});x.qs.forEach(q=>q.score=null);Exam.spread(x);c.examList.push(x);Class.tab='exams';App.go('class',c.id);return 'آزمون ساخته شد؛ می‌توانید بارم و متن سؤالات را ویرایش یا برگه چاپی بگیرید.'}}];
 if(fresh.length)acts.push({label:'افزودن سؤال‌های جدید به بانک',run:()=>{fresh.forEach(q=>DB.bank.unshift({id:NEXT_ID++,cid:c.id,ch:q.ch||'عمومی',type:q.type,t:q.t,opts:q.opts,ans:q.ans,score:q.score,lv:q.lv||'متوسط'}));return fa(fresh.length)+' سؤال به بانک اضافه شد.'}});
 return{text:txt,acts};
};
Views.assistant=el=>{
 el.innerHTML=`<div class="sec"><h2>دستیار هوشمند</h2></div><div class="suggest chips">${['طرح سؤال از بانک','میانگین کلاس‌ها','نیازمند توجه','رتبه‌بندی کلاس','گزارش عملکرد'].map(s=>`<button class="chip" data-s="${s}">${s}</button>`).join('')}<button class="chip" data-go="builder"><i data-lucide="file-sliders"></i>گزارش‌ساز پویا</button></div>
 <div class="chat" id="chat"></div>
 <form class="composer" id="cf"><button type="button" class="ic" id="mic" aria-label="صدا"><i data-lucide="mic"></i></button><input id="ci" placeholder="پیام یا دستور..." autocomplete="off"><button class="ic" style="background:var(--ac);color:var(--onac)" aria-label="ارسال"><i data-lucide="send"></i></button></form>`;
 const chat=$('#chat'),draw=()=>{
  chat.innerHTML=Assistant.log.map((m,i)=>{const A=m.acts||(m.act?[m.act]:[]);m.dn=m.dn||[];return`<div class="msg ${m.who}">${esc(m.text)}${A.map((a,j)=>m.dn[j]?'':`<br><button class="btn" data-act="${i}:${j}">${a.label}</button>`).join('')}</div>`}).join('');
  icons();window.scrollTo({top:document.body.scrollHeight,behavior:'smooth'})};
 const send=t=>{t=t.trim();if(!t)return;Assistant.log.push({who:'me',text:t});const r=Assistant.reply(t);Assistant.log.push({who:'bot',...r});draw()};
 draw();
 $('#cf').onsubmit=e=>{e.preventDefault();send($('#ci').value);$('#ci').value=''};
 $('#mic').onclick=()=>Speech.listen(send);
 el.onclick=e=>{
  const s=e.target.closest('[data-s]');if(s)send(s.dataset.s);
  const a=e.target.closest('[data-act]');if(a){const[i,j]=a.dataset.act.split(':'),m=Assistant.log[i],A=m.acts||[m.act];m.dn[j]=true;const r=A[j].run();if(r)Assistant.log.push({who:'bot',text:r});draw()}
 };
 if(Assistant.pending){const p=Assistant.pending;Assistant.pending=null;send(p)}
};
