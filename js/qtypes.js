// انواع سؤال + فرم مشترک ویرایش سؤال (برای بانک سؤال و سازنده آزمون)
// هر سؤال: {t, type, opts, ans, key, tfa, pairs, lines, ruled, score}
//  - lines: تعداد خط (ارتفاع) جای پاسخ روی برگه   - ruled: true = خط‌دار ، false = کادر خالی بی‌خط
const QT={
 mcq:{n:'تستی (۴ گزینه‌ای)',s:'تستی',ic:'list-checks'},
 tf:{n:'صحیح / غلط',s:'صحیح/غلط',ic:'toggle-left'},
 blank:{n:'جای‌خالی',s:'جای‌خالی',ic:'text-cursor-input'},
 short:{n:'پاسخ کوتاه',s:'پاسخ کوتاه',ic:'pen-line',sp:{lines:2,ruled:true}},
 desc:{n:'تشریحی',s:'تشریحی',ic:'align-right',sp:{lines:5,ruled:true}},
 match:{n:'جورکردنی',s:'جورکردنی',ic:'arrow-left-right'},
 draw:{n:'رسم شکل / نمودار',s:'رسم شکل',ic:'shapes',sp:{lines:8,ruled:false}}
};
QT.ML=['الف','ب','ج','د','ه','و','ز','ح','ط','ی','ک','ل'];
QT.name=t=>QT[t]&&QT[t].n||'تشریحی';
QT.keys=['mcq','tf','blank','short','desc','match','draw'];
QT.sn=t=>QT[t]&&QT[t].s||'تشریحی';
QT.hasSp=t=>!!(QT[t]&&QT[t].sp);
QT.auto=q=>q.type==='mcq'||q.type==='tf';
QT.right=q=>q.type==='tf'?(q.tfa?1:0):q.ans;
QT.norm=o=>{
 const q={...o};q.type=QT.keys.includes(q.type)?q.type:'desc';q.t=q.t||'';
 q.opts=[...(o.opts||['','','',''])];while(q.opts.length<4)q.opts.push('');
 q.ans=o.ans||0;q.key=o.key||'';q.tfa=o.tfa!==false;
 q.pairs=(o.pairs||[]).map(p=>({a:p.a||'',b:p.b||''}));
 if(q.type==='match'&&q.pairs.length<2)while(q.pairs.length<2)q.pairs.push({a:'',b:''});
 if(QT.hasSp(q.type)){const sp=QT[q.type].sp;q.lines=o.lines>0?+o.lines:sp.lines;q.ruled=o.ruled!=null?!!o.ruled:sp.ruled}
 return q};
QT.badge=q=>QT.hasSp(q.type)?`${QT.sn(q.type)} · ${fa(QT.norm(q).lines)} خط · ${QT.norm(q).ruled?'خط‌دار':'بدون خط'}`:QT.sn(q.type);
QT.validate=q=>{
 if(!q.t.trim())return 'متن سؤال را وارد کنید';
 if(q.type==='mcq'&&q.opts.some(o=>!o.trim()))return 'هر چهار گزینه را وارد کنید';
 if(q.type==='blank'&&!/_{2,}/.test(q.t))return 'جای خالی را با ____ (چند زیرخط) در متن سؤال مشخص کنید';
 if(q.type==='match'&&(q.pairs.length<2||q.pairs.some(p=>!p.a.trim()||!p.b.trim())))return 'جورکردنی: حداقل دو ردیف کامل لازم است';
 return ''};
// نمای جورکردنی: ستون سمت چپ به ترتیب جابه‌جا می‌شود تا جواب‌ها در یک ردیف نباشند
QT.mview=q=>{const n=q.pairs.length,ord=[...Array(n).keys()].map(i=>(i+1)%n);
 const B=ord.map((pi,j)=>({l:QT.ML[j]||fa(j+1),t:q.pairs[pi].b,pi}));
 return{A:q.pairs.map((p,i)=>({n:i+1,t:p.a,l:(B.find(b=>b.pi===i)||{}).l})),B}};
// جای پاسخ روی برگه
QT.space=q=>{const n=QT.norm(q);return`<div class="${n.ruled?'xp-ans':'xp-box'}" style="height:${Math.round(n.lines*26)}px"></div>`};

