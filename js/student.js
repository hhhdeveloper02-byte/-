Views.student=(el,id)=>{
 const f=studentOf(id);if(!f)return App.go('classes');const {s,c}=f;
 const tags=(k,title)=>`<div class="card"><h3>${title}</h3><div class="tags">${s[k].map((x,i)=>`<span class="tag">${esc(x)}<button data-rm="${k}:${i}" aria-label="حذف"><i data-lucide="x"></i></button></span>`).join('')||'<span class="mu">ثبت نشده</span>'}</div><div class="inline"><input data-in="${k}" placeholder="افزودن..."><button class="btn o" data-add="${k}"><i data-lucide="plus"></i></button></div></div>`;
 const draw=()=>{
  const ab=c.attLog.filter(l=>l.absent.includes(s.id)).length,hd=c.homework.filter(h=>h.subs[s.id]).length;
  el.innerHTML=`<div class="card phead"><div class="avatar big">${esc(s.name[0])}</div><div><h1>${esc(s.name)}</h1><span class="mu">${esc(c.name)}</span></div><span class="badge ${tone(sAvg(s))}">${fmt(sAvg(s))}</span></div>
  <div class="kpis"><div class="kpi"><b>${fmt(sAvg(s))}</b><span>میانگین</span></div><div class="kpi"><b>${fa(hd)}/${fa(c.homework.length)}</b><span>تکالیف</span></div><div class="kpi"><b>${fa(ab)}</b><span>غیبت</span></div></div>
  <div class="card"><div class="row" style="border:0;padding:0 0 6px"><h3 style="margin:0">نمودار پیشرفت</h3><button class="btn o" id="pg"><i data-lucide="chart-line"></i>نمودار کلاس</button></div>${c.exams.length?Charts.line(c.exams,[{name:'میانگین کلاس',vals:c.exams.map(e=>avg(c.students.map(z=>z.grades[e]))),color:'var(--mu)',w:2,dash:true},{name:s.name,vals:c.exams.map(e=>s.grades[e]??null),color:'var(--rose-d)',w:3}]):'<p class="mu">نمره‌ای برای رسم نمودار نیست</p>'}<div class="legend"><span style="color:var(--rose-d)">${esc(s.name)}</span><span style="color:var(--mu)">میانگین کلاس</span></div></div>
  <div class="card"><div class="row" style="border:0;padding:0 0 6px"><h3 style="margin:0">اطلاعات شخصی و تحصیلی</h3><button class="btn o" id="ed"><i data-lucide="pencil"></i>ویرایش</button></div>
  ${[['کد ملی',s.nid],['تلفن دانش‌آموز',s.phone],['والد',s.parent.name+' · '+s.parent.phone]].map(x=>`<div class="row"><span class="mu">${x[0]}</span><span>${esc(x[1])}</span></div>`).join('')}
  <button class="btn o" id="pm" style="margin-top:8px"><i data-lucide="message-square"></i>پیام به والدین</button></div>
  ${tags('skills','چه چیزهایی را بلد است')}${tags('weak','نقاط ضعف و مباحث نیازمند تقویت')}
  <div class="card"><h3>سبک یادگیری</h3><div class="chips">${ST.map(x=>`<button class="chip ${x===s.style?'on':''}" data-style="${x}">${x}</button>`).join('')}</div></div>
  ${Place.card(s)}<div class="card"><h3>برنامه جبرانی</h3>${s.remedial.map((r,i)=>`<label class="row"><span class="${r.done?'done':''}">${esc(r.t)}</span><input type="checkbox" data-rem="${i}" ${r.done?'checked':''}></label>`).join('')}<div class="inline" style="margin-top:8px"><input data-in="rem" placeholder="مورد جدید"><button class="btn o" data-add="rem"><i data-lucide="plus"></i></button></div></div>
  <div class="card"><h3>یادداشت‌های دبیر</h3>${s.notes.map(n=>`<div class="row"><span>${esc(n.t)}<small>${n.d}</small></span></div>`).join('')}<div class="inline" style="margin-top:8px"><input data-in="note" placeholder="یادداشت جدید"><button class="btn o" data-add="note"><i data-lucide="plus"></i></button></div></div>
  <div class="card"><h3>نمرات</h3>${Object.entries(s.grades).map(([k,v])=>`<div class="row"><span>${esc(k)}</span><span class="badge ${tone(v)}">${fa(v)}</span></div>`).join('')||'<p class="mu">نمره‌ای ثبت نشده</p>'}<button class="btn o" id="an" style="margin-top:8px"><i data-lucide="sparkles"></i>تحلیل هوشمند</button></div>`;
  icons();
 };
 draw();
 el.onclick=e=>{
  const a=e.target.closest('[data-add]');if(a){const k=a.dataset.add,inp=$(`[data-in="${k}"]`),v=inp.value.trim();if(!v)return;
   if(k==='rem')s.remedial.push({t:v,done:false});else if(k==='note')s.notes.unshift({d:todayStr(),t:v});else s[k].push(v);draw()}
  const r=e.target.closest('[data-rm]');if(r){const[k,i]=r.dataset.rm.split(':');s[k].splice(+i,1);draw()}
  const y=e.target.closest('[data-style]');if(y){s.style=y.dataset.style;draw()}
  const m=e.target.closest('[data-rem]');if(m){s.remedial[m.dataset.rem].done=m.checked;draw()}
  if(e.target.closest('#pg')){Prog.sc=null;Prog.only=s.id;App.go('progress',c.id)}
  if(e.target.closest('#pm')){Comm.tab='p';Comm.sid=s.id;App.go('comm')}
  if(e.target.closest('#pl'))Place.open(c,s,draw);
  if(e.target.closest('#an')){Assistant.pending='تحلیل وضعیت '+s.name;App.go('assistant')}
  if(e.target.closest('#ed'))MentoraUI.editStudent(c,s,draw);
 };
};
