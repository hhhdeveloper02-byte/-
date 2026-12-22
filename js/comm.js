// ارتباطات: والدین، مدیر، و دبیران نمونه مدارس دیگر
DB.peers=[
 {id:1,n:'خانم نگار حیدری',sc:'دبیرستان فرزانگان · تهران',sub:'ریاضی',yr:14,tip:'برای تدریس مشتق از مثال سرعت و شتاب خودرو شروع می‌کنم؛ مفهوم آهنگ تغییر زودتر جا می‌افتد. بعد از هر مبحث یک کوئیز ۵ دقیقه‌ای می‌گیرم.'},
 {id:2,n:'آقای کامران صفوی',sc:'دبیرستان شهید بهشتی · اصفهان',sub:'هندسه',yr:11,tip:'با نرم‌افزار ژئوژبرا تبدیل‌های هندسی را زنده نشان می‌دهم و دانش‌آموزان خودشان شکل‌ها را حرکت می‌دهند.'},
 {id:3,n:'خانم الهه مرادی',sc:'مدرسه سمپاد · شیراز',sub:'آمار و احتمال',yr:9,tip:'برای احتمال شرطی از بازی‌های ساده با مهره و تاس استفاده می‌کنم؛ گروه‌بندی کلاس به تیم‌های رقابتی هم بسیار مؤثر است.'},
 {id:4,n:'آقای بهزاد کریمی',sc:'دبیرستان امام علی · مشهد',sub:'ریاضی',yr:19,tip:'تمرین‌های جبرانی کوتاه و هفتگی برای دانش‌آموزان ضعیف دارم و بانک سؤال را بر اساس سطح آسان، متوسط و سخت دسته‌بندی کرده‌ام.'},
 {id:5,n:'خانم سمیرا نوری',sc:'دبیرستان شاهد · تبریز',sub:'فیزیک',yr:7,tip:'آزمایش‌های ساده با وسایل خانگی را به‌صورت ویدئوی کوتاه از دانش‌آموزان تحویل می‌گیرم.'},
 {id:6,n:'آقای پیمان رحیمی',sc:'دبیرستان نمونه دولتی · کرج',sub:'زبان انگلیسی',yr:16,tip:'هر جلسه ۱۰ دقیقه مکالمه جفتی دارم و نمره مشارکت را در دفتر ثبت می‌کنم.'},
 {id:7,n:'خانم مریم ابراهیمی',sc:'دبیرستان فرزانگان · رشت',sub:'ادبیات فارسی',yr:21,tip:'آرایه‌ها را با نمونه‌های امروزی (شعر و ترانه) آموزش می‌دهم تا دانش‌آموزان ارتباط بگیرند.'}
];
const PEER_REP=['خوشحال می‌شوم کمک کنم.','اگر بخواهید می‌توانیم بانک سؤال‌هایمان را با هم تبادل کنیم.','پیشنهاد می‌کنم یک جلسه آنلاین کوتاه هماهنگ کنیم تا دقیق‌تر صحبت کنیم.'];
const Comm={tab:'p',sid:null,pid:null,sf:'all',
 tpl:['اطلاع از غیبت امروز','نگرانی از افت نمره','تشویق و قدردانی','دعوت به جلسه حضوری'],
 th:k=>DB.threads[k]=DB.threads[k]||[]};
