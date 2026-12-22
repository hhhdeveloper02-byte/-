/* v35/v36 — بازسازی ناوبری پنل دبیر (موبایل‌محور)
   اصول: ۴ تب بر اساس کار دبیر · هر صفحه مسیر «کجا هستم» دارد · هر کار یک خانهٔ اصلی · خدمات = جست‌وجو.
   این فایل آخر از همه بارگذاری می‌شود و روی App / Views / Menu لایه می‌گذارد (بدون دست‌زدن به بسته‌ی React). */
(function () {
  const isTeacher = () => { const r = localStorage.getItem('mentora-role'); return !r || r === 'teacher'; };

  /* ───── ۱) چهار تب پایین ───── */
  App.tabs = [
    ['home', 'خانه', 'house'],
    ['classes', 'کلاس‌ها', 'graduation-cap'],
    ['grades', 'نمره و آزمون', 'clipboard-check'],
    ['services', 'خدمات', 'layout-grid'],
    ['assistant', 'دستیار', 'sparkles'],
  ];
  // هر صفحه زیر کدام تب است (تب روشن می‌شود)
  const TAB_OF = {
    home: 'home', calendar: 'home', tasks: 'home', notices: 'home', comm: 'home', myreqs: 'home', files: 'home', docs: 'home', access: 'home', examplan: 'home',
    classes: 'classes', class: 'classes', student: 'classes', bulk: 'classes', compare: 'classes',
    grades: 'grades', records: 'grades', sheet: 'grades', charts: 'grades', progress: 'grades', bank: 'grades', builder: 'grades',
    services: 'services', assistant: 'assistant', coach: 'assistant',
  };
  // عنوان و والد هر صفحه برای مسیر نان
  const PAGE = {
    records: ['مرور اطلاعات', 'grades'], sheet: ['جدول قابل ویرایش', 'grades'], charts: ['نمودارها', 'grades'],
    progress: ['نمودار پیشرفت', 'grades'], bank: ['بانک سؤالات', 'grades'], builder: ['گزارش‌ساز', 'grades'],
    compare: ['مقایسهٔ کلاس‌ها', 'classes'], bulk: ['عملیات گروهی', 'classes'],
    calendar: ['تقویم', 'home'], tasks: ['کارها', 'home'], files: ['مرکز فایل‌ها', 'home'], docs: ['مدارک من', 'home'],
    comm: ['ارتباطات', 'home'], notices: ['پیام‌ها و اعلان‌ها', 'home'], myreqs: ['درخواست‌های من', 'home'],
    access: ['سطح دسترسی', 'home'], examplan: ['برنامه امتحانی', 'home'], coach: ['دستیار تدریس', 'assistant'],
  };
  const ROOT = { home: 'خانه', classes: 'کلاس‌ها', grades: 'نمره و آزمون', services: 'خدمات', assistant: 'دستیار' };

  function buildNav() {
    const n = document.getElementById('nav'); if (!n) return;
    n.innerHTML = `<div class="brand"><b>م</b>منتورا</div>` + App.tabs.map((t) => `<button data-go="${t[0]}" data-root="1"><i data-lucide="${t[2]}"></i>${t[1]}</button>`).join('');
    icons();
  }

  /* ───── ۲) مسیر نان ───── */
  const link = (go, p, label) => `<a data-go="${go}"${p != null ? ` data-p="${p}"` : ''}>${esc(label)}</a>`;
  function crumbs(v, p) {
    if (v === 'class') {
      const c = cls(p); if (!c) return [];
      return [link('classes', null, 'کلاس‌ها'), esc(c.name)];
    }
    if (v === 'student') {
      const c = DB.classes.find((k) => k.students.some((s) => s.id == p)), s = c && c.students.find((x) => x.id == p);
      return [link('classes', null, 'کلاس‌ها'), c ? link('class', c.id, c.name) : null, s ? esc(s.name) : 'پرونده'];
    }
    const pg = PAGE[v]; if (!pg) return [];
    const par = pg[1];
    return [link(par, null, ROOT[par]), esc(pg[0])];
  }
  function drawCrumb(v, p) {
    let bar = document.getElementById('crumb');
    if (!bar) { bar = document.createElement('nav'); bar.id = 'crumb'; bar.className = 'crumb'; bar.setAttribute('aria-label', 'مسیر'); const m = document.getElementById('view'); m.parentNode.insertBefore(bar, m); }
    const parts = crumbs(v, p).filter(Boolean);
    bar.hidden = parts.length < 2;
    bar.innerHTML = parts.map((x, i) => `<span class="${i === parts.length - 1 ? 'cur' : ''}">${x}</span>`).join('<i class="sep">‹</i>');
  }

  /* ───── ۳) هماهنگ‌سازی بعد از هر رفتن به صفحه ───── */
  const prevGo = App.go;
  App.go = function (v, p, opt) {
    const r = prevGo.call(this, v, p, opt);
    document.body.classList.toggle('on-services', v === 'services' || (v === 'pn' && p === 'svc'));
    document.body.classList.toggle('on-wide', v === 'home' || v === 'examplan');
    if (!isTeacher()) return r;
    try {
      const tab = TAB_OF[v] || v;
      document.querySelectorAll('#nav [data-go]').forEach((b) => b.classList.toggle('on', b.dataset.go === tab));
      drawCrumb(v, p);
      if (v === 'grades') tidyGrades();
      if (v === 'class') tidyClass();
    } catch (e) { console.error(e); }
    return r;
  };
  // تغییر تب داخل صفحه کلاس → آخرین بخش مسیر به‌روز شود، و تب فعال در دید بماند
  document.addEventListener('click', (e) => {
    const t = e.target.closest('.seg [data-t]');
    if (t) setTimeout(() => { tidyClass(); t.scrollIntoView({ inline: 'center', block: 'nearest' }); }, 0);
  });

  /* ───── ۴) صفحه کلاس: همهٔ کارهای کلاس یک‌جا ───── */
  if (!Class.list.some((x) => x[0] === 'groups')) {
    const i = Class.list.findIndex((x) => x[0] === 'attendance') + 1;
    Class.list.splice(i, 0, ['groups', 'گروه‌ها', 'layers'], ['journal', 'دفتر کلاسی', 'book-open']);
  }

  // نوار تب کلاس: ۵ تب اصلی + «بیشتر» (گروه‌ها، دفتر کلاسی، دستگاه حضور، ربات تلگرام)
  const MAIN = ['overview', 'students', 'homework', 'exams', 'attendance'];
  function tidyClass() {
    const seg = document.querySelector('#view .seg'); if (!seg) return;
    seg.classList.add('cls-seg');
    seg.querySelectorAll('[data-t]').forEach((b) => { b.hidden = !(MAIN.includes(b.dataset.t) || b.classList.contains('on')); });
    let more = seg.querySelector('.seg-more');
    if (!more) {
      more = document.createElement('button'); more.className = 'seg-more'; more.type = 'button'; more.innerHTML = '<i data-lucide="ellipsis"></i>بیشتر';
      more.onclick = (e) => {
        e.stopPropagation();
        const ex = Class.list.filter((x) => !MAIN.includes(x[0]));
        sheet('بخش‌های دیگر کلاس', ex.map((x) => `<button class="mi" data-x="${x[0]}"><i data-lucide="${x[2]}"></i>${x[1]}</button>`).join(''));
        document.getElementById('sheetBody').onclick = (ev) => {
          const m = ev.target.closest('[data-x]'); if (!m) return; closeSheet();
          const real = seg.querySelector(`[data-t=${m.dataset.x}]`); real && real.click();
        };
        icons();
      };
      seg.append(more); icons();
    }
  }

  /* ───── ۵) دفتر نمرات: ۲ دکمهٔ اصلی + «بیشتر» ───── */
  const MORE = [
    ['ثبت نمره', [['g-voice', 'ثبت صوتی', 'mic'], ['g-photo', 'نمره از عکس برگه', 'camera'], ['g-imp', 'دریافت فایل نمرات', 'upload'], ['g-edit', 'ویرایش و حذف نمره', 'pencil-line']]],
    ['آزمون', [['g-sheet', 'برگهٔ امتحانی (چاپ)', 'printer'], ['g-online', 'آزمون آنلاین', 'globe']]],
    ['گزارش و خروجی', [['g-rep', 'گزارش تحصیلی', 'file-text'], ['g-exp', 'خروجی Excel', 'download'], ['g-card', 'کارنامه (PDF)', 'file-badge'], ['g-ai', 'تحلیل نمرات', 'sparkles']]],
    ['تحلیل و تنظیم', [['g-prog', 'نمودار پیشرفت', 'chart-line'], ['g-w', 'ضرایب و نمرهٔ نهایی', 'percent']]],
    ['صفحه‌های دیگر', [['@records', 'مرور و فیلتر اطلاعات', 'table-2'], ['@sheet', 'ویرایش در جدول', 'table-properties']]],
  ];
  function tidyGrades() {
    const tools = document.querySelector('#view .tools:not(.two)');
    if (!tools || tools.dataset.tidy) return;
    tools.dataset.tidy = '1';
    const keep = ['g-add'];
    const hold = document.createElement('div'); hold.hidden = true; hold.className = 'tools-hold';
    [...tools.children].forEach((b) => { if (b.tagName === 'BUTTON' && !keep.includes(b.id)) hold.append(b); });
    tools.append(hold);
    const exam = document.createElement('button');
    exam.className = 'btn o'; exam.innerHTML = '<i data-lucide="clipboard-plus"></i>آزمون جدید';
    exam.onclick = () => { const b = document.getElementById('g-newx'); b ? b.click() : toast('آزمون جدید را از پایین همین صفحه بسازید'); };
    const more = document.createElement('button');
    more.className = 'btn o'; more.innerHTML = '<i data-lucide="ellipsis"></i>بیشتر';
    more.onclick = () => {
      const body = MORE.map(([h, xs]) => `<div class="nv-grp">${h}</div>` + xs.map(([id, t, ic]) => `<button class="mi" data-ref="${id}"><i data-lucide="${ic}"></i>${t}</button>`).join('')).join('');
      sheet('ابزارهای دفتر نمرات', body);
      const sb = document.getElementById('sheetBody');
      sb.onclick = (e) => {
        const m = e.target.closest('[data-ref]'); if (!m) return;
        const id = m.dataset.ref; closeSheet();
        if (id[0] === '@') return App.go(id.slice(1));
        const real = hold.querySelector('#' + id) || document.getElementById(id); real && real.click();
      };
      icons();
    };
    tools.append(exam, more);
    icons();
  }

  /* ───── ۶) منوی همبرگری: کوتاه و بدون تکرار تب‌ها ───── */
  Menu.open = function () {
    this.mount();
    const t = DB.teacher, nn = DB.notices.filter((n) => !n.read).length, pr = Perm.mine().filter((r) => r.st === 'pending').length;
    const it = (a, i, x, n, o) => (window.MentoraAccess && !MentoraAccess.can(a)) ? '' : `<button class="mi ${o || ''}" data-m="${a}"><i data-lucide="${i}"></i>${x}${n ? `<span class="badge r" style="margin-inline-start:auto">${fa(n)}</span>` : ''}</button>`;
    document.getElementById('drw').innerHTML = `<div class="drw-u click" data-m="profile"><span class="avatar">${t.photo ? `<img src="${t.photo}" alt="">` : esc(t.name[0] || '؟')}</span><div><b>${esc(t.name)}</b><small>دبیر · ${esc(t.school || '')}</small></div></div>
    <div class="grp">هر روز</div>${it('calendar', 'calendar-days', 'تقویم') + it('tasks', 'list-checks', 'کارها') + it('comm', 'messages-square', 'ارتباطات') + it('msgs', 'bell', 'پیام‌ها و اعلان‌ها', nn)}
    <div class="grp">منابع من</div>${it('bank', 'library', 'بانک سؤالات') + it('files', 'folder-up', 'مرکز فایل‌ها') + it('docs', 'folder-open', 'مدارک من')}
    <div class="grp">مدیر مدرسه</div>${it('myreqs', 'inbox', 'درخواست‌های من از مدیر', pr)}
    <div class="grp">حساب کاربری</div>${it('profile', 'user-round', 'پروفایل') + it('access', 'shield-check', 'سطح دسترسی من') + it('dash', 'layout-dashboard', 'شخصی‌سازی صفحهٔ خانه')}
    <hr>${it('theme', Theme.isDark() ? 'sun' : 'moon', 'تغییر پوسته') + it('out', 'log-out', 'خروج از حساب کاربری', 0, 'out')}`;
    icons();
    requestAnimationFrame(() => { document.getElementById('drw').classList.add('open'); document.getElementById('drwbg').classList.add('open'); });
  };

  /* ───── ۷) «خدمات» ← همهٔ امکانات پنل دبیر به‌صورت کاشی‌های آیکونی (جست‌وجو + دسته‌ها) ───── */
  // امکاناتی که فقط در منو یا صفحه‌های داخلی بودند، اینجا هم یک آیکون دارند
  const addOnce = (cat, icon, title, run) => { if (!Services.items.some((x) => x.cat === cat && x.title === title)) Services.add(cat, icon, title, run); };
  addOnce('tools', 'folder-open', 'مدارک من', () => App.go('docs'));
  addOnce('comm', 'messages-square', 'ارتباطات', () => App.go('comm'));
  Services.items.forEach((x) => { if (x.title === 'شخصی‌سازی داشبورد') x.title = 'شخصی‌سازی صفحه خانه'; });
  // ترتیب دسته‌ها: کارهای کلاس‌محور اول، «ابزارهای پیشرفته» قبل از تنظیمات
  (() => {
    const cats = Services.cats, t = cats.findIndex((c) => c[0] === 'tools');
    if (t > -1) { const [tool] = cats.splice(t, 1); const st = cats.findIndex((c) => c[0] === 'settings'); cats.splice(st > -1 ? st : cats.length, 0, tool); }
  })();
  function svItems() {
    const seen = new Set();
    return Services.items.map((x, i) => ({ x, i })).filter(({ x }) => {
      const k = x.cat + '|' + x.title;
      if (seen.has(k)) return false;
      if (x.need && window.MentoraAccess && !MentoraAccess.can(x.need)) return false;
      seen.add(k); return true;
    });
  }
  Views.services = function (el) {
    const S = Services; let cat = 'all';
    el.innerHTML = `<div class="sv-head"><h1>خدمات</h1></div>
      <label class="sv-search"><i data-lucide="search"></i><input id="svq" placeholder="دنبال چه کاری هستید؟ مثلاً: غیبت، نمره، آزمون" autocomplete="off"></label>
      <div class="chips sv-chips"><button class="chip on" data-cat="all">همه</button>${S.cats.map((c) => `<button class="chip" data-cat="${c[0]}">${c[1]}</button>`).join('')}</div>
      <div id="svgrid"></div>`;
    const box = el.querySelector('#svgrid'), inp = el.querySelector('#svq');
    const tile = ({ x, i }) => `<button class="sv ${x.soon ? 'soon' : ''}" data-i="${i}"><span class="sv-ic"><i data-lucide="${x.icon}"></i>${x.soon ? '<em class="sv-b">به‌زودی</em>' : ''}</span><span>${esc(x.title)}</span></button>`;
    const draw = () => {
      const q = inp.value.trim(), all = svItems().filter(({ x }) => !q || x.title.includes(q));
      const html = S.cats.filter((c) => cat === 'all' || c[0] === cat).map((c) => {
        const xs = all.filter(({ x }) => x.cat === c[0]);
        return xs.length ? `<section class="sv-blk"><h2 class="sv-sec">${c[1]}</h2><div class="sv-grid">${xs.map(tile).join('')}</div></section>` : '';
      }).join('');
      box.innerHTML = html || '<div class="sv-empty">چیزی با این نام پیدا نشد</div>';
      icons();
    };
    inp.oninput = draw;
    el.onclick = (e) => {
      const c = e.target.closest('[data-cat]');
      if (c) { cat = c.dataset.cat; el.querySelectorAll('.sv-chips .chip').forEach((b) => b.classList.toggle('on', b === c)); c.scrollIntoView({ inline: 'center', block: 'nearest' }); return draw(); }
      const b = e.target.closest('[data-i]'); if (!b) return;
      const i = S.items[b.dataset.i];
      if (i.soon) sheet(i.title, `<p>این قابلیت هنوز ساخته نشده است.</p><div class="sv-note">محل نهایی: ${i.soon}</div>`); else i.run();
    };
    draw();
  };

  /* ───── شروع ───── */
  if (isTeacher() && !document.getElementById('app').hidden) {
    buildNav();
    try { App.go(App.cur || 'home', App.param, 'back'); } catch (e) { console.error(e); }
  }
})();
