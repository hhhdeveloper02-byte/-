// نمودار پیشرفت دانش‌آموزان (خطی، SVG بدون وابستگی)
const Charts={
 pal:['#003d74','#003262','var(--tx)'],
 // series: [{name,vals,color,w,dash}] — نقطهٔ اول (قدیمی‌ترین آزمون) سمت راست
 line(labels,series){
  const W=360,H=230,pl=12,pr=30,pt=14,pb=40,n=labels.length;
  const X=i=>n===1?(W-pr+pl)/2:W-pr-i*((W-pr-pl)/(n-1)),Y=v=>pt+(H-pt-pb)*(1-v/20);
  let g='';[0,5,10,15,20].forEach(v=>g+=`<line class="ch-grid" x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ch-t" x="${W-6}" y="${Y(v)+3}" text-anchor="end">${fa(v)}</text>`);
  labels.forEach((l,i)=>{g+=`<text class="ch-t" x="${X(i)}" y="${H-pb+14}" text-anchor="middle">${esc(l.length>9?l.slice(0,8)+'…':l)}</text>`});
  series.forEach(s=>{
   let d='',pen=false;s.vals.forEach((v,i)=>{if(v==null){pen=false;return}d+=(pen?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)+' ';pen=true});
   g+=`<path class="ch-ln ${s.dash?'ch-dash':''}" d="${d}" style="stroke:${s.color};stroke-width:${s.w||2.2}${s.dd?';stroke-dasharray:'+s.dd:''}"/>`;
   s.vals.forEach((v,i)=>{if(v!=null)g+=`<circle class="ch-dot" cx="${X(i)}" cy="${Y(v)}" r="${s.w>2.5?4:3.2}" style="fill:${s.color}"><title>${esc(s.name)} · ${esc(labels[i])}: ${fa(+v.toFixed(1))}</title></circle>`})});
  return`<svg class="pg-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="نمودار پیشرفت">${g}</svg>`}
};
const Prog={cid:null,sel:null,sc:null,avgOn:true,only:null};
Views.progress=(el,id)=>{
 if(id)Prog.cid=+id;if(!cls(Prog.cid))Prog.cid=DB.classes[0]?.id;
 const c=cls(Prog.cid);if(!c){el.innerHTML='<p class="mu">ابتدا یک کلاس بسازید.</p>';return}
 if(Prog.sc!==c.id){Prog.sel=new Set(c.students.slice(0,4).map(s=>s.id));Prog.sc=c.id}
 if(Prog.only!=null){Prog.sel=new Set([Prog.only]);Prog.only=null}
 const col=s=>Charts.pal[c.students.indexOf(s)%Charts.pal.length];
 const draw=()=>{
  const ex=c.exams,ca=ex.map(e=>avg(c.students.map(s=>s.grades[e])));
  const series=[];if(Prog.avgOn)series.push({name:'میانگین کلاس',vals:ca,color:'var(--tx)',w:3,dash:true});
  c.students.filter(s=>Prog.sel.has(s.id)).forEach(s=>series.push({name:s.name,vals:ex.map(e=>s.grades[e]??null),color:col(s),dd:['','7 4','2 4'][Math.floor(c.students.indexOf(s)/3)%3]}));
  // تغییر آخرین دو نمره هر دانش‌آموز
  const ch=c.students.map(s=>{const v=ex.map(e=>s.grades[e]).filter(x=>x!=null);return{s,last:v.at(-1),d:v.length>1?v.at(-1)-v.at(-2):null}});
  const w=ch.filter(x=>x.d!=null),best=[...w].sort((a,b)=>b.d-a.d)[0],worst=[...w].sort((a,b)=>a.d-b.d)[0];
  const cd=ca.filter(x=>x!=null).length>1?ca.filter(x=>x!=null).at(-1)-ca.filter(x=>x!=null).at(-2):null;
  const arrow=d=>d==null?'<span class="badge">—</span>':`<span class="badge ${d>0.05?'g':d<-0.05?'r':'y'}">${d>0.05?'▲':d<-0.05?'▼':'●'} ${fa(Math.abs(d).toFixed(1))}</span>`;
  el.innerHTML=`<div class="sec"><h2>نمودار پیشرفت دانش‌آموزان</h2></div>
  <div class="chips">${DB.classes.map(x=>`<button class="chip ${x.id==c.id?'on':''}" data-pc="${x.id}">${esc(x.name)}</button>`).join('')}</div>
  <div class="kpis"><div class="kpi"><b>${cd==null?'—':(cd>=0?'▲ ':'▼ ')+fa(Math.abs(cd).toFixed(1))}</b><span>روند میانگین کلاس</span></div><div class="kpi"><b style="font-size:14px">${best&&best.d>0?esc(best.s.name.split(' ')[0]):'—'}</b><span>بیشترین پیشرفت</span></div><div class="kpi"><b style="font-size:14px">${worst&&worst.d<0?esc(worst.s.name.split(' ')[0]):'—'}</b><span>بیشترین افت</span></div></div>
  <div class="card">${ex.length?Charts.line(ex,series):'<p class="mu">هنوز آزمونی برای رسم نمودار ثبت نشده است.</p>'}${ex.length===1?'<p class="mu">برای نمایش روند، حداقل دو آزمون لازم است.</p>':''}
  <div class="chips pg-leg"><button class="chip ${Prog.avgOn?'on':''}" data-pa><span class="dotc" style="background:var(--tx)"></span>میانگین کلاس</button>${c.students.map(s=>`<button class="chip ${Prog.sel.has(s.id)?'on':''}" data-ps="${s.id}"><span class="dotc" style="background:${col(s)}"></span>${esc(s.name)}</button>`).join('')}</div>
  <div class="inline"><button class="btn o" data-pall>نمایش همه</button><button class="btn o" data-pnone>پنهان کردن همه</button></div></div>
  <div class="card"><h3>تغییر نسبت به آزمون قبل</h3>${[...ch].sort((a,b)=>(b.d??-99)-(a.d??-99)).map(x=>`<button class="row" style="width:100%" data-go="student" data-p="${x.s.id}"><span class="rt"><span class="dotc" style="background:${col(x.s)}"></span>${esc(x.s.name)}</span><span>${x.last!=null?`<span class="mu">آخرین: ${fa(x.last)}</span> `:''}${arrow(x.d)}</span></button>`).join('')||'<p class="mu">دانش‌آموزی نیست</p>'}</div>`;
  icons()};
 draw();
 el.onclick=e=>{
  const pc=e.target.closest('[data-pc]'),ps=e.target.closest('[data-ps]');
  if(pc){Prog.cid=+pc.dataset.pc;return Views.progress(el)}
  if(ps){const k=+ps.dataset.ps;Prog.sel.has(k)?Prog.sel.delete(k):Prog.sel.add(k);draw()}
  if(e.target.closest('[data-pa]')){Prog.avgOn=!Prog.avgOn;draw()}
  if(e.target.closest('[data-pall]')){Prog.sel=new Set(c.students.map(s=>s.id));draw()}
  if(e.target.closest('[data-pnone]')){Prog.sel=new Set();draw()}
 };
};
