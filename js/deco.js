// آیکون خودکار برای سرتیتر هر بخش (کارت‌ها و عنوان‌های صفحه) که آیکون ندارند
(()=>{
const MAP=[['برنامه','calendar-clock'],['تکلیف','notebook-pen'],['سؤال','circle-help'],['سوال','circle-help'],['کلاس','graduation-cap'],['نمر','chart-column'],['میانگین','trending-up'],['خلاصه','layout-list'],['اعلان','bell'],['پیام','message-circle'],['درخواست','inbox'],['حضور','calendar-check'],['غیاب','calendar-x'],['آزمون','clipboard-check'],['دانش‌آموز','users'],['گزارش','file-text'],['مدرک','folder-open'],['مدارک','folder-open'],['والد','users-round'],['مدیر','building-2'],['پروفایل','user-round'],['رمز','lock'],['تنظیم','settings'],['دستگاه','cpu'],['ربات','bot'],['تلگرام','send'],['بانک','library'],['گروه','users-round'],['نمودار','chart-line'],['خدمات','layout-grid'],['فیلتر','list-filter'],['جستجو','search'],['بازخورد','message-square-heart'],['گواهی','file-check'],['کارنامه','award'],['ضریب','percent'],['دفتر','book-open'],['پیشرفت','chart-line'],['دستیار','sparkles'],['طرح','lightbulb'],['سابقه','history'],['اطلاعیه','megaphone'],['دبیر','presentation'],['هشدار','triangle-alert'],['ثبت','square-pen'],['برگه','file-pen-line'],['آنلاین','globe'],['شناسنامه','id-card'],['پرونده','folder-open'],['تعیین سطح','gauge']];
const pick=t=>{for(const m of MAP)if(t.includes(m[0]))return m[1];return 'folder-open'};
let q=0;
function deco(){q=0;let add=0;
 document.querySelectorAll('#view .card>h3,#view .sec>h2,#view .chead>h1,#sheet .sheet-h>b,#view .sv-head>h1').forEach(h=>{
  if(h.dataset.dc||h.querySelector('i[data-lucide],svg.lucide'))return;h.dataset.dc=1;
  const t=h.textContent.trim();if(!t)return;
  h.insertAdjacentHTML('afterbegin',`<i data-lucide="${pick(t)}" class="h-ic"></i>`);add++});
 if(add&&window.lucide)lucide.createIcons()}
const sched=()=>{if(!q)q=requestAnimationFrame(deco)};
new MutationObserver(sched).observe(document.body,{childList:true,subtree:true});
document.addEventListener('DOMContentLoaded',sched);
})();
