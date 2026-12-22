Class.tgSync=(c,draw)=>{const h=c.homework.at(-1);if(!h)return toast('ابتدا تکلیف بسازید');let n=0;c.students.forEach(s=>{if(!h.subs[s.id]&&Math.random()>.4){h.subs[s.id]={ai:null,ok:false};n++}});toast(fa(n)+' تکلیف از گروه تلگرام دریافت شد (شبیه‌سازی)');draw()};
Class.tabs.telegram=(c,b,draw)=>{
 const feed=c.homework.flatMap(h=>c.students.filter(s=>h.subs[s.id]).map(s=>[s.name,h.title])).slice(-5).reverse();
 b.innerHTML=`<div class="card"><h3>ربات تلگرام کلاس</h3><div class="row"><span>وضعیت ربات</span><span class="badge g">فعال (آزمایشی)</span></div><div class="field" style="margin-top:8px"><label>شناسه گروه</label><input id="tg" value="${esc(c.tg)}" style="direction:ltr"></div><div class="inline"><button class="btn" id="sv"><i data-lucide="check"></i>ذخیره</button><button class="btn o" id="ts"><i data-lucide="radio"></i>تست اتصال</button><button class="btn o" id="sy"><i data-lucide="refresh-cw"></i>دریافت تکالیف</button></div></div>
 <div class="card"><h3>ارسال اعلان به گروه</h3><div class="field"><textarea id="am" rows="3" placeholder="متن اعلان یا یادآوری تکلیف..." style="border:1px solid var(--ln);background:var(--s2);border-radius:12px;padding:10px"></textarea></div><button class="btn" id="sa"><i data-lucide="send"></i>ارسال</button>${c.tgLog.map(x=>`<div class="row"><span>${esc(x)}</span></div>`).join('')}</div>
 <div class="card"><h3>آخرین تکالیف دریافتی</h3>${feed.map(f=>`<div class="row"><span class="rt"><span class="it"><i data-lucide="file-check"></i></span><span>${esc(f[0])}<small>${esc(f[1])}</small></span></span></div>`).join('')||'<p class="mu">موردی نیست</p>'}</div>
 <div class="card"><h3>اعضای گروه</h3>${c.students.map(s=>`<div class="row"><span>${esc(s.name)}</span><span class="badge ${s.tg?'g':'y'}">${s.tg?'عضو':'عضو نشده'}</span></div>`).join('')}</div>`;
 b.onclick=e=>{
  if(e.target.closest('#sv')){c.tg=$('#tg').value.trim()||c.tg;toast('ذخیره شد')}
  if(e.target.closest('#ts'))toast('اتصال به ربات برقرار است (شبیه‌سازی)');
  if(e.target.closest('#sy'))Class.tgSync(c,draw);
  if(e.target.closest('#sa')){const v=$('#am').value.trim();if(!v)return toast('متن خالی است');c.tgLog.unshift(v);toast('در گروه ارسال شد');draw()}
 };
};
