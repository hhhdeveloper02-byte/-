const App={
 cur:'home',param:null,hist:[],
 tabs:[['home','خانه','house'],['classes','کلاس‌ها','graduation-cap'],['grades','نمرات','chart-column'],['services','خدمات','layout-grid'],['assistant','دستیار','sparkles']],
 // opt: 'reset' (ریشه تب‌ها)، 'back' (بازگشت)، در غیر این صورت صفحه فعلی در تاریخچه ذخیره می‌شود
 go(v,p,opt){
  p=p??null;
  if(opt==='reset')this.hist=[];
  else if(opt!=='back'&&this.cur&&!(this.cur===v&&this.param==p))this.hist.push([this.cur,this.param,Class.tab]);
  if(this.hist.length>40)this.hist.shift();
  this.cur=v;this.param=p;
  const el=$('#view');el.onclick=null;el.oninput=null;$('#q').value='';$('#q').placeholder='جستجو...';$('#q').oninput=this.defQ;
  const tab=v==='pn'?p:{class:'classes',student:'classes',myreqs:'classes',progress:'services',bank:'services',coach:'services',docs:'services',notices:'home',records:'grades',bulk:'classes',sheet:'grades',charts:'services',compare:'classes',calendar:'services',tasks:'services',builder:'assistant',files:'services',access:'services'}[v]||v;
  $$('#nav [data-go]').forEach(b=>b.classList.toggle('on',b.dataset.go===tab));
  Views[v](el,p);$('#backBtn').hidden=!this.hist.length;if(!$('#bellBtn').hidden)this.bell();icons();window.scrollTo(0,0);
 },
 back(){const h=this.hist.pop();if(!h)return this.go('home',null,'reset');Class.tab=h[2];this.go(h[0],h[1],'back')},
 defQ(e){const q=e.target.value.trim();$$('#view .searchable').forEach(x=>x.style.display=x.textContent.includes(q)?'':'none')},
 bell(){const b=$('#bellBtn');if(!b)return;b.hidden=false;b.onclick=()=>this.go('notices');const n=DB.notices.filter(x=>!x.read).length,e=$('#bellN');e.hidden=!n;e.textContent=fa(n)},
 avatar(){const t=DB.teacher,b=$('#avatarBtn');b.innerHTML=t.photo?`<img src="${t.photo}" alt="">`:esc(t.name[0])},
 start(){
  const R=localStorage.getItem('mentora-role');if(R&&R!=='teacher'){document.body.classList.add('pn-teacher');return Panel.start(R,localStorage.getItem('mentora-kind'))}
  document.body.classList.add('pn-teacher');
  $('#menuBtn').onclick=()=>Menu.open();$('#avatarBtn').onclick=()=>Menu.profile();$('#nav').classList.remove('two');$('#menuBtn').innerHTML='<i data-lucide="menu"></i>';['drw','drwbg'].forEach(i=>{const o=$('#'+i);if(o)o.remove()});
  $('#login').hidden=true;$('#app').hidden=false;
  $('#nav').innerHTML=`<div class="brand"><b>م</b>منتورا</div>`+this.tabs.map(t=>`<button data-go="${t[0]}" data-root="1"><i data-lucide="${t[2]}"></i>${t[1]}</button>`).join('');
  this.bell();this.avatar();this.hist=[];this.cur=null;this.go('home',null,'reset');
 },
 stop(){document.body.classList.add('pn-teacher');const bb=$('#bellBtn');if(bb)bb.hidden=true;$('#app').hidden=true;$('#login').hidden=false;Auth.render()},
 init(){
  document.addEventListener('click',e=>{
   const bk=e.target.closest('[data-back]');if(bk&&!bk.closest('#sheet'))return this.back();
   const b=e.target.closest('[data-go]');if(b&&b.dataset.go==='class')Class.tab='overview';
   if(b&&!b.closest('#sheet'))this.go(b.dataset.go,b.dataset.p,b.closest('#nav')?'reset':undefined)});
  $('#menuBtn').onclick=()=>Menu.open();$('#avatarBtn').onclick=()=>Menu.profile();
  Auth.user()?this.start():this.stop();
  icons();
 }
};
App.init();