Views.comm=el=>{
 const key=()=>Comm.tab==='m'?'mgr':Comm.tab==='d'?'t'+Comm.pid:'p'+Comm.sid;
 const send=t=>{t=t.trim();if(!t)return;const k=key();Comm.th(k).push({f:'me',t,d:'اکنون'});
  if(Comm.tab==='d'){const p=DB.peers.find(x=>x.id==Comm.pid),n=Comm.th(k).filter(m=>m.f==='me').length;
   setTimeout(()=>{Comm.th(k).push({f:'them',t:n===1?p.tip:PEER_REP[(n-2)%PEER_REP.length],d:'اکنون'});if(App.cur==='comm'&&key()===k)draw()},1200)}
  draw();toast('پیام ارسال شد')};
 const chat=(title,chips,back,sub)=>`${back?`<button class="back" id="bk"><i data-lucide="arrow-right"></i>${back}</button>`:''}<div class="card"><b>${esc(title)}</b>${sub?`<div class="mu">${sub}</div>`:''}</div>
 ${Comm.th(key()).some(m=>m.f==='me')?'<div class="chat-tools"><button class="btn o" data-mclr="1"><i data-lucide="eraser"></i>پاک کردن پیام‌های من</button></div>':''}<div class="chat">${Comm.th(key()).map((m,i)=>`<div class="msg ${m.f==='me'?'me':'bot'}">${esc(m.t)}<div class="mu">${m.d}</div>${m.f==='me'?`<button class="msg-x" data-md="${i}" aria-label="حذف پیام"><i data-lucide="trash-2"></i></button>`:''}</div>`).join('')||'<p class="mu">گفت‌وگویی ثبت نشده</p>'}</div>
 <div class="chips">${chips.map(x=>`<button class="chip" data-q="${esc(x[1])}">${x[0]}</button>`).join('')}</div>
 <form class="composer" id="cf"><input id="ci" placeholder="پیام..." autocomplete="off"><button class="ic" style="background:var(--ac);color:var(--onac)" aria-label="ارسال"><i data-lucide="send"></i></button></form>`;
 const draw=()=>{
  let body;
  if(Comm.tab==='f')body=Feed.html();else if(Comm.tab==='m')body=chat('مدیر مدرسه',[['گزارش حضور و غیاب','گزارش حضور و غیاب کلاس‌ها ارسال شد.'],['گزارش تحصیلی','گزارش تحصیلی کلاس‌ها آماده است.'],['درخواست جلسه','درخواست جلسه هماهنگی دارم.']]);
  else if(Comm.tab==='d'){
   if(Comm.pid){const p=DB.peers.find(x=>x.id==Comm.pid);
    body=chat(p.n,[['روش تدریس این مبحث','سلام، روش تدریس مبحث فعلی را چطور پیش می‌برید؟'],['منابع پیشنهادی','لطفاً منابع و جزوه‌های مفید خود را معرفی کنید.'],['تبادل بانک سؤال','پیشنهاد می‌کنم بانک سؤال‌هایمان را با هم تبادل کنیم.']],'فهرست دبیران',`${esc(p.sc)} · ${esc(p.sub)} · ${fa(p.yr)} سال سابقه`)}
   else{
    const subs=[...new Set(DB.peers.map(p=>p.sub))],mine=p=>DB.teacher.subjects.includes(p.sub);
    const L=DB.peers.filter(p=>Comm.sf==='all'||p.sub===Comm.sf).sort((a,b)=>mine(b)-mine(a));
    body=`<p class="mu">دبیران نمونه مدارس دیگر؛ با آن‌ها گفت‌وگو کنید و از تجربه‌هایشان بهره ببرید.</p><div class="chips"><button class="chip ${Comm.sf==='all'?'on':''}" data-sf="all">همه</button>${subs.map(x=>`<button class="chip ${Comm.sf===x?'on':''}" data-sf="${esc(x)}">${esc(x)}</button>`).join('')}</div>
    ${L.map(p=>{const l=Comm.th('t'+p.id).at(-1);return`<button class="card searchable" style="width:100%;text-align:right" data-pid="${p.id}"><div class="row" style="border:0;padding:0"><span class="rt"><span class="it"><i data-lucide="school"></i></span><span><b>${esc(p.n)}</b><small>${esc(p.sc)}</small></span></span><span>${mine(p)?'<span class="badge g">هم‌درس شما</span> ':''}<span class="badge">${esc(p.sub)}</span></span></div>
    <div class="mu" style="margin-top:8px">${l?esc(l.t):'تجربه: '+esc(p.tip)}</div></button>`}).join('')||'<p class="mu">دبیری پیدا نشد</p>'}
    <p class="mu">در نسخه آزمایشی، پاسخ دبیران شبیه‌سازی می‌شود.</p>`}}
  else if(Comm.sid){const f=studentOf(Comm.sid);body=chat('والد '+f.s.name+' · '+f.s.parent.phone,Comm.tpl.map(x=>[x,x+'.']),'فهرست والدین')}
  else body='<div class="card">'+DB.classes.flatMap(c=>c.students).map(s=>{const l=Comm.th('p'+s.id).at(-1);return`<button class="row searchable" style="width:100%" data-sid="${s.id}"><span class="rt"><span class="it"><i data-lucide="user-round"></i></span><span>${esc(s.parent.name)}<small>${l?esc(l.t):'والد '+esc(s.name)}</small></span></span>${l&&l.f==='them'?'<span class="dot"></span>':''}</button>`}).join('')+'</div>';
  el.innerHTML=`<div class="seg"><button data-ct="p" class="${Comm.tab==='p'?'on':''}"><i data-lucide="users-round"></i>والدین</button><button data-ct="m" class="${Comm.tab==='m'?'on':''}"><i data-lucide="building-2"></i>مدیر</button><button data-ct="d" class="${Comm.tab==='d'?'on':''}"><i data-lucide="handshake"></i>دبیران مدارس دیگر</button><button data-ct="f" class="${Comm.tab==='f'?'on':''}"><i data-lucide="message-square-heart"></i>بازخورد</button></div>`+body;
  icons();const cf=$('#cf');if(cf)cf.onsubmit=e=>{e.preventDefault();send($('#ci').value)};
 };
 draw();
 el.onclick=e=>{
  if(Feed.click(e,draw))return;
  const md=e.target.closest('[data-md]');if(md){Comm.th(key()).splice(+md.dataset.md,1);draw();toast('پیام حذف شد');return}
  if(e.target.closest('[data-mclr]')){ask('همه پیام‌هایی که فرستاده‌اید در این گفت‌وگو پاک شود؟',()=>{DB.threads[key()]=Comm.th(key()).filter(m=>m.f!=='me');draw();toast('پیام‌های شما پاک شد')});return}
  const t=e.target.closest('[data-ct]');if(t){Comm.tab=t.dataset.ct;Comm.sid=null;Comm.pid=null;draw()}
  const s=e.target.closest('[data-sid]');if(s){Comm.sid=+s.dataset.sid;draw()}
  const p=e.target.closest('[data-pid]');if(p){Comm.pid=+p.dataset.pid;draw()}
  const f=e.target.closest('[data-sf]');if(f){Comm.sf=f.dataset.sf;draw()}
  if(e.target.closest('#bk')){Comm.sid=null;Comm.pid=null;draw()}
  const q=e.target.closest('[data-q]');if(q)send(q.dataset.q);
 };
};
Views.notices=el=>{
 const draw=()=>{el.innerHTML=`<div class="sec"><h2>پیام‌ها و اعلان‌ها</h2><button class="btn o" id="ra"><i data-lucide="check-check"></i>همه خوانده شد</button></div><div class="card">${DB.notices.map((n,i)=>`<button class="row" style="width:100%" data-n="${i}"><span class="rt"><span class="it"><i data-lucide="bell"></i></span><span>${n.t}<small>${n.d}</small></span></span>${n.read?'':'<span class="dot"></span>'}</button>`).join('')}</div>`;icons()};
 draw();
 el.onclick=e=>{const n=e.target.closest('[data-n]');if(n){DB.notices[n.dataset.n].read=true;draw()}if(e.target.closest('#ra')){DB.notices.forEach(x=>x.read=true);draw()}};
};
