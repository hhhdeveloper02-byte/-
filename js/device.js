Class.devSync=(c,draw)=>{const t=c.attLog.find(l=>l.date===todayStr())||(c.attLog.unshift({date:todayStr(),absent:[]}),c.attLog[0]);const s=c.students[Math.floor(Math.random()*c.students.length)];t.absent=s?[s.id]:[];c.dev.last='اکنون';toast('اطلاعات دستگاه '+c.device+' دریافت شد (شبیه‌سازی)');draw()};
Class.tabs.device=(c,b,draw)=>{
 const t=c.attLog.find(l=>l.date===todayStr()),ps=c.students.filter(s=>!t||!t.absent.includes(s.id));
 b.innerHTML=`<div class="card"><h3>دستگاه حضور و غیاب (ESP32)</h3>
 ${[['کد دستگاه / کلاس',`<span class="code">${esc(c.device)}</span>`],['وضعیت',`<span class="badge ${c.dev.online?'g':'r'}">${c.dev.online?'آنلاین':'آفلاین'}</span>`],['آخرین همگام‌سازی',c.dev.last],['قدرت سیگنال',fa(c.dev.rssi)+' dBm'],['نسخه نرم‌افزار',fa(c.dev.fw)]].map(x=>`<div class="row"><span class="mu">${x[0]}</span><span>${x[1]}</span></div>`).join('')}
 <p class="mu">کد به اتاق و دستگاه اختصاص دارد و با تغییر دانش‌آموزان عوض نمی‌شود.</p>
 <div class="inline"><button class="btn" id="ds"><i data-lucide="refresh-cw"></i>همگام‌سازی</button><button class="btn o" id="dt"><i data-lucide="activity"></i>تست دستگاه</button><button class="btn o" id="dr"><i data-lucide="send"></i>ارسال گزارش</button></div></div>
 <div class="card"><h3>رویدادهای امروز دستگاه</h3>${ps.map((s,i)=>`<div class="row"><span class="rt"><span class="it"><i data-lucide="scan-line"></i></span><span>${esc(s.name)}<small>ورود ثبت شد</small></span></span><span class="mu">${fa('07:'+String(30+i*2).padStart(2,'0'))}</span></div>`).join('')||'<p class="mu">رویدادی نیست</p>'}</div>`;
 b.onclick=e=>{
  if(e.target.closest('#ds'))Class.devSync(c,draw);
  if(e.target.closest('#dt')){toast('دستگاه پاسخ داد (شبیه‌سازی)')}
  if(e.target.closest('#dr'))toast('گزارش برای دبیر و دفتر مدرسه ارسال شد');
 };
};
