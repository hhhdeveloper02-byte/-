Class.tabs.attendance=(c,b,draw)=>{
 let t=c.attLog.find(l=>l.date===todayStr());if(!t){t={date:todayStr(),absent:[]};c.attLog.unshift(t)}
 b.innerHTML=`<div class="card"><div class="row" style="border:0;padding:0 0 6px"><b>امروز · ${t.date}</b><span class="badge ${t.absent.length?'y':'g'}">${fa(c.students.length-t.absent.length)} حاضر</span></div>
 ${c.students.map(s=>{const a=t.absent.includes(s.id);return`<button class="row att searchable" data-a="${s.id}" style="width:100%"><span>${esc(s.name)}</span><span class="badge ${a?'r':'g'}">${a?'غایب':'حاضر'}</span></button>`}).join('')}</div>
 <div class="tools two"><button class="btn o" id="ad"><i data-lucide="cpu"></i>دریافت از دستگاه</button><button class="btn o" id="ae"><i data-lucide="download"></i>Excel</button><button class="btn o" id="as"><i data-lucide="send"></i>ارسال به دفتر</button><button class="btn o" id="an"><i data-lucide="bell-ring"></i>اطلاع به والدین غایبان</button><button class="btn o" id="ac"><i data-lucide="file-check"></i>گواهی غیبت</button></div>
 <div class="card"><h3>روزهای قبل</h3>${c.attLog.filter(l=>l!==t).slice(0,5).map(l=>`<div class="row"><span>${l.date}</span><span class="mu">${fa(l.absent.length)} غایب</span></div>`).join('')||'<p class="mu">سابقه‌ای نیست</p>'}</div>`;
 b.onclick=e=>{
  const a=e.target.closest('[data-a]');if(a){const id=+a.dataset.a;t.absent=t.absent.includes(id)?t.absent.filter(x=>x!==id):[...t.absent,id];draw()}
  if(e.target.closest('#ad'))Class.devSync(c,draw);
  if(e.target.closest('#ae'))download(`attendance-${c.code}.csv`,'تاریخ,نام,وضعیت\n'+c.attLog.flatMap(l=>c.students.map(s=>`${l.date},${s.name},${l.absent.includes(s.id)?'غایب':'حاضر'}`)).join('\n'));
  if(e.target.closest('#an')){const L=c.students.filter(s=>t.absent.includes(s.id));if(!L.length)return toast('امروز غایبی ثبت نشده است');
   L.forEach(s=>Comm.th('p'+s.id).push({f:'me',t:s.name+' امروز ('+t.date+') در کلاس '+c.name+' غایب بود.',d:'اکنون'}));toast('پیام غیبت برای والدین '+fa(L.length)+' نفر ارسال شد')}
  if(e.target.closest('#as'))toast('گزارش برای دبیر و دفتر مدرسه ارسال شد');
  if(e.target.closest('#ac'))Cert.open(c);
 };
};
