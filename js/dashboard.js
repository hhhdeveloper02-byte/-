Views.home=el=>{
 const t=DB.teacher,it=(i,x)=>`<span class="it"><i data-lucide="${i}"></i></span><span>${x}</span>`;
 const pend=DB.classes.flatMap(c=>c.homework.map(h=>({c,h,n:Object.values(h.subs).filter(x=>!x.ok).length})).filter(x=>x.n));
 el.innerHTML=`<div class="hero"><span class="hero-ic"><i data-lucide="presentation"></i></span><div><span>خوش آمدید</span><h1>${esc(t.name)}، روز بخیر</h1><small>${esc(t.school||'دبیر')}</small></div></div>
 <div class="stats"><div class="stat"><b>${fa(total())}</b><span>دانش‌آموز</span><div class="mini">${DB.classes.map(c=>`<em>${esc(c.name.split(' ')[0])} ${fa(c.students.length)}</em>`).join('')}</div></div>
 <div class="stat dk"><b>${fa(DB.classes.length)}</b><span>کلاس فعال</span></div></div>
 <div class="cols"><div>
 <div class="card"><h3>برنامه تدریس امروز</h3>${DB.schedule.map(s=>`<button class="row" style="width:100%" data-go="class" data-p="${s.c}"><span class="rt">${it('clock',`${s.t} · ${esc(cls(s.c).name)}<small>${s.topic}</small>`)}</span><i data-lucide="chevron-left"></i></button>`).join('')}</div>
 <div class="card"><h3>تکالیف در انتظار بررسی</h3>${pend.map(x=>`<button class="row" style="width:100%" data-hw="${x.c.id}"><span class="rt">${it('notebook-pen',`${esc(x.h.title)}<small>${esc(x.c.name)}</small>`)}</span><span class="badge y">${fa(x.n)}</span></button>`).join('')||'<p class="mu">موردی نیست</p>'}</div>
 <div class="card"><h3>سؤالات چالشی دانش‌آموزان</h3>${DB.questions.map(q=>`<div class="row"><span class="rt">${it('circle-help',`${q.q}<small>${q.s}</small>`)}</span><button class="ic sm" data-ask="${esc(q.q)}" aria-label="پاسخ با دستیار"><i data-lucide="sparkles"></i></button></div>`).join('')}</div></div><div>
 <div class="sec"><h2>کلاس‌های من</h2><a data-go="classes">همه</a></div>
 <div class="cls-grid">${DB.classes.map(c=>`<button class="cls-card" data-go="class" data-p="${c.id}"><b>${esc(c.name)}</b><div class="mu">${fa(c.students.length)} دانش‌آموز</div></button>`).join('')}</div>
 <div class="sec"><h2>خلاصه نمرات</h2><a data-go="grades">دفتر نمرات</a></div>
 <div class="card">${DB.classes.map(c=>{const a=cAvg(c);return`<div class="row" style="display:block"><div style="display:flex;justify-content:space-between"><span>${esc(c.name)}</span><span class="badge ${tone(a)}">${fmt(a)}</span></div><div class="bar"><i style="width:${(a||0)*5}%"></i></div></div>`}).join('')}</div>
 <div class="card"><h3>آخرین اعلان‌ها</h3>${DB.notices.map(x=>`<div class="row"><span class="rt">${it('bell',`${x.t}<small>${x.d}</small>`)}</span></div>`).join('')}</div></div></div>`;
 el.onclick=e=>{
  const a=e.target.closest('[data-ask]');if(a){Assistant.pending=a.dataset.ask;App.go('assistant')}
  const h=e.target.closest('[data-hw]');if(h){Class.tab='homework';App.go('class',h.dataset.hw)}
 };
};
