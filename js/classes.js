Views.classes=el=>{
 el.innerHTML=`<div class="sec"><h2>کلاس‌های من</h2><span class="xbtns"><button class="btn o" data-go="compare"><i data-lucide="scale"></i>مقایسه کلاس‌ها</button><button class="btn" id="newc"><i data-lucide="send"></i>درخواست کلاس جدید</button></span></div>
 ${DB.classes.map(c=>`<button class="card searchable" style="width:100%;text-align:right" data-go="class" data-p="${c.id}"><div class="row" style="border:0;padding:0"><span><b>${esc(c.name)}</b><small>${fa(c.students.length)} دانش‌آموز · کد <span class="code">${esc(c.code)}</span></small></span><span class="badge ${tone(cAvg(c))}">${fmt(cAvg(c))}</span></div></button>`).join('')}
 <p class="mu">ساخت کلاس جدید فقط با تأیید مدیر مدرسه انجام می‌شود.</p>${Perm.mine().length?Perm.card(Perm.mine().slice(-4).reverse()):''}`;
 $('#newc').onclick=()=>Perm.newClass();
};
const Class={tab:'overview',tabs:{},
 edit(c,done){
  sheet('ویرایش کلاس',`<div class="field"><label>نام کلاس</label><input id="ce-n" value="${esc(c.name)}"></div><div class="field"><label>کد اختصاصی کلاس</label><input id="ce-c" style="direction:ltr" value="${esc(c.code)}"></div><button class="btn" id="ce-s">ذخیره</button>`);
  $('#ce-s').onclick=()=>{const n=$('#ce-n').value.trim(),k=$('#ce-c').value.trim().toUpperCase();
   if(!n||!k)return toast('نام و کد را وارد کنید');if(DB.classes.some(x=>x!==c&&x.code===k))return toast('این کد قبلاً استفاده شده');
   c.name=n;c.code=k;closeSheet();toast('کلاس ویرایش شد');done&&done()}},
 remove(c){Perm.delClass(c)},
 list:[['overview','نمای کلی','layout-dashboard'],['students','دانش‌آموزان','users'],['homework','تکالیف','notebook-pen'],['exams','آزمون‌ها','clipboard-check'],['attendance','حضور و غیاب','calendar-check'],['device','دستگاه حضور','cpu'],['telegram','ربات تلگرام','send']]};
Views.class=(el,id)=>{
 const c=cls(id);if(!c)return App.go('classes');
 const box=()=>$('#tabbox');
 const draw=()=>{Class.tabs[Class.tab](c,box(),draw);icons()};
 el.innerHTML=` <div class="chead"><h1>${esc(c.name)}</h1><span class="code">${esc(c.code)}</span></div>
 <div class="seg">${Class.list.map(t=>`<button data-t="${t[0]}" class="${t[0]===Class.tab?'on':''}"><i data-lucide="${t[2]}"></i>${t[1]}</button>`).join('')}</div><div id="tabbox"></div>`;
 el.onclick=e=>{const b=e.target.closest('[data-t]');if(b){Class.tab=b.dataset.t;$$('.seg button').forEach(x=>x.classList.toggle('on',x===b));box().onclick=null;draw()}};
 draw();
};
Class.tabs.overview=(c,b)=>{
 const h=hwStats(c);
 b.innerHTML=`<div class="kpis"><div class="kpi"><b>${fmt(cAvg(c))}</b><span>میانگین نمرات</span></div><div class="kpi"><b>${fa(h.done)}/${fa(h.total)}</b><span>تکالیف تحویلی</span></div><div class="kpi"><b>${fa(attPct(c))}٪</b><span>حضور</span></div></div>
 <div class="card"><h3>عملکرد کلی کلاس</h3><div class="perf">${c.students.map(s=>`<div title="${esc(s.name)}" style="height:${(sAvg(s)||0)*5}%"></div>`).join('')||'<span class="mu">داده‌ای نیست</span>'}</div></div>
 <div class="xbtns"><button class="btn o" data-go="grades" data-p="${c.id}"><i data-lucide="chart-column"></i>دفتر نمرات</button><button class="btn o" data-go="progress" data-p="${c.id}"><i data-lucide="chart-line"></i>نمودار پیشرفت</button><button class="btn o" id="c-ed"><i data-lucide="pencil"></i>ویرایش کلاس</button><button class="btn o" id="c-del"><i data-lucide="trash-2"></i>درخواست حذف کلاس</button></div>`;
 b.onclick=e=>{if(e.target.closest('#c-ed'))Class.edit(c,()=>App.go('class',c.id,'back'));if(e.target.closest('#c-del'))Class.remove(c)};
};
Class.tabs.students=(c,b,draw)=>{
 const pend=id=>Perm.has('sd:'+id)?' <span class="badge y">حذف در انتظار تأیید</span>':Perm.has('se:'+id)?' <span class="badge y">ویرایش در انتظار تأیید</span>':'';
 const adds=Perm.all().filter(r=>r.st==='pending'&&r.kind==='stu_add'&&r.data.cid===c.id);
 b.innerHTML=`<div class="card">${c.students.map(s=>`<div class="row searchable"><button class="rt" data-info="${s.id}"><span class="it"><i data-lucide="user-round"></i></span><span>${esc(s.name)}${pend(s.id)}<small>مشاهده پروفایل</small></span></button><span><span class="badge ${tone(sAvg(s))}">${fmt(sAvg(s))}</span> <button class="ic sm" data-del="${s.id}" aria-label="درخواست حذف"><i data-lucide="trash-2"></i></button></span></div>`).join('')||'<p class="mu">هنوز دانش‌آموزی نیست</p>'}
 ${adds.map(r=>`<div class="row"><span>${esc(r.data.name)}<small>افزودن در انتظار تأیید مدیر</small></span><span class="badge y">در انتظار</span></div>`).join('')}
 <div class="xbtns" style="margin-top:10px"><button class="btn o" data-go="bulk"><i data-lucide="users-round"></i>عملیات گروهی</button></div>
 <div class="inline" style="margin-top:10px"><input id="ns" placeholder="نام دانش‌آموز جدید"><button class="btn" id="add"><i data-lucide="send"></i>درخواست افزودن</button></div>
 <p class="mu" style="margin:8px 0 0">افزودن، ویرایش و حذف دانش‌آموز پس از تأیید مدیر مدرسه انجام می‌شود.</p></div>`;
 b.onclick=e=>{
  const d=e.target.closest('[data-del]'),a=e.target.closest('#add'),i=e.target.closest('[data-info]');
  if(d){const s=c.students.find(x=>x.id==d.dataset.del);Perm.delStudent(c,s,draw)}
  if(a)MentoraUI.addStudent(c,draw,$('#ns').value.trim());
  if(i)App.go('student',i.dataset.info);
 };
};
