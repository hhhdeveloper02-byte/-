const SCHOOL='هنرستان سمپاد سعدی';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const en=s=>String(s).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const icons=()=>window.lucide&&lucide.createIcons();
const cls=id=>DB.classes.find(c=>c.id==id);
const avg=a=>{a=a.filter(x=>x!=null&&!isNaN(x));return a.length?a.reduce((s,x)=>s+x,0)/a.length:null};
const sAvg=s=>avg(Object.values(s.grades));
const cAvg=c=>avg(c.students.map(sAvg));
const tone=v=>v==null?'gr none':(v>=17?'g':v>=12?'y':'r')+' gr';
const fmt=v=>v==null?'—':fa(v.toFixed(1));
const total=()=>DB.classes.reduce((n,c)=>n+c.students.length,0);
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('show'),2400)}
function sheet(title,html){const s=$('#sheet');s.innerHTML=`<div class="sheet-box"><div class="sheet-h"><b>${title}</b><button class="ic" data-close aria-label="بستن"><i data-lucide="x"></i></button></div><div id="sheetBody">${html}</div></div>`;s.hidden=false;s.onclick=e=>{if(e.target===s||e.target.closest('[data-close]'))closeSheet()};icons()}
const closeSheet=()=>{$('#sheet').hidden=true};
// پنجره‌های اعلان داخل صفحه (جایگزین confirm و prompt مرورگر)
const Dlg={
 show({msg,input,ok='تأیید',no='انصراف',danger,ph},cb){
  const o=document.createElement('div');o.className='dlg-bg';
  o.innerHTML=`<div class="dlg" role="alertdialog" aria-modal="true"><p>${esc(msg)}</p>${input?`<input class="dlg-in" placeholder="${esc(ph||'')}">`:''}<div class="dlg-b"><button class="btn o" data-n>${esc(no)}</button><button class="btn ${danger?'d':''}" data-y>${esc(ok)}</button></div></div>`;
  document.body.append(o);const inp=$('.dlg-in',o);requestAnimationFrame(()=>{o.classList.add('on');(inp||$('[data-y]',o)).focus()});
  const end=v=>{o.classList.remove('on');setTimeout(()=>o.remove(),150);document.removeEventListener('keydown',kd,true);if(v!==null)cb(v)};
  const kd=e=>{if(e.key==='Escape'){e.stopPropagation();end(null)}if(e.key==='Enter'&&inp){e.preventDefault();end(inp.value)}};
  document.addEventListener('keydown',kd,true);
  o.onclick=e=>{if(e.target===o||e.target.closest('[data-n]'))end(null);else if(e.target.closest('[data-y]'))end(inp?inp.value:true)};
 }
};
const ask=(msg,cb,o)=>Dlg.show({msg,danger:/حذف|پاک|لغو/.test(msg),...o},cb);
const askInput=(msg,cb,o)=>Dlg.show({msg,input:true,...o},cb);
function download(name,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/csv;charset=utf-8'}));a.download=name;a.click();URL.revokeObjectURL(a.href)}
const Views={};