const QForm={
 typeSel:(q,i)=>`<select data-qi="${i}" data-f="type" aria-label="نوع سؤال">${QT.keys.map(k=>`<option value="${k}" ${k===q.type?'selected':''}>${QT[k].n}</option>`).join('')}</select>`,
 body(q,i){
  const D=`data-qi="${i}"`,L=Exam.L;let h=`<textarea class="f-in" rows="2" ${D} data-f="t" placeholder="متن سؤال${q.type==='blank'?' (جای خالی را با ____ بنویسید)':''}">${esc(q.t)}</textarea>`;
  if(q.type==='mcq')h+=`<div class="xopts">${q.opts.map((p,k)=>`<label><span>${L[k]}</span><input class="f-in" ${D} data-f="opt" data-n="${k}" value="${esc(p)}"></label>`).join('')}</div><div class="field" style="margin:6px 0 0"><label>گزینه صحیح</label><select ${D} data-f="ans">${L.map((l,k)=>`<option value="${k}" ${k==q.ans?'selected':''}>${l}</option>`).join('')}</select></div>`;
  if(q.type==='tf')h+=`<div class="chips" style="margin-top:6px"><span class="mu" style="align-self:center">پاسخ صحیح:</span><button type="button" class="chip ${q.tfa?'on':''}" ${D} data-act="tf" data-v="1">صحیح</button><button type="button" class="chip ${q.tfa?'':'on'}" ${D} data-act="tf" data-v="0">غلط</button></div>`;
  if(q.type==='blank'||q.type==='short')h+=`<div class="field" style="margin:6px 0 0"><label>${q.type==='blank'?'پاسخ جای‌خالی (برای پاسخنامه)':'پاسخ صحیح (برای پاسخنامه)'}</label><input class="f-in" ${D} data-f="key" value="${esc(q.key)}"></div>`;
  if(q.type==='desc')h+=`<div class="field" style="margin:6px 0 0"><label>پاسخ نمونه (اختیاری، برای پاسخنامه)</label><textarea class="f-in" rows="2" ${D} data-f="key">${esc(q.key)}</textarea></div>`;
  if(q.type==='match')h+=`<div class="mu" style="margin:6px 0 2px">هر ردیف یک جفت درست است؛ در برگه ستون دوم جابه‌جا چاپ می‌شود.</div>${q.pairs.map((p,k)=>`<div class="mrow"><input class="f-in" ${D} data-f="pa" data-n="${k}" placeholder="مورد ${fa(k+1)}" value="${esc(p.a)}"><i data-lucide="arrow-left"></i><input class="f-in" ${D} data-f="pb" data-n="${k}" placeholder="جفت آن" value="${esc(p.b)}"><button type="button" class="ic sm" ${D} data-act="delpair" data-v="${k}" aria-label="حذف ردیف"><i data-lucide="x"></i></button></div>`).join('')}<button type="button" class="btn o" ${D} data-act="addpair" style="margin-top:6px"><i data-lucide="plus"></i>ردیف جدید</button>`;
  if(QT.hasSp(q.type)){const n=QT.norm(q);
   h+=`<div class="qsp"><b>جای پاسخ روی برگه</b>
   <div class="qsp-r"><span>${q.type==='draw'?'ارتفاع کادر':'تعداد خط'}</span><span class="step"><button type="button" class="ic sm" ${D} data-act="ln" data-v="-1" aria-label="کمتر">−</button><b>${fa(n.lines)}</b><button type="button" class="ic sm" ${D} data-act="ln" data-v="1" aria-label="بیشتر">+</button></span>
   <span class="mu">${n.lines>=40?'حداکثر':''}</span></div>
   <div class="chips" style="padding:0"><button type="button" class="chip ${n.ruled?'on':''}" ${D} data-act="ruled" data-v="1">خط‌دار</button><button type="button" class="chip ${n.ruled?'':'on'}" ${D} data-act="ruled" data-v="0">بدون خط (کادر خالی)</button></div>
   <div class="qsp-pv ${n.ruled?'':'box'}" style="height:${Math.min(n.lines,12)*13}px"></div>${n.lines>12?`<small class="mu">پیش‌نمایش تا ۱۲ خط نشان داده می‌شود</small>`:''}</div>`}
  return h},
 // رویداد input (بدون رسم مجدد)
 input(q,t){const f=t.dataset.f,k=t.dataset.n;
  if(f==='t')q.t=t.value;else if(f==='key')q.key=t.value;else if(f==='opt')q.opts[k]=t.value;else if(f==='pa')q.pairs[k].a=t.value;else if(f==='pb')q.pairs[k].b=t.value},
 // رویداد change؛ true = نیاز به رسم مجدد
 change(q,t){const f=t.dataset.f;
  if(f==='ans'){q.ans=+t.value;return false}
  if(f==='type'){const ty=t.value;q.type=ty;const sp=QT[ty].sp;if(sp){q.lines=sp.lines;q.ruled=sp.ruled}else{delete q.lines;delete q.ruled}
   if(ty==='match'&&q.pairs.length<2)while(q.pairs.length<2)q.pairs.push({a:'',b:''});return true}
  return false},
 click(q,b){const a=b.dataset.act,v=b.dataset.v;
  if(a==='tf')q.tfa=v==='1';
  else if(a==='ruled')q.ruled=v==='1';
  else if(a==='ln')q.lines=Math.max(1,Math.min(40,QT.norm(q).lines+(+v)));
  else if(a==='addpair')q.pairs.push({a:'',b:''});
  else if(a==='delpair'){if(q.pairs.length<=2)return toast('حداقل دو ردیف لازم است'),false;q.pairs.splice(+v,1)}
  else return false;
  return true},
 // نمایش خلاصه برای کارت بانک سؤال
 show(q){q=QT.norm(q);let h=`<div>${esc(q.t)}</div>`;
  if(q.type==='mcq')h+=`<div class="xp-o2">${q.opts.map((p,k)=>`<span class="${k===q.ans?'ok':''}">${Exam.L[k]}) ${esc(p)}</span>`).join('')}</div>`;
  if(q.type==='tf')h+=`<div class="xp-o2"><span class="${q.tfa?'ok':''}">صحیح</span><span class="${q.tfa?'':'ok'}">غلط</span></div>`;
  if(q.type==='match')h+=`<div class="xp-o2">${q.pairs.map(p=>`<span>${esc(p.a)} ⟵ ${esc(p.b)}</span>`).join('')}</div>`;
  if((q.type==='blank'||q.type==='short'||q.type==='desc')&&q.key)h+=`<div class="mu" style="margin-top:4px">پاسخ: ${esc(q.key)}</div>`;
  return h}
};
