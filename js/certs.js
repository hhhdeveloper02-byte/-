// گواهی غیبت: موجه/غیرموجه کردن غیبت‌ها و صدور گواهی رسمی قابل چاپ
const Cert={
 why:['بیماری','مراسم خانوادگی','اعزام به مسابقه / اردو','سفر ضروری','سایر'],
 paper(c,s,R){
  const t=DB.teacher,ok=R.filter(r=>r.j.ok===true).length,no=R.filter(r=>r.j.ok===false).length;
  return`<div class="xp" style="min-height:0"><div class="xp-fr"><div class="xp-bism">به نام خدا</div>
  <div class="xp-hd"><div class="r">جمهوری اسلامی ایران<br>وزارت آموزش و پرورش<br>${esc(t.school||'')}</div><div class="c"><div class="xp-ttl">گواهی غیبت دانش‌آموز</div><div class="xp-sub">کلاس ${esc(c.name)}</div></div><div class="l">تاریخ صدور: ${todayStr()}<br>شماره: ${esc(c.code)}-${fa(s.id)}</div></div>
  <p style="margin:14px 0;line-height:2.2">بدین‌وسیله گواهی می‌شود دانش‌آموز <b>${esc(s.name)}</b> به کد ملی ${esc(fa(s.nid))} در کلاس درس ${esc(Exam.subj(c))} (${esc(c.name)}) در تاریخ‌های زیر غایب بوده است:</p>
  <table class="xp-q"><thead><tr><th class="xc">ردیف</th><th>تاریخ</th><th>وضعیت غیبت</th><th>علت</th></tr></thead><tbody>${R.map((r,i)=>`<tr><td class="xc">${fa(i+1)}</td><td>${esc(r.date)}</td><td class="xc">${r.j.ok===true?'موجه':r.j.ok===false?'غیرموجه':'در حال بررسی'}</td><td>${r.j.ok===true?esc(r.j.r):'—'}</td></tr>`).join('')}</tbody></table>
  <div class="xp-ft"><span>مجموع غیبت: ${fa(R.length)} جلسه</span><span>موجه: ${fa(ok)}</span><span>غیرموجه: ${fa(no)}</span></div>
  <div class="xp-ft" style="margin-top:36px"><span>امضای دبیر ${esc(t.name)}: ..........</span><span>مهر و امضای مدیر: ..........</span></div></div></div>`;
 },
 open(c){
  const ids=c.students.filter(s=>c.attLog.some(l=>l.absent.includes(s.id)));
  if(!ids.length)return toast('هنوز غیبتی ثبت نشده است');
  const d={sid:ids[0].id};
  const rows=s=>c.attLog.filter(l=>l.absent.includes(s.id)).map(l=>{l.j=l.j||{};return{date:l.date,j:l.j[s.id]=l.j[s.id]||{ok:null,r:this.why[0]}}});
  const draw=()=>{
   const s=c.students.find(x=>x.id==d.sid),R=rows(s);
   sheet('گواهی غیبت',`<div class="field"><label>دانش‌آموز (فقط دانش‌آموزان دارای غیبت)</label><select id="ct-s">${ids.map(x=>`<option value="${x.id}" ${x.id==d.sid?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div>
   ${R.map((r,i)=>`<div class="card" style="box-shadow:none;margin-bottom:8px"><div class="row" style="border:0;padding:0 0 6px"><b>${esc(r.date)}</b><span class="badge ${r.j.ok===true?'g':r.j.ok===false?'r':'y'}">${r.j.ok===true?'موجه':r.j.ok===false?'غیرموجه':'بررسی نشده'}</span></div>
   <div class="chips" style="padding:0 0 6px"><button class="chip ${r.j.ok===true?'on':''}" data-jo="${i}:1">موجه</button><button class="chip ${r.j.ok===false?'on':''}" data-jo="${i}:0">غیرموجه</button></div>
   ${r.j.ok===true?`<select class="f-in" data-jr="${i}">${this.why.map(w=>`<option ${w===r.j.r?'selected':''}>${w}</option>`).join('')}</select>`:''}</div>`).join('')}
   <div class="xbtns"><button class="btn" id="ct-p"><i data-lucide="printer"></i>صدور گواهی (چاپ / PDF)</button><button class="btn o" id="ct-m"><i data-lucide="send"></i>ارسال به والدین</button></div>`);
   const b=$('#sheetBody');
   b.onchange=e=>{if(e.target.id==='ct-s'){d.sid=e.target.value;draw()}const i=e.target.dataset.jr;if(i!=null)R[i].j.r=e.target.value};
   b.onclick=e=>{
    const o=e.target.closest('[data-jo]');if(o){const[i,v]=o.dataset.jo.split(':');R[i].j.ok=v==='1';draw()}
    if(e.target.closest('#ct-p'))Exam.print(this.paper(c,s,R));
    if(e.target.closest('#ct-m')){Comm.th('p'+s.id).push({f:'me',t:`گواهی غیبت ${s.name} (${c.name}): ${fa(R.length)} جلسه غیبت، ${fa(R.filter(r=>r.j.ok===true).length)} مورد موجه.`,d:'اکنون'});toast('گواهی برای والدین ارسال شد')}
   };icons()};
  draw();
 }
};
