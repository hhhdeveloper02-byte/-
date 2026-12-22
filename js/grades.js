const Grades={
 cid:null,sort:'name',
 // تشخیص «نام + نمره» از متن گفتاری/نوشتاری
 parse(text,c){
  const t=en(text),m=t.match(/(\d+(?:[.\/]\d+)?)/);if(!m)return null;
  const v=parseFloat(m[1].replace('/','.'));if(v<0||v>20)return null;
  const s=c.students.find(s=>t.includes(s.name)||s.name.split(' ').some(p=>p.length>2&&t.includes(p)));
  return s?{s,v}:null;
 },
 set(c,s,exam,v){if(!c.exams.includes(exam))c.exams.push(exam);s.grades[exam]=v},
 ranked(c){return [...c.students].sort((a,b)=>(sAvg(b)??-1)-(sAvg(a)??-1))},
 report(c){
  const r=this.ranked(c),low=r.filter(s=>sAvg(s)!=null&&sAvg(s)<12);
  return `گزارش تحصیلی ${c.name}\nمیانگین کلاس: ${fmt(cAvg(c))}\nبرترین: ${r[0]?r[0].name+' ('+fmt(sAvg(r[0]))+')':'—'}\nنیازمند توجه: ${low.map(s=>s.name).join('، ')||'ندارد'}`;
 }
};
Views.grades=(el,id)=>{
 if(id)Grades.cid=id;if(!cls(Grades.cid))Grades.cid=DB.classes[0]?.id;
 const c=cls(Grades.cid);
 if(!c){el.innerHTML='<p class="mu">ابتدا یک کلاس بسازید.</p>';return}
 const rank={};Grades.ranked(c).forEach((s,i)=>rank[s.id]=i+1);
 let list=[...c.students];
 if(Grades.sort==='avg')list=Grades.ranked(c);
 const cell=v=>v==null?'<span class="sc gr none" title="نمره ثبت نشده">—</span>':`<span class="sc t-${tone(v)}">${fa(v)}</span>`;
 el.innerHTML=`<div class="chips">${DB.classes.map(x=>`<button class="chip ${x.id==c.id?'on':''}" data-c="${x.id}">${esc(x.name)}</button>`).join('')}</div>
 <div class="tools">
  <button class="btn" id="g-add"><i data-lucide="plus"></i>ثبت نمره</button>
  <button class="btn o" id="g-voice"><i data-lucide="mic"></i>ثبت صوتی</button>
  <button class="btn o" id="g-photo"><i data-lucide="camera"></i>عکس برگه</button>
  <button class="btn o" id="g-imp"><i data-lucide="upload"></i>دریافت فایل</button>
  <button class="btn o" id="g-exp"><i data-lucide="download"></i>خروجی Excel</button>
  <button class="btn o" id="g-rep"><i data-lucide="file-text"></i>گزارش</button>
  <button class="btn o" id="g-ai"><i data-lucide="sparkles"></i>تحلیل</button>
  <button class="btn o" id="g-edit"><i data-lucide="pencil-line"></i>ویرایش نمره</button>
  <button class="btn o" id="g-sheet"><i data-lucide="printer"></i>برگه امتحانی</button>
  <button class="btn o" id="g-online"><i data-lucide="globe"></i>آزمون آنلاین</button>
  <button class="btn o" id="g-prog"><i data-lucide="chart-line"></i>نمودار پیشرفت</button>
  <button class="btn o" id="g-w"><i data-lucide="percent"></i>ضرایب و نهایی</button>
  <button class="btn o" id="g-card"><i data-lucide="file-badge"></i>کارنامه</button>
  <input type="file" id="f-img" accept="image/*" hidden><input type="file" id="f-csv" accept=".csv,.txt" hidden>
 </div>
 <div class="chips"><button class="chip ${Grades.sort==='name'?'on':''}" data-sort="name">ترتیب الفبا</button><button class="chip ${Grades.sort==='avg'?'on':''}" data-sort="avg">رتبه‌بندی بر اساس نمره</button></div>
 <div class="tbl"><table><thead><tr><th>رتبه</th><th>دانش‌آموز</th>${c.exams.map(x=>`<th>${esc(x)}</th>`).join('')}<th>میانگین</th>${Weights.on(c)?'<th>نهایی</th>':''}</tr></thead>
 <tbody>${list.map(s=>`<tr class="searchable"><td>${fa(rank[s.id])}</td><td>${esc(s.name)}</td>${c.exams.map(x=>`<td>${cell(s.grades[x])}</td>`).join('')}<td>${cell(sAvg(s))}</td>${Weights.on(c)?`<td>${cell((f=>f==null?null:+f.toFixed(1))(Weights.final(c,s)))}</td>`:''}</tr>`).join('')}
 <tr><td></td><td><b>میانگین کلاس</b></td>${c.exams.map(x=>`<td><b>${fmt(avg(c.students.map(s=>s.grades[x])))}</b></td>`).join('')}<td><b>${fmt(cAvg(c))}</b></td>${Weights.on(c)?`<td><b>${fmt(avg(c.students.map(s=>Weights.final(c,s))))}</b></td>`:''}</tr></tbody></table></div>
 <div class="legend lg3"><span class="lg-g">بالا (۱۷+)</span><span class="lg-y">متوسط (۱۲ تا ۱۷)</span><span class="lg-r">پایین (زیر ۱۲)</span><span class="lg-n">بدون نمره</span></div>
 <div class="sec"><h2>برگه‌های امتحانی و آزمون آنلاین</h2><button class="btn" data-xnew id="g-newx"><i data-lucide="plus"></i>آزمون جدید</button></div>${Exam.list(c)}`;
 const re=()=>Views.grades(el);
 el.onclick=e=>{
  const ch=e.target.closest('[data-c]');if(ch){Grades.cid=+ch.dataset.c;re()}
  const so=e.target.closest('[data-sort]');if(so){Grades.sort=so.dataset.sort;re()}
  if(Exam.click(e,c,re))return;
 };
 $('#g-add').onclick=()=>MentoraUI.gradeModal(c.id,re);
 $('#g-voice').onclick=()=>Speech.listen(txt=>{
  const r=Grades.parse(txt,c);if(!r)return toast('«'+txt+'» تشخیص داده نشد. مثال: علی رضایی ۱۸');
  ask(`ثبت نمره ${fa(r.v)} برای ${r.s.name}؟`,()=>{Grades.set(c,r.s,c.exams.at(-1)||'نمره جدید',r.v);toast('ثبت شد');re()},{ok:'ثبت'})
 });
 $('#g-photo').onclick=()=>$('#f-img').click();
 $('#f-img').onchange=e=>{if(!e.target.files[0])return;
  // نمونه آزمایشی OCR — در نسخه واقعی به سرویس OCR در بک‌اند ارسال می‌شود
  const found=c.students.slice(0,4).map(s=>({s,v:Math.round(8+Math.random()*12)}));
  sheet('نتایج استخراج از عکس (آزمایشی)',`<p class="mu">پیش از ثبت بررسی کنید.</p>${found.map(f=>`<div class="row"><span>${esc(f.s.name)}</span><b>${fa(f.v)}</b></div>`).join('')}<button class="btn" id="oc">تأیید و ثبت</button>`);
  $('#oc').onclick=()=>{found.forEach(f=>Grades.set(c,f.s,'برگه اسکن‌شده',f.v));closeSheet();toast('نمرات ثبت شد');re()};
 };
 $('#g-imp').onclick=()=>$('#f-csv').click();
 $('#f-csv').onchange=async e=>{const f=e.target.files[0];if(!f)return;let n=0;
  (await f.text()).split(/\r?\n/).forEach(l=>{const p=l.split(/[,;\t]/);if(p.length<2)return;const s=c.students.find(x=>x.name===p[0].trim()),v=parseFloat(en(p[1]));if(s&&!isNaN(v)){Grades.set(c,s,'فایل واردشده',v);n++}});
  toast(fa(n)+' نمره وارد شد');re()};
 $('#g-exp').onclick=()=>{
  const rows=[['رتبه','نام',...c.exams,'میانگین'],...Grades.ranked(c).map((s,i)=>[i+1,s.name,...c.exams.map(x=>s.grades[x]??''),sAvg(s)?.toFixed(2)??''])];
  download(`mentora-${c.code}.csv`,rows.map(r=>r.join(',')).join('\n'));toast('فایل Excel (CSV) ساخته شد')};
 $('#g-rep').onclick=()=>{sheet('گزارش تحصیلی',`<p style="white-space:pre-line">${esc(Grades.report(c))}</p><button class="btn" id="rd"><i data-lucide="download"></i>دریافت</button>`);$('#rd').onclick=()=>{download('report.csv',Grades.report(c));toast('گزارش دریافت شد')}};
 $('#g-sheet').onclick=()=>Exam.pick(c,x=>Exam.show(c,x,re));
 $('#g-online').onclick=()=>Exam.pick(c,x=>Online.open(c,x,re));
 $('#g-prog').onclick=()=>App.go('progress',c.id);
 $('#g-w').onclick=()=>Weights.open(c,re);
 $('#g-card').onclick=()=>Card.open(c);
 $('#g-edit').onclick=()=>Grades.editor(c,re);
 $('#g-ai').onclick=()=>{Assistant.pending='تحلیل نمرات '+c.name;App.go('assistant')};
};
Grades.editor=(c,done)=>{
 if(!c.students.length||!c.exams.length)return toast('هنوز نمره‌ای برای ویرایش نیست');
 sheet('ویرایش یا حذف نمره',`<div class="field"><label>دانش‌آموز</label><select id="ge-s">${c.students.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select></div>
 <div class="field"><label>آزمون</label><select id="ge-e">${c.exams.map(x=>`<option>${esc(x)}</option>`).join('')}</select></div>
 <div class="field"><label>نمره (۰ تا ۲۰)</label><input id="ge-v" inputmode="decimal"></div>
 <div class="xbtns"><button class="btn" id="ge-ok">ذخیره</button><button class="btn d" id="ge-del"><i data-lucide="trash-2"></i>حذف نمره</button></div>`);
 const cur=()=>c.students.find(s=>s.id==$('#ge-s').value),fill=()=>{const v=cur().grades[$('#ge-e').value];$('#ge-v').value=v==null?'':v};
 $('#ge-s').onchange=fill;$('#ge-e').onchange=fill;fill();
 $('#ge-ok').onclick=()=>{const v=parseFloat(en($('#ge-v').value).replace('/','.'));if(isNaN(v)||v<0||v>20)return toast('نمره معتبر نیست');cur().grades[$('#ge-e').value]=v;closeSheet();toast('نمره ویرایش شد');done&&done()};
 $('#ge-del').onclick=()=>{const s=cur(),e=$('#ge-e').value;if(s.grades[e]==null)return toast('نمره‌ای ثبت نشده');ask('نمره «'+e+'» برای '+s.name+' حذف شود؟',()=>{delete s.grades[e];closeSheet();toast('نمره حذف شد');done&&done()})};
};
const Speech={listen(cb){
 const R=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!R)return askInput('مرورگر از گفتار پشتیبانی نمی‌کند. متن را تایپ کنید:',t=>t&&t.trim()&&cb(t),{ok:'ثبت'})
 const r=new R();r.lang='fa-IR';r.onresult=e=>cb(e.results[0][0].transcript);r.onerror=()=>toast('خطا در دریافت صدا');r.onstart=()=>toast('در حال گوش دادن...');r.start();
}};
