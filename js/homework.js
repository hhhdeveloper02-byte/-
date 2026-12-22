Class.tabs.homework=(c,b,draw)=>{
 const stat=h=>{const d=c.students.filter(s=>h.subs[s.id]).length;return{d,n:c.students.length-d,p:c.students.filter(s=>h.subs[s.id]&&!h.subs[s.id].ok).length}};
 b.innerHTML=`<div class="tools two"><button class="btn" id="hn"><i data-lucide="plus"></i>تکلیف جدید</button><button class="btn o" id="ht"><i data-lucide="send"></i>دریافت از تلگرام</button></div>
 ${c.homework.map(h=>{const s=stat(h);return`<button class="card hcard" data-h="${h.id}"><div class="row" style="border:0;padding:0"><span class="rt"><span class="it"><i data-lucide="notebook-pen"></i></span><span><b>${esc(h.title)}</b><small>مهلت: ${h.due}</small></span></span><i data-lucide="chevron-left"></i></div>
 <div class="chips" style="margin:8px 0 0"><span class="badge g">تحویل: ${fa(s.d)}</span><span class="badge r">نشده: ${fa(s.n)}</span><span class="badge y">در انتظار تأیید: ${fa(s.p)}</span></div></button>`}).join('')||'<p class="mu">تکلیفی ثبت نشده است</p>'}`;
 const open=h=>{
  sheet(esc(h.title),`<div class="tools two"><button class="btn" id="ai"><i data-lucide="sparkles"></i>بررسی هوشمند</button><button class="btn o" id="rm"><i data-lucide="bell-ring"></i>یادآوری نشده‌ها</button></div>`+
  c.students.map(s=>{const x=h.subs[s.id],g=x&&x.ai!=null?x.ai:null;
   const sub=!x?'تحویل نشده':x.ok?'نمره نهایی ثبت شد — قابل ویرایش':x.ai==null?'در انتظار بررسی — نمره را وارد کنید':'نمره پیشنهادی هوش مصنوعی';
   const left=!x?'<span class="badge gr none">بدون نمره</span>':`<span class="inline"><input class="sc-in ${g==null?'':'t-'+tone(g)}" data-i="${s.id}" value="${g==null?'':g}" placeholder="—" inputmode="decimal"><button class="btn ${x.ok?'o':''}" data-ok="${s.id}" aria-label="${x.ok?'ویرایش نمره':'ثبت نمره'}"><i data-lucide="${x.ok?'pencil':'check'}"></i></button></span>`;
   return`<div class="row"><span>${esc(s.name)}<small>${sub}</small></span>${left}</div>`}).join(''));
  $('#sheetBody').onclick=e=>{
   if(e.target.closest('#ai')){let n=0;Object.values(h.subs).forEach(x=>{if(x.ai==null){x.ai=Math.round(10+Math.random()*10);n++}});toast(fa(n)+' تکلیف بررسی شد');open(h)}
   if(e.target.closest('#rm')){toast('یادآوری برای '+fa(c.students.filter(s=>!h.subs[s.id]).length)+' نفر ارسال شد')}
   const k=e.target.closest('[data-ok]');if(k){const id=+k.dataset.ok,s=c.students.find(x=>x.id===id),v=parseFloat(en($(`[data-i="${id}"]`).value));
    if(isNaN(v)||v<0||v>20)return toast('نمره معتبر نیست');const wasOk=h.subs[id].ok;h.subs[id].ai=v;h.subs[id].ok=true;Grades.set(c,s,'تکلیف: '+h.title,v);toast(h.subs[id].ok&&wasOk?'نمره ویرایش شد':'نمره در پرونده ثبت شد');open(h);draw()}
  };
 };
 b.onclick=e=>{
  const k=e.target.closest('[data-h]');if(k)open(c.homework.find(h=>h.id==k.dataset.h));
  if(e.target.closest('#hn')){sheet('تکلیف جدید','<div class="field"><label>عنوان</label><input id="t1"></div><div class="field"><label>مهلت تحویل</label><input id="t2" placeholder="۱۴۰۵/۰۹/۰۱"></div><button class="btn" id="t3">ثبت</button>');
   $('#t3').onclick=()=>{const t=$('#t1').value.trim();if(!t)return toast('عنوان را وارد کنید');c.homework.push({id:NEXT_ID++,title:t,due:$('#t2').value||'—',subs:{}});closeSheet();draw()}}
  if(e.target.closest('#ht'))Class.tgSync(c,draw);
 };
};
