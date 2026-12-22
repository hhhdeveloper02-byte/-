// داده‌های آزمایشی (Mock) — بعداً با REST API / FastAPI جایگزین می‌شود
const DB={
 teacher:{name:'سارا احمدی',nid:'0012345678',subject:'ریاضی'},
 classes:[
  {id:1,name:'ریاضی دهم الف',code:'MTH-10A',exams:['کوئیز ۱','میان‌ترم'],students:[
   {id:1,name:'علی رضایی',grades:{'کوئیز ۱':18,'میان‌ترم':19}},{id:2,name:'مریم کریمی',grades:{'کوئیز ۱':15,'میان‌ترم':16}},
   {id:3,name:'حسین محمدی',grades:{'کوئیز ۱':9,'میان‌ترم':8}},{id:4,name:'زهرا صادقی',grades:{'کوئیز ۱':17,'میان‌ترم':18}},
   {id:5,name:'امیر نوری',grades:{'کوئیز ۱':12,'میان‌ترم':11}}]},
  {id:2,name:'هندسه یازدهم ب',code:'GEO-11B',exams:['کوئیز ۱','میان‌ترم'],students:[
   {id:6,name:'نیلوفر حسینی',grades:{'کوئیز ۱':14,'میان‌ترم':13}},{id:7,name:'پارسا جعفری',grades:{'کوئیز ۱':19,'میان‌ترم':20}},
   {id:8,name:'سارا موسوی',grades:{'کوئیز ۱':10,'میان‌ترم':12}},{id:9,name:'کیان فرهادی',grades:{'کوئیز ۱':7,'میان‌ترم':9}}]},
  {id:3,name:'آمار دوازدهم ج',code:'STA-12C',exams:['کوئیز ۱'],students:[
   {id:10,name:'الهام رحیمی',grades:{'کوئیز ۱':16}},{id:11,name:'محمد صالحی',grades:{'کوئیز ۱':13}},{id:12,name:'دانیال آقایی',grades:{'کوئیز ۱':18}}]}
 ],
 schedule:[{t:'۰۷:۴۵',c:1,topic:'مشتق — قواعد'},{t:'۰۹:۳۰',c:2,topic:'تبدیل‌های هندسی'},{t:'۱۱:۱۵',c:3,topic:'احتمال شرطی'}],
 questions:[{s:'علی رضایی',c:1,q:'چرا مشتق ثابت صفر است؟'},{s:'نیلوفر حسینی',c:2,q:'تفاوت تجانس و تشابه چیست؟'}],
 notices:[{t:'جلسه شورای دبیران، فردا ساعت ۱۰',d:'امروز'},{t:'آخرین مهلت ثبت نمرات میان‌ترم: پنج‌شنبه',d:'دیروز'},{t:'گزارش حضور و غیاب هفته ارسال شد',d:'۲ روز پیش'}],
 contacts:[{n:'آقای رضایی (والد علی)',r:'والد'},{n:'خانم کریمی (والد مریم)',r:'والد'},{n:'مدیر مدرسه',r:'مدیر'}]
};
DB.teacher.subjects=['ریاضی','هندسه','آمار و احتمال'];DB.teacher.school=SCHOOL;DB.teacher.photo=null;
// پروفایل دبیر در مرورگر ذخیره می‌شود (در نسخه واقعی: API)
(()=>{try{const s=JSON.parse(localStorage.getItem('mentora-teacher')||'null');if(s)Object.assign(DB.teacher,s)}catch(e){}if(DB.teacher.school==='دبیرستان نمونه دولتی')DB.teacher.school=SCHOOL;DB.teacher.subject=DB.teacher.subjects.join('، ')})();
const saveTeacher=()=>{const t=DB.teacher;t.subject=t.subjects.join('، ');try{localStorage.setItem('mentora-teacher',JSON.stringify({name:t.name,school:t.school,subjects:t.subjects,photo:t.photo}))}catch(e){toast('حافظه مرورگر پر است؛ عکس کوچک‌تری انتخاب کنید')}};
let NEXT_ID=100;

const todayStr=()=>new Date().toLocaleDateString('fa-IR');
function initClass(c){
 c.device=c.device||'ESP-'+c.code;c.tg=c.tg||'@'+c.code.toLowerCase().replace(/-/g,'_')+'_group';
 c.homework=c.homework||[];c.attLog=c.attLog||[];c.examList=c.examList||[];
}
DB.classes.forEach(c=>{initClass(c);
 const S=c.students;
 c.homework.push({id:c.id*10+1,title:'تمرین فصل '+fa(c.id+1),due:'۱۴۰۵/۰۸/'+fa(20+c.id),subs:Object.fromEntries(S.slice(0,S.length-1).map((s,i)=>[s.id,{ai:i%2?null:14+i%6,ok:i===0}]))});
 c.attLog.push({date:'دیروز',absent:S.length>3?[S[2].id]:[]},{date:'۲ روز پیش',absent:[]});
 c.examList.push({id:c.id*10+1,title:'میان‌ترم',date:'۱۴۰۵/۰۸/۱۰',qs:['مشتق تابع را بیابید.','حد را محاسبه کنید.'],graded:true});
});
const hwStats=c=>{let d=0,t=0;c.homework.forEach(h=>{t+=c.students.length;d+=Object.keys(h.subs).filter(k=>c.students.some(s=>s.id==k)).length});return{done:d,total:t}};
const hwPending=c=>c.homework.reduce((n,h)=>n+Object.values(h.subs).filter(x=>!x.ok).length,0);
const attPct=c=>{if(!c.attLog.length||!c.students.length)return 0;const a=c.attLog.reduce((n,l)=>n+l.absent.length,0);return Math.round(100*(1-a/(c.attLog.length*c.students.length)))};

const SK=['جبر','هندسه','حل مسئله','محاسبات ذهنی','خواندن نمودار'],WK=['اثبات','احتمال','تمرکز','سرعت حل','مثلثات'],ST=['دیداری','شنیداری','حرکتی','خواندن/نوشتن'],PS=['دبیرستان شاهد','مدرسه شهید بهشتی','دبیرستان فرزانگان','مدرسه امام علی'];
function initStudent(s){const i=s.id;
 s.nid=s.nid||String(1234500000+i*7919);s.phone=s.phone||'0'+String(9120000000+i*1234567);
 s.parent=s.parent||{name:'والد '+s.name.split(' ')[0],phone:'0'+String(9130000000+i*7654321)};
 s.prev=s.prev||PS[i%4];s.prevAvg=s.prevAvg??(14+i%6);s.skills=s.skills||[SK[i%5],SK[(i+2)%5]];s.weak=s.weak||[WK[i%5]];
 s.style=s.style||ST[i%4];s.notes=s.notes||[];s.remedial=s.remedial||[];s.tg=s.tg??(i%4!==0)}
DB.classes.forEach(c=>c.students.forEach(initStudent));
DB.threads={mgr:[{f:'them',t:'سلام، لطفاً گزارش حضور و غیاب این هفته را ارسال کنید.',d:'دیروز'}],p3:[{f:'them',t:'سلام، علت افت نمره حسین چیست؟',d:'امروز'}]};
DB.notices.forEach((n,i)=>n.read=i>0);
DB.classes.forEach(c=>c.dev={online:true,last:'امروز ۰۷:۴۰',fw:'1.2.0',rssi:-58});
DB.classes.forEach(c=>c.tgLog=[]);
const studentOf=id=>{for(const c of DB.classes){const s=c.students.find(x=>x.id==id);if(s)return{s,c}}};
