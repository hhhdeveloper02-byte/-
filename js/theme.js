// تم روشن/تاریک — دکمهٔ ماه/خورشید در هدر و صفحهٔ ورود (data-theme-btn)
const Theme={
 init(){document.body.classList.toggle('dark',localStorage.getItem('mentora-theme')==='dark');document.body.removeAttribute('data-pal');localStorage.removeItem('mentora-pal');this.paint()},
 toggle(){const d=document.body.classList.toggle('dark');localStorage.setItem('mentora-theme',d?'dark':'light');this.paint();toast(d?'پوسته تاریک':'پوسته روشن')},
 isDark:()=>document.body.classList.contains('dark'),
 // ماه در حالت روشن (برای رفتن به تاریک)، خورشید در حالت تاریک (برای رفتن به روشن)
 paint(){
  const d=this.isDark();
  document.querySelectorAll('[data-theme-btn]').forEach(b=>{
   b.innerHTML=`<i data-lucide="${d?'sun':'moon'}"></i>`;
   const t=d?'حالت روشن':'حالت تاریک';b.setAttribute('aria-label',t);b.title=t;
  });
  this.syncTiles();
  window.lucide&&lucide.createIcons();
 },
 // کاشی «تغییر پوسته» در پنل خدمات هم ماه/خورشید را نشان می‌دهد
 syncTiles(){
  const want=this.isDark()?'sun':'moon';
  document.querySelectorAll('#view .sv').forEach(b=>{
   const lab=b.lastElementChild,ic=b.querySelector('.sv-ic');
   if(!lab||!ic||lab.textContent.trim()!=='تغییر پوسته'||ic.querySelector('.lucide-'+want))return;
   ic.innerHTML=`<i data-lucide="${want}"></i>`;window.lucide&&lucide.createIcons();
  });
 }
};
Theme.init();
document.addEventListener('click',e=>{if(e.target.closest('[data-theme-btn]'))Theme.toggle()});
{const v=document.getElementById('view');v&&new MutationObserver(()=>Theme.syncTiles()).observe(v,{childList:true,subtree:true})}
