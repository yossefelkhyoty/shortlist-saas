/* Shortlist — workspace demo interactions */
(function () {
  'use strict';

  const D = window.SHORTLIST_DATA;
  if (!D) return;

  // Hydrate from recent scan if available
  try {
    const savedScan = JSON.parse(localStorage.getItem('shortlist_current_scan') || 'null');
    if (savedScan && savedScan.businessName) {
      D.business.name = savedScan.businessName;
      D.business.shortName = savedScan.businessName.split(' ')[0];
      D.business.city = savedScan.city || D.business.city;
      D.business.country = savedScan.country || D.business.country;
      D.business.category = savedScan.category || D.business.category;
      if (savedScan.score) D.business.score = savedScan.score;
      if (savedScan.promptsWon !== undefined) D.business.promptsWon = savedScan.promptsWon;
      if (savedScan.prompts) D.prompts = savedScan.prompts;
      if (savedScan.competitors) D.competitors = savedScan.competitors;
      if (savedScan.gaps) D.gaps = savedScan.gaps;
      if (savedScan.engines) D.engines = savedScan.engines;
    }
  } catch (e) {}

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
  const icon = (name) => (window.icon ? window.icon(name) : '');
  const hydrate = (root) => { if (window.hydrateIcons) window.hydrateIcons(root); };

  const TASK_KEY = 'shortlist_tasks_v1';
  const BRAND_KEY = 'shortlist_brand_v1';
  const PAGE_TITLES_EN = {
    overview: 'Overview',
    prompts: 'Shortlist scan',
    competitors: 'Competitors',
    trust: 'Trust graph',
    fixes: 'Fix plan',
    reports: 'Reports',
    settings: 'Settings'
  };
  const PAGE_TITLES_AR = {
    overview: 'نظرة عامة',
    prompts: 'فحص الأسئلة',
    competitors: 'المنافسين',
    trust: 'شجرة الثقة',
    fixes: 'خطة الإصلاح',
    reports: 'التقارير',
    settings: 'الإعدادات'
  };
  let currentLang = localStorage.getItem('shortlist_lang') || 'en';
  let PAGE_TITLES = currentLang === 'ar' ? PAGE_TITLES_AR : PAGE_TITLES_EN;

  /* ------------------------------------------------------------
     Full Arabic UI layer.
     The dictionary lives in i18n-ar.js; we translate rendered text
     nodes and form labels, then keep newly rendered content in sync.
     ------------------------------------------------------------ */
  const UI_AR = window.SHORTLIST_AR_UI;
  const translatedNodes = [];
  const translatedAttrs = [];

  function translateString(value) {
    if (!UI_AR || currentLang !== 'ar') return null;
    const raw = String(value == null ? '' : value);
    if (!/[A-Za-z]{2}/.test(raw)) return null;
    const exact = UI_AR.exact[raw.trim()];
    if (exact) return exact === raw ? null : raw.replace(raw.trim(), exact);
    let out = raw;
    for (const pair of UI_AR.partial) {
      if (out.indexOf(pair[0]) !== -1) out = out.split(pair[0]).join(pair[1]);
    }
    return out === raw ? null : out;
  }

  function translateDOM(root) {
    if (!UI_AR || currentLang !== 'ar') return;
    const target = root || document;
    const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !/[A-Za-z]{2}/.test(node.nodeValue)) return NodeFilter.FILTER_REJECT;
        const parent = node.parentElement;
        if (!parent || parent.closest('script, style, textarea, code')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const found = [];
    let node;
    while ((node = walker.nextNode())) found.push(node);
    found.forEach((item) => {
      const next = translateString(item.nodeValue);
      if (next === null || next === item.nodeValue) return;
      if (!translatedNodes.some((entry) => entry.node === item)) {
        translatedNodes.push({ node: item, original: item.nodeValue });
      }
      item.nodeValue = next;
    });
    const fields = target.querySelectorAll ? target.querySelectorAll('[placeholder], [title], [aria-label]') : [];
    Array.from(fields).forEach((el) => {
      ['placeholder', 'title', 'aria-label'].forEach((attr) => {
        const value = el.getAttribute(attr);
        if (!value) return;
        const next = translateString(value);
        if (next === null || next === value) return;
        if (!translatedAttrs.some((entry) => entry.el === el && entry.attr === attr)) {
          translatedAttrs.push({ el: el, attr: attr, original: value });
        }
        el.setAttribute(attr, next);
      });
    });
  }

  function restoreEnglish() {
    translatedNodes.forEach((entry) => {
      if (entry.node.isConnected) entry.node.nodeValue = entry.original;
    });
    translatedNodes.length = 0;
    translatedAttrs.forEach((entry) => {
      if (entry.el.isConnected) entry.el.setAttribute(entry.attr, entry.original);
    });
    translatedAttrs.length = 0;
  }

  function watchTranslations() {
    if (!UI_AR || typeof MutationObserver === 'undefined') return;
    let queued = false;
    const observer = new MutationObserver(() => {
      if (currentLang !== 'ar' || queued) return;
      queued = true;
      Promise.resolve().then(() => {
        queued = false;
        translateDOM(document);
      });
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function applyAppLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('shortlist_lang', lang);
    PAGE_TITLES = lang === 'ar' ? PAGE_TITLES_AR : PAGE_TITLES_EN;

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    const langBtnText = $('#appLangText');
    if (langBtnText) langBtnText.textContent = lang === 'ar' ? 'English' : 'العربية';

    const navItems = {
      overview: { en: 'Overview', ar: 'نظرة عامة', icon: 'chart' },
      prompts: { en: 'Shortlist scan', ar: 'فحص الأسئلة', icon: 'search' },
      competitors: { en: 'Competitors', ar: 'المنافسين', icon: 'users' },
      trust: { en: 'Trust graph', ar: 'شجرة الثقة', icon: 'shield' },
      fixes: { en: 'Fix plan', ar: 'خطة الإصلاح', icon: 'wand' },
      reports: { en: 'Reports', ar: 'التقارير', icon: 'file-text' },
      settings: { en: 'Settings', ar: 'الإعدادات', icon: 'settings' }
    };

    $$('.side-nav a[data-page]').forEach(a => {
      const page = a.getAttribute('data-page');
      const item = navItems[page];
      if (item) {
        const countSpan = a.querySelector('.count');
        const countHtml = countSpan ? countSpan.outerHTML : '';
        a.innerHTML = icon(item.icon) + ' ' + (lang === 'ar' ? item.ar : item.en) + (countHtml ? ' ' + countHtml : '');
      }
    });

    const labels = $$('.side-label');
    if (labels[0]) labels[0].textContent = lang === 'ar' ? 'مساحة العمل' : 'Workspace';
    if (labels[1]) labels[1].textContent = lang === 'ar' ? 'التحليلات' : 'Insights';

    const topRun = $('#topRunScan');
    if (topRun) topRun.innerHTML = icon('refresh') + ' ' + (lang === 'ar' ? 'فحص جديد' : 'Run scan');

    const activePage = $('.side-nav a.active');
    const curKey = activePage ? activePage.getAttribute('data-page') : 'overview';
    const bTitle = $('#breadcrumbPage');
    if (bTitle) bTitle.textContent = PAGE_TITLES[curKey] || curKey;

    const isAr = lang === 'ar';
    const bName = D.business ? D.business.name : 'Glow Med Spa';

    // Page titles & Greetings
    const h1 = $('#page-overview .page-head h1');
    if (h1) h1.textContent = isAr ? 'صباح الخير، ليلى.' : 'Good morning, Layla.';
    const subP = $('#page-overview .page-head p');
    if (subP) subP.textContent = isAr ? ('إليك ما قاله الذكاء الاصطناعي عن ' + bName + ' هذا الأسبوع. آخر فحص: منذ ساعتين.') : ("Here's what AI said about " + bName + ' this week. Last scan: 2 hours ago.');

    const expBtn = $('#exportOverview');
    if (expBtn) expBtn.innerHTML = icon('download') + ' ' + (isAr ? 'تصدير' : 'Export');
    const runBtn = $('#runScanOverview');
    if (runBtn) runBtn.innerHTML = icon('refresh') + ' ' + (isAr ? 'فحص جديد' : 'Run scan');

    // KPI Labels
    const kpiLabels = $$('.kpi-card .k-label');
    if (kpiLabels[0]) kpiLabels[0].innerHTML = (isAr ? 'درجة الظهور ' : 'Shortlist score ') + icon('target');
    if (kpiLabels[1]) kpiLabels[1].innerHTML = (isAr ? 'الأسئلة الرابحة ' : 'Prompts won ') + icon('search');
    if (kpiLabels[2]) kpiLabels[2].innerHTML = (isAr ? 'حصة الظهور ' : 'Share of voice ') + icon('users');
    if (kpiLabels[3]) kpiLabels[3].innerHTML = (isAr ? 'إحالات الذكاء الاصطناعي ' : 'AI referrals ') + icon('globe');

    // Search input
    const gSearch = $('#globalSearch');
    if (gSearch) gSearch.placeholder = isAr ? 'ابحث في الأسئلة والمنافسين...' : 'Search prompts, competitors…';

    // Overview panels
    const p1H2 = $('#page-overview .grid-main .panel:first-child h2');
    if (p1H2) p1H2.textContent = isAr ? 'درجة الظهور في الذكاء الاصطناعي' : 'Shortlist score';
    const p1Sub = $('#page-overview .grid-main .panel:first-child .sub');
    if (p1Sub) p1Sub.textContent = isAr ? ('نسبة إجابات الذكاء الاصطناعي التي تذكر ' + (D.business ? D.business.shortName : 'نشاطك') + '، مرجحة حسب الأهمية.') : ('Share of AI answers where ' + (D.business ? D.business.shortName : 'Glow') + ' is named, weighted by prominence.');

    const p2H2 = $('#page-overview .grid-main .panel:last-child h2');
    if (p2H2) p2H2.textContent = isAr ? 'تفصيل أداء المحركات' : 'Engine breakdown';

    const p3H2 = $('#page-overview .grid-third .panel:nth-child(1) h2');
    if (p3H2) p3H2.textContent = isAr ? 'إجابة الأسبوع من الذكاء الاصطناعي' : 'AI answer of the week';

    const p4H2 = $('#page-overview .grid-third .panel:nth-child(2) h2');
    if (p4H2) p4H2.textContent = isAr ? 'المنافسون الذين يرشحهم الذكاء الاصطناعي' : 'Who AI names';

    const p5H2 = $('#page-overview .grid-third .panel:nth-child(3) h2');
    if (p5H2) p5H2.textContent = isAr ? 'إصلاحات ذات أولوية قصوى' : 'Fix these first';

    // Tab Headers
    const prH1 = $('#page-prompts .page-head h1');
    if (prH1) prH1.textContent = isAr ? 'فحص أسئلة الشراء الحقيقية' : 'Shortlist scan';
    const prP = $('#page-prompts .page-head p');
    if (prP) prP.textContent = isAr ? 'أسئلة الشراء الحقيقية في مدينتك عبر ٥ محركات ذكاء اصطناعي.' : 'Real buyer prompts in your city across 5 AI engines.';

    const compH1 = $('#page-competitors .page-head h1');
    if (compH1) compH1.textContent = isAr ? 'تحليل المنافسين وحصة الظهور' : 'Competitor intelligence';
    const compP = $('#page-competitors .page-head p');
    if (compP) compP.textContent = isAr ? 'من يرشحه الذكاء الاصطناعي بدلاً منك، ولماذا يفوزون بالإجابة.' : 'Who AI recommends instead of you, and why they win.';

    const trustH1 = $('#page-trust .page-head h1');
    if (trustH1) trustH1.textContent = isAr ? 'شجرة إشارات الثقة' : 'Trust graph';
    const trustP = $('#page-trust .page-head p');
    if (trustP) trustP.textContent = isAr ? 'إشارات الثقة التي تقرؤها روبوتات ChatGPT وClaude وGemini.' : 'Signals AI uses to verify your business before recommending it.';

    const fixH1 = $('#page-fixes .page-head h1');
    if (fixH1) fixH1.textContent = isAr ? 'خطة الإصلاح الذكية (٩٠ يوماً)' : 'Fix plan';
    const fixP = $('#page-fixes .page-head p');
    if (fixP) fixP.textContent = isAr ? 'خطوات عملية وتوليد أكواد Schema للدخول في القائمة الأولى.' : 'Prioritized fixes to earn AI recommendations in 90 days.';

    const repH1 = $('#page-reports .page-head h1');
    if (repH1) repH1.textContent = isAr ? 'التقارير ولوحة الوكالات' : 'Client reports';
    const repP = $('#page-reports .page-head p');
    if (repP) repP.textContent = isAr ? 'توليد تقارير White-label جاهزة للطباعة والتسليم للعملاء.' : 'Client-ready reports with your agency branding.';

    const setH1 = $('#page-settings .page-head h1');
    if (setH1) setH1.textContent = isAr ? 'إعدادات مساحة العمل' : 'Settings';
    const setP = $('#page-settings .page-head p');
    if (setP) setP.textContent = isAr ? 'إدارة تفاصيل النشاط والربط ومحركات البحث.' : 'Manage your business profile, competitors and alerts.';

    // Buttons across tabs
    const expPrompts = $('#exportPrompts');
    if (expPrompts) expPrompts.innerHTML = icon('download') + (isAr ? ' تصدير CSV' : ' Export CSV');
    const addComp = $('#addCompetitorBtn');
    if (addComp) addComp.innerHTML = icon('plus') + (isAr ? ' إضافة منافس' : ' Add competitor');
    const runComp = $('#runScanCompetitors');
    if (runComp) runComp.innerHTML = icon('refresh') + (isAr ? ' فحص جديد' : ' Run scan');
    const runTrust = $('#runTrustAudit');
    if (runTrust) runTrust.innerHTML = icon('refresh') + (isAr ? ' فحص جديد' : ' Run audit');
    const newTsk = $('#newTaskBtn');
    if (newTsk) newTsk.innerHTML = icon('plus') + (isAr ? ' مهمة جديدة' : ' New task');
    const brfBtn = $('#briefBtn');
    if (brfBtn) brfBtn.innerHTML = icon('wand') + (isAr ? ' توليد مسودة محتوى' : ' Generate content brief');

    // Kanban Columns
    const colTodo = $('.kanban-col:nth-child(1) .kanban-col-head');
    if (colTodo) colTodo.innerHTML = (isAr ? 'قيد الانتظار ' : 'To do ') + '<span id="countTodo">' + (tasks ? tasks.filter(t => t.status === 'todo').length : 0) + '</span>';
    const colProg = $('.kanban-col:nth-child(2) .kanban-col-head');
    if (colProg) colProg.innerHTML = (isAr ? 'جاري التنفيذ ' : 'In progress ') + '<span id="countProgress">' + (tasks ? tasks.filter(t => t.status === 'progress').length : 0) + '</span>';
    const colDone = $('.kanban-col:nth-child(3) .kanban-col-head');
    if (colDone) colDone.innerHTML = (isAr ? 'تم الإنجاز ' : 'Done ') + '<span id="countDone">' + (tasks ? tasks.filter(t => t.status === 'done').length : 0) + '</span>';

    // Trust Card
    const trSmall = $('.trust-score-card small');
    if (trSmall) trSmall.textContent = isAr ? 'درجة الثقة الإجمالية' : 'Trust score';
    const trB = $('.trust-score-card b');
    if (trB) trB.textContent = isAr ? 'مقبول — قابل للتحسين خلال ٩٠ يوماً' : 'Fair — fixable in 90 days';
    const trP = $('.trust-score-card p');
    if (trP) trP.textContent = isAr ? 'التقييمات والـ Schema هما أكبر فجوة. كلاهما مكسب سريع.' : 'Reviews and citations are the biggest gates. Both are low-effort wins.';
    const trBtn = $('.trust-score-card button');
    if (trBtn) trBtn.textContent = isAr ? 'توليد خطة الإصلاح' : 'Generate my fix plan';

    // How AI decides panel
    const trDecideH2 = $('#page-trust .panel-head h2');
    if (trDecideH2) trDecideH2.textContent = isAr ? 'كيف يقرر الذكاء الاصطناعي من يرشح؟' : 'How AI decides who to trust';
    const trMini = $('#page-trust .panel-head .mini');
    if (trMini) trMini.textContent = isAr ? 'ملخص سريع' : 'The short version';

    const trCol1 = $('#page-trust .grid-third > div:nth-child(1)');
    if (trCol1) trCol1.innerHTML = (isAr ? '<b style="font-size:10px;display:block;margin-bottom:4px">١. اتساق البيانات الأساسية</b><p style="font-size:8.5px;color:var(--muted);line-height:1.55">الاسم والعنوان والهاتف وساعات العمل يجب أن تتطابق عبر موقعك وجوجل مابس والدلائل.</p>' : '<b style="font-size:10px;display:block;margin-bottom:4px">1. Consistent facts</b><p style="font-size:8.5px;color:var(--muted);line-height:1.55">Name, address, phone, hours and services must match across your site, Google, directories and social.</p>');

    const trCol2 = $('#page-trust .grid-third > div:nth-child(2)');
    if (trCol2) trCol2.innerHTML = (isAr ? '<b style="font-size:10px;display:block;margin-bottom:4px">٢. تقييمات حديثة ومستمرة</b><p style="font-size:8.5px;color:var(--muted);line-height:1.55">الذكاء الاصطناعي يرشح الشركات ذات تقييم ٤.٢★ فما فوق مع تقييمات تذكر اسم الخدمة المطلوبة نصياً.</p>' : '<b style="font-size:10px;display:block;margin-bottom:4px">2. Recent proof</b><p style="font-size:8.5px;color:var(--muted);line-height:1.55">AI recommends businesses around 4.2★ with recent reviews that mention the specific service being asked about.</p>');

    const trCol3 = $('#page-trust .grid-third > div:nth-child(3)');
    if (trCol3) trCol3.innerHTML = (isAr ? '<b style="font-size:10px;display:block;margin-bottom:4px">٣. محتوى قابل للاقتباس (Schema)</b><p style="font-size:8.5px;color:var(--muted);line-height:1.55">صفحات الخدمات المنفصلة والأسئلة الشائعة والـ Schema تعطي الذكاء الاصطناعي مادة موثقة للاقتباس.</p>' : '<b style="font-size:10px;display:block;margin-bottom:4px">3. Citable content</b><p style="font-size:8.5px;color:var(--muted);line-height:1.55">Clear service pages, FAQs, credentials and schema give AI something accurate to quote and recommend.</p>');

    // Competitors analysis panel
    const compPanelH2 = $('#page-competitors .panel-head h2');
    if (compPanelH2) compPanelH2.textContent = isAr ? 'لماذا يفوز المنافسون — وأين تكمن فرصتك؟' : 'Why they win — and where you can win';
    const compMini = $('#page-competitors .panel-head .mini');
    if (compMini) compMini.textContent = isAr ? 'تحليل الفجوات' : 'Gap analysis';

    // Rerender prompts table and tasks so headers match
    if (typeof renderPrompts === 'function') renderPrompts();
    if (typeof renderKanban === 'function') renderKanban();

    if (lang === 'ar') translateDOM(document);
    else restoreEnglish();

    hydrate();
  }
  const COMPETITOR_NOTES = {
    'The Aesthetic Lab': '9 of 12 prompts. 4.8★, 38 reviews in 90 days, strong acne and bridal content.',
    'Skin & Co.': '6 of 12 prompts. Local press, consistent citations across 24 directories.',
    'Lumière Clinic': '4 of 12 prompts. Deep FAQ content and MedicalProcedure schema.'
  };
  const REFERRALS = [
    { name: 'ChatGPT', value: 11 },
    { name: 'Gemini', value: 6 },
    { name: 'Google AI', value: 4 },
    { name: 'Perplexity', value: 3 }
  ];

  let promptFilter = 'all';
  let promptQuery = '';
  let toastTimer = null;
  let lastFocused = null;
  let chartRange = '8w';

  /* ------------------------------------------------------------
     Local state
     ------------------------------------------------------------ */
  function loadTasks() {
    try {
      const saved = JSON.parse(localStorage.getItem(TASK_KEY) || 'null');
      if (Array.isArray(saved) && saved.length) return saved;
    } catch (err) { /* storage can be unavailable on file:// */ }
    return D.tasks.map((task) => Object.assign({}, task));
  }

  function saveTasks() {
    try { localStorage.setItem(TASK_KEY, JSON.stringify(tasks)); } catch (err) { /* ignore */ }
  }

  function loadBrand() {
    try {
      const saved = JSON.parse(localStorage.getItem(BRAND_KEY) || 'null');
      if (saved && typeof saved === 'object') return saved;
    } catch (err) { /* ignore */ }
    return { name: '', color: '#ff5a36', period: 'November 2026' };
  }

  function saveBrand() {
    try { localStorage.setItem(BRAND_KEY, JSON.stringify(brand)); } catch (err) { /* ignore */ }
  }

  let tasks = loadTasks();
  const brand = loadBrand();

  /* ------------------------------------------------------------
     Shared UI helpers
     ------------------------------------------------------------ */
  function showToast(message) {
    const toast = $('#toast');
    const text = $('#toastText');
    if (!toast || !text) return;
    text.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
  }

  function openModal(title, sub, body) {
    const overlay = $('#modalOverlay');
    if (!overlay) return;
    lastFocused = document.activeElement;
    $('#modalTitle').textContent = title;
    $('#modalSub').textContent = sub || '';
    $('#modalBody').innerHTML = body || '';
    hydrate($('#modalBody'));
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => {
      const focusable = $('#modalBody').querySelector('input, textarea, select, button');
      if (focusable) focusable.focus();
    }, 80);
  }

  function closeModal() {
    const overlay = $('#modalOverlay');
    if (!overlay) return;
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    area.remove();
    return ok;
  }

  function download(filename, content, type) {
    const blob = new Blob([content], { type: type || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function csvCell(value) {
    return '"' + String(value == null ? '' : value).replace(/"/g, '""') + '"';
  }

  function promptCsv() {
    const rows = [
      ['Buyer question', 'Mentioned', 'Position', 'Engines', 'Named instead', 'Trend', 'Delta']
    ];
    D.prompts.forEach((p) => {
      rows.push([
        p.q,
        p.mentioned ? 'Yes' : 'No',
        p.pos == null ? '' : p.pos,
        p.engines.join('; '),
        p.competitors.join('; '),
        p.trend,
        p.delta
      ]);
    });
    return rows.map((row) => row.map(csvCell).join(',')).join('\r\n');
  }

  function syncPromptCounts() {
    const total = D.prompts.length;
    const navCount = $('.side-nav a[data-page="prompts"] .count');
    if (navCount) navCount.textContent = String(total);
    const scanSub = $('#page-prompts .page-head p');
    if (scanSub) scanSub.textContent = total + ' buyer questions tracked across 5 engines. Localized to Dubai, UAE.';
    const kpiSmall = $$('.kpi-card')[1] && $$('.kpi-card')[1].querySelector('.k-value small');
    if (kpiSmall) kpiSmall.textContent = '/ ' + total;
  }

  /* ------------------------------------------------------------
     Routing
     ------------------------------------------------------------ */
  function showPage(page, updateHash) {
    if (!$('#page-' + page)) page = 'overview';
    $$('.app-page').forEach((section) => section.classList.toggle('active', section.id === 'page-' + page));
    $$('.side-nav a[data-page]').forEach((link) => {
      const active = link.dataset.page === page;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    const crumb = $('#breadcrumbPage');
    if (crumb) crumb.textContent = PAGE_TITLES[page] || 'Overview';
    document.title = 'Shortlist — ' + (PAGE_TITLES[page] || 'Workspace');
    if (updateHash) {
      try { history.replaceState(null, '', '#' + page); } catch (err) { /* ignore */ }
    }
    closeSidebar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openSidebar() {
    const sidebar = $('#sidebar');
    if (!sidebar) return;
    sidebar.classList.add('open');
    let backdrop = $('.sidebar-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'sidebar-backdrop';
      backdrop.addEventListener('click', closeSidebar);
      document.body.appendChild(backdrop);
    }
    requestAnimationFrame(() => backdrop.classList.add('show'));
  }

  function closeSidebar() {
    const sidebar = $('#sidebar');
    const backdrop = $('.sidebar-backdrop');
    if (sidebar) sidebar.classList.remove('open');
    if (backdrop) {
      backdrop.classList.remove('show');
      setTimeout(() => { if (!backdrop.classList.contains('show')) backdrop.remove(); }, 250);
    }
  }

  /* ------------------------------------------------------------
     Overview
     ------------------------------------------------------------ */
  function renderEngines() {
    const list = $('#engineList');
    if (!list) return;
    list.innerHTML = D.engines.map((engine) => (
      '<div class="engine-row">' +
        '<span class="e-logo" style="background:' + engine.color + '">' + esc(engine.name.charAt(0)) + '</span>' +
        '<div class="e-body">' +
          '<b>' + esc(engine.name) + '<span>' + engine.wins + '/12 wins</span></b>' +
          '<div class="e-track"><i style="width:' + engine.score + '%;background:' + engine.color + '"></i></div>' +
        '</div>' +
        '<span class="e-score">' + engine.score + '</span>' +
      '</div>'
    )).join('');
  }

  function renderLeaders() {
    const list = $('#overviewLeaders');
    if (!list) return;
    const leaders = D.competitors
      .map((c) => ({ name: c.name, score: c.score, you: false }))
      .concat([{ name: D.business.name + ' (you)', score: D.business.score, you: true }])
      .sort((a, b) => b.score - a.score);
    list.innerHTML = leaders.map((leader, i) => (
      '<div class="leader-row' + (leader.you ? ' you' : '') + '">' +
        '<span class="rank">' + (i + 1) + '</span>' +
        '<div class="body"><b>' + esc(leader.name) + '<span>' + (leader.you ? 'You' : 'AI share') + '</span></b>' +
          '<div class="track"><i style="width:' + leader.score + '%"></i></div></div>' +
        '<span class="score">' + leader.score + '</span>' +
      '</div>'
    )).join('');
  }

  function renderFixes() {
    const list = $('#overviewFixes');
    if (!list) return;
    list.innerHTML = D.gaps.slice(0, 3).map((gap, i) => (
      '<div class="fix-item">' +
        '<span class="fi-icon">' + icon(gap.icon) + '</span>' +
        '<div class="fi-body"><b>' + esc(gap.title) + '</b><span>' + esc(gap.impact) + ' impact · ' + esc(gap.effort) + ' effort</span></div>' +
        '<button class="start" type="button" data-gap-index="' + i + '" aria-label="Add ' + esc(gap.title) + ' to fix plan">' + icon('plus') + '</button>' +
      '</div>'
    )).join('');
    hydrate(list);
  }

  function renderTrustMini() {
    const list = $('#trustMini');
    if (!list) return;
    list.innerHTML = D.trust.categories.map((cat) => (
      '<div class="trust-mini-row">' +
        '<span class="tm-name">' + esc(cat.name) + '</span>' +
        '<span class="tm-track"><i class="' + (cat.score < 60 ? 'warn' : '') + '" style="width:' + cat.score + '%"></i></span>' +
        '<span class="tm-score">' + cat.score + '</span>' +
      '</div>'
    )).join('');
  }

  function renderReferrals() {
    const list = $('#referralBars');
    if (!list) return;
    const max = Math.max.apply(null, REFERRALS.map((r) => r.value));
    list.innerHTML = REFERRALS.map((item) => (
      '<div class="ref-row">' +
        '<span class="ref-name">' + esc(item.name) + '</span>' +
        '<span class="ref-track"><i style="width:' + Math.round((item.value / max) * 100) + '%"></i></span>' +
        '<span class="ref-val">' + item.value + '</span>' +
      '</div>'
    )).join('');
  }

  /* ------------------------------------------------------------
     Chart
     ------------------------------------------------------------ */
  function renderChart() {
    const svg = $('#scoreChart');
    if (!svg) return;
    const isEight = chartRange === '8w';
    const values = isEight ? D.trend : [12, 16, 21, 26, 31, 38];
    const median = isEight ? [30, 31, 32, 33, 34, 35, 36, 36] : [29, 30, 31, 33, 34, 36];
    const labels = isEight ? D.trendLabels : ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
    const W = 600;
    const H = 220;
    const pad = { top: 16, right: 14, bottom: 22, left: 14 };
    const innerW = W - pad.left - pad.right;
    const innerH = H - pad.top - pad.bottom;
    const xFor = (i) => pad.left + (values.length === 1 ? 0 : (i / (values.length - 1)) * innerW);
    const yFor = (v) => pad.top + innerH - (v / 100) * innerH;

    const points = values.map((v, i) => ({ x: xFor(i), y: yFor(v), value: v, label: labels[i] }));
    const medianPoints = median.map((v, i) => ({ x: xFor(i), y: yFor(v) }));
    const linePath = points.map((p, i) => (i === 0 ? 'M' : 'L') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' ');
    const areaPath = linePath + ' L' + points[points.length - 1].x.toFixed(1) + ' ' + (H - pad.bottom) +
      ' L' + points[0].x.toFixed(1) + ' ' + (H - pad.bottom) + ' Z';
    const medianPath = medianPoints.map((p, i) => (i === 0 ? 'M' : 'L') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' ');
    const grid = [0, 25, 50, 75, 100].map((v) => (
      '<line x1="' + pad.left + '" x2="' + (W - pad.right) + '" y1="' + yFor(v).toFixed(1) + '" y2="' + yFor(v).toFixed(1) + '" stroke="#f0ece2" stroke-width="1"' + (v === 0 ? ' stroke-opacity=".9"' : '') + '/>'
    )).join('');

    svg.innerHTML =
      '<defs><linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#ff5a36" stop-opacity=".18"/>' +
        '<stop offset="100%" stop-color="#ff5a36" stop-opacity="0"/>' +
      '</linearGradient></defs>' +
      grid +
      '<path d="' + areaPath + '" fill="url(#scoreFill)"/>' +
      '<path d="' + medianPath + '" fill="none" stroke="#d8d1c3" stroke-width="1.6" stroke-dasharray="5 5" stroke-linecap="round"/>' +
      '<path d="' + linePath + '" fill="none" stroke="#ff5a36" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      points.map((p, i) => (
        '<g class="chart-point" data-point="' + i + '" style="cursor:pointer">' +
          '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="9" fill="transparent"/>' +
          '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="3.4" fill="#fff" stroke="#ff5a36" stroke-width="2"/>' +
        '</g>'
      )).join('');

    const labelRow = $('.chart-labels');
    if (labelRow) labelRow.innerHTML = labels.map((label) => '<span>' + esc(label) + '</span>').join('');

    const tooltip = $('#chartTooltip');
    $$('.chart-point', svg).forEach((point) => {
      point.addEventListener('mouseenter', () => {
        const i = Number(point.dataset.point);
        const p = points[i];
        const rect = svg.getBoundingClientRect();
        tooltip.innerHTML = esc(p.label) + ' · <b>' + p.value + '</b> / 100';
        tooltip.style.left = ((p.x / W) * rect.width) + 'px';
        tooltip.style.top = ((p.y / H) * rect.height) + 'px';
        tooltip.classList.add('show');
      });
      point.addEventListener('mouseleave', () => tooltip.classList.remove('show'));
    });
  }

  /* ------------------------------------------------------------
     Prompts
     ------------------------------------------------------------ */
  function engineDot(name) {
    const engine = D.engines.find((e) => e.name === name);
    const color = engine ? engine.color : '#92979f';
    return '<span class="edot" style="background:' + color + '" title="' + esc(name) + '">' + esc(name.charAt(0)) + '</span>';
  }

  function filteredPrompts() {
    return D.prompts.filter((p) => {
      if (promptFilter === 'loss' && p.mentioned) return false;
      if (promptFilter === 'win' && !p.mentioned) return false;
      if (promptQuery && p.q.toLowerCase().indexOf(promptQuery.toLowerCase()) === -1) return false;
      return true;
    });
  }

  function renderPrompts() {
    const tbody = $('#promptTable');
    if (!tbody) return;
    const isAr = currentLang === 'ar';
    const rows = filteredPrompts();
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="empty-state">' + (isAr ? 'لا توجد أسئلة تطابق هذا البحث. جرب كلمة أخرى.' : 'No prompts match this filter. Try a broader search.') + '</td></tr>';
    } else {
      tbody.innerHTML = rows.map((prompt) => {
        const index = D.prompts.indexOf(prompt);
        const trendClass = prompt.trend === 'up' ? 'up' : prompt.trend === 'down' ? 'down' : 'flat';
        const arrow = prompt.trend === 'up' ? '↑' : prompt.trend === 'down' ? '↓' : '→';
        const winText = isAr ? 'مرشح' : 'Mentioned';
        const lossText = isAr ? 'غير مذكور' : 'Not mentioned';
        const viewText = isAr ? 'عرض' : 'View';
        return '<tr>' +
          '<td class="q">' + esc(prompt.q) + '</td>' +
          '<td><div class="engines">' + prompt.engines.map(engineDot).join('') + '</div></td>' +
          '<td>' + (prompt.mentioned
            ? '<span class="status win">' + icon('check') + ' ' + winText + '</span>'
            : '<span class="status loss">' + icon('alert') + ' ' + lossText + '</span>') + '</td>' +
          '<td class="hide-mobile">' + (prompt.pos == null ? '<span class="muted">—</span>' : '<b>#' + prompt.pos + '</b>') + '</td>' +
          '<td class="hide-mobile muted">' + esc(prompt.competitors.join(', ') || '—') + '</td>' +
          '<td><span class="trend ' + trendClass + '">' + arrow + ' ' + esc(prompt.delta) + '</span></td>' +
          '<td><button class="row-action" type="button" data-prompt-index="' + index + '">' + viewText + '</button></td>' +
        '</tr>';
      }).join('');
    }
    const count = $('#promptCount');
    if (count) count.textContent = isAr ? ('عرض ' + rows.length + ' من أصل ' + D.prompts.length + ' أسئلة') : ('Showing ' + rows.length + ' of ' + D.prompts.length + ' prompts');
    hydrate(tbody);
    syncPromptCounts();
  }

  /* ------------------------------------------------------------
     Competitors
     ------------------------------------------------------------ */
  function renderCompetitors() {
    const grid = $('#compGrid');
    if (!grid) return;
    grid.innerHTML = D.competitors.map((competitor) => {
      const promptCount = D.prompts.filter((p) => p.competitors.indexOf(competitor.name) !== -1).length;
      const note = COMPETITOR_NOTES[competitor.name] || (promptCount + ' of 12 prompts. Strong third-party proof and consistent local signals.');
      const tags = [promptCount + ' prompts', '4.8★ avg', 'Complete profile'];
      return '<div class="comp-card">' +
        '<div class="cc-top">' +
          '<span class="cc-logo" style="background:' + competitor.color + '">' + esc(competitor.name.charAt(0)) + '</span>' +
          '<div><b>' + esc(competitor.name) + '</b><span>' + promptCount + ' of 12 AI answers</span></div>' +
          '<span class="cc-score">' + competitor.score + '</span>' +
        '</div>' +
        '<div class="cc-bar"><i style="width:' + competitor.score + '%;background:' + competitor.color + '"></i></div>' +
        '<div class="cc-note">' + esc(note) + '</div>' +
        '<div class="cc-tags">' + tags.map((tag) => '<span class="cc-tag">' + esc(tag) + '</span>').join('') + '</div>' +
      '</div>';
    }).join('');
  }

  /* ------------------------------------------------------------
     Trust graph
     ------------------------------------------------------------ */
  function renderTrust() {
    const list = $('#trustCategories');
    if (!list) return;
    list.innerHTML = D.trust.categories.map((cat) => (
      '<div class="trust-cat">' +
        '<div class="tc-head">' +
          '<span class="tc-icon">' + icon(cat.icon) + '</span>' +
          '<b>' + esc(cat.name) + '</b>' +
          '<span>' + cat.score + ' / 100</span>' +
        '</div>' +
        '<div class="tc-bar"><i class="' + (cat.score < 60 ? 'warn' : '') + '" style="width:' + cat.score + '%"></i></div>' +
        '<p>' + esc(cat.note) + '</p>' +
        '<div class="trust-checks">' + cat.checks.map((check) => (
          '<div class="trust-check">' +
            '<span class="tc-dot ' + (check.ok ? 'ok' : 'bad') + '">' + icon(check.ok ? 'check' : 'x') + '</span>' +
            '<span>' + esc(check.text) + '</span>' +
          '</div>'
        )).join('') + '</div>' +
      '</div>'
    )).join('');
    hydrate(list);
  }

  /* ------------------------------------------------------------
     Fix plan / kanban
     ------------------------------------------------------------ */
  function taskPriorityClass(priority) {
    if (priority === 'High') return '';
    if (priority === 'Medium') return 'med';
    return 'low';
  }

  function taskButtonLabel(status) {
    if (status === 'todo') return 'Start';
    if (status === 'inprogress') return 'Complete';
    return 'Reopen';
  }

  function nextStatus(status) {
    if (status === 'todo') return 'inprogress';
    if (status === 'inprogress') return 'done';
    return 'todo';
  }

  function renderKanban() {
    const columns = { todo: $('#listTodo'), inprogress: $('#listProgress'), done: $('#listDone') };
    Object.keys(columns).forEach((status) => {
      if (!columns[status]) return;
      const items = tasks.filter((task) => task.status === status);
      const count = status === 'todo' ? $('#countTodo') : status === 'inprogress' ? $('#countProgress') : $('#countDone');
      if (count) count.textContent = String(items.length);
      if (!items.length) {
        columns[status].innerHTML = '<div class="kanban-empty">Nothing here yet.</div>';
        return;
      }
      columns[status].innerHTML = items.map((task) => (
        '<div class="task-card">' +
          '<div class="tc-top"><span class="chip ' + taskPriorityClass(task.priority) + '">' + esc(task.priority) + ' priority</span>' + icon(task.icon || 'wrench') + '</div>' +
          '<b>' + esc(task.title) + '</b>' +
          '<p>' + esc(task.desc) + '</p>' +
          '<div class="tc-foot">' +
            '<span class="tc-meta">' + icon('zap') + esc(task.impact) + ' impact · ' + esc(task.effort) + ' effort</span>' +
            '<button class="tc-btn" type="button" data-task-id="' + esc(task.id) + '">' + taskButtonLabel(task.status) + '</button>' +
          '</div>' +
        '</div>'
      )).join('');
      hydrate(columns[status]);
    });
    const open = tasks.filter((task) => task.status !== 'done').length;
    const sideCount = $('#sideFixCount');
    if (sideCount) sideCount.textContent = String(open);
  }

  /* ------------------------------------------------------------
     Modals: answer detail + content brief
     ------------------------------------------------------------ */
  function showAnswer(index) {
    const prompt = D.prompts[index];
    if (!prompt) return;
    const names = prompt.competitors.length ? prompt.competitors : ['The Aesthetic Lab', 'Skin & Co.'];
    const nameHtml = names.map((name) => '<b>' + esc(name) + '</b>').join(', ');
    const mentioned = prompt.mentioned
      ? '<div class="answer-miss" style="background:var(--mint-soft);color:var(--green)">' + icon('check') + ' You appear at position #' + prompt.pos + ' in this answer.</div>'
      : '<div class="answer-miss">' + icon('alert') + ' ' + esc(D.business.name) + ' is not in this answer.</div>';
    const body =
      '<div class="answer-box">' +
        '<div class="answer-prompt"><span>' + esc(prompt.q) + '</span></div>' +
        '<div class="answer-text">“Here are a few highly rated options: ' + nameHtml + '…”</div>' +
        mentioned +
      '</div>' +
      '<div class="modal-note">AI answers change between runs. Shortlist tracks the pattern across prompts, engines and locations — not one answer in isolation.</div>' +
      '<div class="modal-actions">' +
        '<button class="btn btn-light" type="button" data-close>Close</button>' +
        '<button class="btn btn-primary" type="button" data-brief-index="' + index + '">' + icon('wand') + ' Generate content brief</button>' +
      '</div>';
    openModal('AI answer detail', prompt.engines.join(' · ') + ' · sampled 2 hours ago', body);
    $$('[data-close]', $('#modalBody')).forEach((button) => button.addEventListener('click', closeModal));
    const briefButton = $('[data-brief-index]', $('#modalBody'));
    if (briefButton) briefButton.addEventListener('click', () => showBrief(index));
  }

  function showBrief(index) {
    const prompt = D.prompts[index];
    const title = prompt ? prompt.q : 'best med spa in Dubai for acne scarring';
    const briefText =
      'Content brief: ' + title + '\n\n' +
      'Search intent: Buyer comparing local providers before booking.\n' +
      'Recommended format: 1,200-word treatment page + FAQ block + before/after gallery.\n\n' +
      'Must include:\n' +
      '• Clear H1 that mirrors the buyer question.\n' +
      '• Cost range, session length and number of sessions.\n' +
      '• Practitioner names, credentials and years of experience.\n' +
      '• 5 FAQs written from real client questions.\n' +
      '• MedicalProcedure + FAQPage schema.\n' +
      '• 3 recent reviews that mention the treatment by name.\n\n' +
      'Proof to add: 2 before/after sets, 1 practitioner photo, 1 local press mention.\n' +
      'Internal links: pricing, consultation, all treatments, contact.';
    const body =
      '<div class="brief">' +
        '<h4>Recommended page</h4>' +
        '<p><b>' + esc(title) + '</b></p>' +
        '<h4 style="margin-top:10px">What to publish</h4>' +
        '<ul>' +
          '<li>1,200-word treatment page with pricing range and session details.</li>' +
          '<li>5 FAQs pulled from real client questions.</li>' +
          '<li>Practitioner credentials, before/after gallery and 3 named reviews.</li>' +
          '<li>MedicalProcedure + FAQPage schema, plus links to booking.</li>' +
        '</ul>' +
        '<h4 style="margin-top:10px">Why this works</h4>' +
        '<p>AI needs a clear, citable page that matches the exact treatment intent. Reviews and schema reinforce the same facts.</p>' +
      '</div>' +
      '<div class="modal-actions">' +
        '<button class="btn btn-light" type="button" data-close>Close</button>' +
        '<button class="btn btn-primary" type="button" data-copy-brief>' + icon('copy') + ' Copy brief</button>' +
      '</div>';
    openModal('Content brief', 'Draft for ' + D.business.name + ' · demo', body);
    $$('[data-close]', $('#modalBody')).forEach((button) => button.addEventListener('click', closeModal));
    const copy = $('[data-copy-brief]', $('#modalBody'));
    if (copy) {
      copy.addEventListener('click', () => {
        copyText(briefText).then((ok) => showToast(ok ? 'Brief copied to clipboard.' : 'Copy failed — select the text manually.'));
      });
    }
  }

  /* ------------------------------------------------------------
     Add prompt / competitor / task
     ------------------------------------------------------------ */
  function showAddPrompt() {
    const engines = D.engines.map((engine) => (
      '<label class="engine-check"><input type="checkbox" value="' + esc(engine.name) + '" checked> ' +
        esc(engine.name) + ' <span>' + esc(engine.note) + '</span></label>'
    )).join('');
    const body =
      '<form id="addPromptForm">' +
        '<div class="form-field"><label for="newPromptQuestion">Buyer question</label>' +
          '<input id="newPromptQuestion" type="text" placeholder="e.g. best med spa in Dubai for melasma" required maxlength="140"></div>' +
        '<div class="form-field"><label>Track across</label><div class="engine-checks">' + engines + '</div></div>' +
        '<div class="modal-note">Use the language a real buyer would type or say. Specific treatment + city prompts usually surface the clearest gaps.</div>' +
        '<div class="modal-actions"><button class="btn btn-light" type="button" data-close>Cancel</button>' +
          '<button class="btn btn-primary" type="submit">' + icon('plus') + ' Add prompt</button></div>' +
      '</form>';
    openModal('Add a buyer question', 'This is a demo — the prompt stays in your browser only.', body);
    $$('[data-close]', $('#modalBody')).forEach((button) => button.addEventListener('click', closeModal));
    const form = $('#addPromptForm');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const input = $('#newPromptQuestion');
      const question = input.value.trim();
      if (!question) { input.reportValidity(); return; }
      const checked = $$('#addPromptForm input[type="checkbox"]:checked').map((box) => box.value);
      D.prompts.push({
        q: question,
        mentioned: false,
        pos: null,
        engines: checked.length ? checked : ['ChatGPT', 'Gemini'],
        competitors: [],
        trend: 'flat',
        delta: '0'
      });
      closeModal();
      promptQuery = '';
      promptFilter = 'all';
      const search = $('#promptSearch');
      if (search) search.value = '';
      $$('.filter-chip').forEach((chip) => chip.classList.toggle('active', chip.dataset.filter === 'all'));
      renderPrompts();
      showPage('prompts', true);
      showToast('Prompt added. Run a scan to see where you stand.');
    });
  }

  function showAddCompetitor() {
    const body =
      '<form id="addCompetitorForm">' +
        '<div class="form-field"><label for="newCompetitorName">Business name</label>' +
          '<input id="newCompetitorName" type="text" placeholder="e.g. Nova Skin Clinic" required maxlength="80"></div>' +
        '<div class="form-grid">' +
          '<div class="form-field"><label for="newCompetitorScore">Visibility score</label>' +
            '<input id="newCompetitorScore" type="number" min="0" max="100" value="50"></div>' +
          '<div class="form-field"><label for="newCompetitorArea">Area</label>' +
            '<input id="newCompetitorArea" type="text" placeholder="Dubai Marina"></div>' +
        '</div>' +
        '<div class="modal-note">Add the businesses AI names most often. Shortlist will compare their proof signals against yours.</div>' +
        '<div class="modal-actions"><button class="btn btn-light" type="button" data-close>Cancel</button>' +
          '<button class="btn btn-primary" type="submit">' + icon('plus') + ' Add competitor</button></div>' +
      '</form>';
    openModal('Track a competitor', 'Demo workspace — sample data only.', body);
    $$('[data-close]', $('#modalBody')).forEach((button) => button.addEventListener('click', closeModal));
    $('#addCompetitorForm').addEventListener('submit', (event) => {
      event.preventDefault();
      const nameInput = $('#newCompetitorName');
      const name = nameInput.value.trim();
      if (!name) { nameInput.reportValidity(); return; }
      const score = Math.max(0, Math.min(100, Number($('#newCompetitorScore').value) || 50));
      const palette = ['#14513f', '#c17a3f', '#6b5a8e', '#3f6f8a', '#8a5a3f'];
      D.competitors.push({ name: name, score: score, color: palette[D.competitors.length % palette.length] });
      closeModal();
      renderCompetitors();
      renderLeaders();
      showPage('competitors', true);
      showToast(name + ' added to competitor tracking.');
    });
  }

  function showNewTask() {
    const body =
      '<form id="newTaskForm">' +
        '<div class="form-field"><label for="newTaskTitle">Task</label>' +
          '<input id="newTaskTitle" type="text" placeholder="e.g. Refresh 5 treatment photos" required maxlength="100"></div>' +
        '<div class="form-field"><label for="newTaskDesc">Why it matters</label>' +
          '<textarea id="newTaskDesc" rows="3" placeholder="What should change, and where?" style="height:auto;padding:9px;resize:vertical"></textarea></div>' +
        '<div class="form-grid">' +
          '<div class="form-field"><label for="newTaskImpact">Impact</label><select id="newTaskImpact"><option>High</option><option selected>Medium</option><option>Low</option></select></div>' +
          '<div class="form-field"><label for="newTaskEffort">Effort</label><select id="newTaskEffort"><option>Low</option><option selected>Medium</option><option>High</option></select></div>' +
        '</div>' +
        '<div class="modal-actions"><button class="btn btn-light" type="button" data-close>Cancel</button>' +
          '<button class="btn btn-primary" type="submit">' + icon('plus') + ' Add task</button></div>' +
      '</form>';
    openModal('New fix task', 'Keep it small enough to finish this week.', body);
    $$('[data-close]', $('#modalBody')).forEach((button) => button.addEventListener('click', closeModal));
    $('#newTaskForm').addEventListener('submit', (event) => {
      event.preventDefault();
      const titleInput = $('#newTaskTitle');
      const title = titleInput.value.trim();
      if (!title) { titleInput.reportValidity(); return; }
      tasks.push({
        id: 't' + Date.now(),
        title: title,
        desc: $('#newTaskDesc').value.trim() || 'Add the missing proof signal, then re-scan.',
        priority: $('#newTaskImpact').value,
        impact: $('#newTaskImpact').value,
        effort: $('#newTaskEffort').value,
        status: 'todo',
        icon: 'wrench'
      });
      saveTasks();
      closeModal();
      renderKanban();
      showPage('fixes', true);
      showToast('Task added to your fix plan.');
    });
  }

  function addGapToPlan(index) {
    const gap = D.gaps[index];
    if (!gap) return;
    const exists = tasks.some((task) => task.title === gap.title);
    if (exists) {
      showPage('fixes', true);
      showToast('Already in your fix plan.');
      return;
    }
    tasks.push({
      id: 't' + Date.now(),
      title: gap.title,
      desc: gap.desc,
      priority: gap.impact,
      impact: gap.impact,
      effort: gap.effort,
      status: 'todo',
      icon: gap.icon
    });
    saveTasks();
    renderKanban();
    showPage('fixes', true);
    showToast('Added to your fix plan.');
  }

  /* ------------------------------------------------------------
     Reports + settings
     ------------------------------------------------------------ */
  function applyBrand() {
    const paper = $('#reportPaper');
    if (!paper) return;
    const brandName = $('#reportBrand');
    if (brandName) brandName.innerHTML = esc(brand.name || 'shortlist') + '<span>.</span>';
    paper.style.setProperty('--orange', brand.color || '#ff5a36');
    paper.style.setProperty('--orange-dark', brand.color || '#ff5a36');
    const period = $('#reportPeriod');
    if (period && brand.period) {
      const option = Array.from(period.options).find((opt) => opt.textContent === brand.period);
      if (option) period.value = brand.period;
    }
    const wlName = $('#wlName');
    const wlColor = $('#wlColor');
    const settingsAgency = $('#settingsAgency');
    const settingsColor = $('#settingsColor');
    if (wlName) wlName.value = brand.name || '';
    if (settingsAgency) settingsAgency.value = brand.name || '';
    if (wlColor) wlColor.value = brand.color || '#ff5a36';
    if (settingsColor) settingsColor.value = brand.color || '#ff5a36';
    updateReportMeta();
  }

  function updateReportMeta() {
    const meta = $('#reportPaper .rp-meta');
    if (!meta) return;
    meta.innerHTML = 'Prepared for<br><b style="color:var(--ink);font-size:9px">' + esc(D.business.name) + '</b><br>' +
      esc(D.business.city) + ', ' + esc(D.business.country) + ' · ' + esc(brand.period || 'November 2026');
  }

  function saveWhiteLabel() {
    const nameInput = $('#wlName');
    const colorInput = $('#wlColor');
    const periodInput = $('#reportPeriod');
    brand.name = nameInput ? nameInput.value.trim() : '';
    brand.color = colorInput ? colorInput.value : '#ff5a36';
    brand.period = periodInput ? periodInput.value : 'November 2026';
    saveBrand();
    applyBrand();
    showToast('White-label branding saved.');
  }

  function showWorkspaceSwitch() {
    const body =
      '<div class="mini-list">' +
        '<button type="button" class="mini-row active"><span class="mini-avatar">G</span><span><b>Glow Med Spa</b><small>Dubai, UAE · Growth</small></span><span class="mini-check">' + icon('check') + '</span></button>' +
        '<button type="button" class="mini-row"><span class="mini-avatar" style="background:#14513f">N</span><span><b>Nova Dental Studio</b><small>Riyadh, KSA · Starter</small></span></button>' +
        '<button type="button" class="mini-row"><span class="mini-avatar" style="background:#c17a3f">H</span><span><b>Haven Home Services</b><small>Austin, US · Growth</small></span></button>' +
      '</div>' +
      '<div class="modal-note">Demo workspaces. In the product, agencies can switch between client accounts without logging out.</div>' +
      '<div class="modal-actions"><button class="btn btn-light" type="button" data-close>Close</button>' +
        '<a class="btn btn-primary" href="index.html#agencies">' + icon('building') + ' Agency plan</a></div>';
    openModal('Switch workspace', '3 active workspaces · demo', body);
    $$('[data-close]', $('#modalBody')).forEach((button) => button.addEventListener('click', closeModal));
    $$('.mini-row', $('#modalBody')).forEach((row) => row.addEventListener('click', () => {
      if (row.classList.contains('active')) { closeModal(); return; }
      closeModal();
      showToast('This workspace is a demo placeholder.');
    }));
  }

  function showNotifications() {
    const body =
      '<div class="mini-list">' +
        '<div class="mini-row"><span class="mini-avatar" style="background:var(--orange-soft);color:var(--orange-dark)">' + icon('trending-up') + '</span><span><b>Competitor move</b><small>The Aesthetic Lab entered 2 new bridal prompts.</small></span><small class="mini-time">2h</small></div>' +
        '<div class="mini-row"><span class="mini-avatar" style="background:var(--mint-soft);color:var(--green)">' + icon('star') + '</span><span><b>Review milestone</b><small>You collected 5 new reviews this week.</small></span><small class="mini-time">1d</small></div>' +
        '<div class="mini-row"><span class="mini-avatar" style="background:#eef3ff;color:#3f6f8a">' + icon('file-text') + '</span><span><b>Report ready</b><small>Your November report is ready to share.</small></span><small class="mini-time">3d</small></div>' +
      '</div>' +
      '<div class="modal-actions"><button class="btn btn-light" type="button" data-close>Close</button>' +
        '<button class="btn btn-primary" type="button" data-page-link="reports">Open reports</button></div>';
    openModal('Notifications', 'Demo alerts · 3 unread', body);
    $$('[data-close]', $('#modalBody')).forEach((button) => button.addEventListener('click', closeModal));
    hydrate($('#modalBody'));
    const reports = $('[data-page-link="reports"]', $('#modalBody'));
    if (reports) reports.addEventListener('click', () => { closeModal(); showPage('reports', true); });
  }

  function showBilling() {
    const body =
      '<div class="plan-box">' +
        '<span class="plan-eyebrow">Current plan</span>' +
        '<div class="plan-row"><b>Growth</b><span>$129 / month</span></div>' +
        '<p>100 prompts per location, daily scans, 3 locations, white-label reports.</p>' +
      '</div>' +
      '<div class="mini-list" style="margin-top:12px">' +
        '<div class="mini-row"><span class="mini-avatar" style="background:var(--mint-soft);color:var(--green)">' + icon('check') + '</span><span><b>Next invoice</b><small>December 1, 2026 · $129.00</small></span></div>' +
        '<div class="mini-row"><span class="mini-avatar" style="background:#eef3ff;color:#3f6f8a">' + icon('credit-card') + '</span><span><b>Payment method</b><small>Visa ending in 4242</small></span></div>' +
      '</div>' +
      '<div class="modal-note">Billing is simulated in this prototype. No card is charged.</div>' +
      '<div class="modal-actions"><button class="btn btn-light" type="button" data-close>Close</button>' +
        '<button class="btn btn-primary" type="button" data-close>Update payment method</button></div>';
    openModal('Plan & billing', 'Demo billing screen', body);
    $$('[data-close]', $('#modalBody')).forEach((button) => button.addEventListener('click', closeModal));
    hydrate($('#modalBody'));
  }

  function runScan(button, context) {
    if (!button || button.disabled) return;
    const original = button.innerHTML;
    button.disabled = true;
    button.innerHTML = icon('refresh') + ' Scanning…';
    hydrate(button);
    showToast('Scanning 12 prompts across 5 engines…');
    setTimeout(() => {
      button.disabled = false;
      button.innerHTML = original;
      hydrate(button);
      showToast('Demo scan complete — sample data refreshed.');
      if (context === 'trust') {
        const page = $('#page-trust .page-head p');
        if (page) page.textContent = '40 signals AI reads to decide whether to trust you. Last audit: just now.';
      }
    }, 1400);
  }

  /* ------------------------------------------------------------
     Event wiring
     ------------------------------------------------------------ */
  function bindEvents() {
    // Sidebar + routing
    const sidebarToggle = $('#sidebarToggle');
    if (sidebarToggle) sidebarToggle.addEventListener('click', openSidebar);

    document.addEventListener('click', (event) => {
      const navLink = event.target.closest('.side-nav a[data-page]');
      if (navLink) {
        event.preventDefault();
        showPage(navLink.dataset.page, true);
        return;
      }
      const pageLink = event.target.closest('[data-page-link]');
      if (pageLink) {
        event.preventDefault();
        showPage(pageLink.dataset.pageLink, true);
        return;
      }
      const gapButton = event.target.closest('[data-gap-index]');
      if (gapButton) {
        addGapToPlan(Number(gapButton.dataset.gapIndex));
        return;
      }
      const promptButton = event.target.closest('[data-prompt-index]');
      if (promptButton) {
        showAnswer(Number(promptButton.dataset.promptIndex));
        return;
      }
      const taskButton = event.target.closest('[data-task-id]');
      if (taskButton) {
        const task = tasks.find((item) => item.id === taskButton.dataset.taskId);
        if (!task) return;
        task.status = nextStatus(task.status);
        saveTasks();
        renderKanban();
        showToast(task.status === 'done' ? 'Task completed. Re-scan to measure the lift.' : 'Task moved to ' + task.status.replace('inprogress', 'in progress') + '.');
        return;
      }
      const switchButton = event.target.closest('.switch');
      if (switchButton) {
        switchButton.classList.toggle('on');
        switchButton.setAttribute('aria-pressed', String(switchButton.classList.contains('on')));
        const reportSide = switchButton.closest('.report-side');
        if (reportSide) {
          const toggles = $$('.report-side .toggle-row .switch');
          const index = toggles.indexOf(switchButton);
          const section = $$('.report-paper .rp-section')[index];
          if (section) section.style.display = switchButton.classList.contains('on') ? '' : 'none';
        }
        return;
      }
      if (event.target.closest('[data-answer-detail]')) {
        showAnswer(0);
        return;
      }
      if (event.target.closest('[data-close]')) {
        closeModal();
      }
    });

    // Modal
    const overlay = $('#modalOverlay');
    if (overlay) {
      overlay.addEventListener('click', (event) => { if (event.target === overlay) closeModal(); });
    }
    const modalClose = $('#modalClose');
    if (modalClose) modalClose.addEventListener('click', closeModal);
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        if (overlay && overlay.classList.contains('open')) closeModal();
        else closeSidebar();
      }
    });

    // Hash routing
    window.addEventListener('hashchange', () => {
      const page = (window.location.hash || '#overview').replace('#', '');
      showPage(page, false);
    });

    // Global search
    const globalSearch = $('#globalSearch');
    if (globalSearch) {
      globalSearch.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        promptQuery = globalSearch.value.trim();
        promptFilter = 'all';
        const search = $('#promptSearch');
        if (search) search.value = promptQuery;
        $$('.filter-chip').forEach((chip) => chip.classList.toggle('active', chip.dataset.filter === 'all'));
        renderPrompts();
        showPage('prompts', true);
        if (promptQuery) showToast('Showing prompts matching “' + promptQuery + '”.');
      });
    }

    // Prompt filters
    $$('.filter-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        promptFilter = chip.dataset.filter;
        $$('.filter-chip').forEach((other) => other.classList.toggle('active', other === chip));
        renderPrompts();
      });
    });
    const promptSearch = $('#promptSearch');
    if (promptSearch) {
      promptSearch.addEventListener('input', () => {
        promptQuery = promptSearch.value.trim();
        renderPrompts();
      });
    }

    // Chart range
    $$('.panel-head .seg button').forEach((button) => {
      button.addEventListener('click', () => {
        const buttons = $$('.panel-head .seg button');
        buttons.forEach((other) => other.classList.toggle('active', other === button));
        chartRange = button.textContent.indexOf('6') !== -1 ? '6m' : '8w';
        renderChart();
      });
    });

    // Run scan buttons
    [['#topRunScan', 'overview'], ['#runScanOverview', 'overview'], ['#runScanPrompts', 'prompts'], ['#runScanCompetitors', 'competitors'], ['#runTrustAudit', 'trust']].forEach(([selector, context]) => {
      const button = $(selector);
      if (button) button.addEventListener('click', () => runScan(button, context));
    });

    // Add / create actions
    const addPrompt = $('#addPromptBtn');
    if (addPrompt) addPrompt.addEventListener('click', showAddPrompt);
    const addCompetitor = $('#addCompetitorBtn');
    if (addCompetitor) addCompetitor.addEventListener('click', showAddCompetitor);
    const newTask = $('#newTaskBtn');
    if (newTask) newTask.addEventListener('click', showNewTask);
    const briefButton = $('#briefBtn');
    if (briefButton) briefButton.addEventListener('click', () => showBrief(0));
    const workspaceSwitch = $('#workspaceSwitch');
    if (workspaceSwitch) {
      workspaceSwitch.addEventListener('click', showWorkspaceSwitch);
      const meta = workspaceSwitch.querySelector('.workspace-meta');
      const avatar = workspaceSwitch.querySelector('.workspace-avatar');
      if (meta && D.business) {
        meta.innerHTML = '<b>' + esc(D.business.name) + '</b><span>' + esc(D.business.city) + ', ' + esc(D.business.country) + ' · Growth plan</span>';
      }
      if (avatar && D.business.name) {
        avatar.textContent = D.business.name.charAt(0).toUpperCase();
      }
    }
    const notificationButton = $('.icon-btn[aria-label="Notifications"]');
    if (notificationButton) notificationButton.addEventListener('click', showNotifications);

    // Language switch
    const appLangBtn = $('#appLangBtn');
    if (appLangBtn) {
      appLangBtn.addEventListener('click', () => {
        applyAppLanguage(currentLang === 'ar' ? 'en' : 'ar');
        showToast(currentLang === 'ar' ? 'تم تحويل لوحة التحكم للعربية' : 'Switched dashboard to English');
      });
    }
    applyAppLanguage(currentLang);

    // Exports
    const exportPrompts = $('#exportPrompts');
    if (exportPrompts) exportPrompts.addEventListener('click', () => {
      download('shortlist-prompts.csv', promptCsv(), 'text/csv;charset=utf-8');
      showToast('Prompt CSV exported.');
    });
    const exportOverview = $('#exportOverview');
    if (exportOverview) exportOverview.addEventListener('click', () => {
      download('shortlist-overview.json', JSON.stringify({
        business: D.business,
        engines: D.engines,
        competitors: D.competitors,
        trend: D.trend,
        note: 'Demo data — Shortlist prototype'
      }, null, 2), 'application/json');
      showToast('Overview data exported.');
    });
    const exportAll = $('#exportAll');
    if (exportAll) exportAll.addEventListener('click', () => {
      download('shortlist-workspace.json', JSON.stringify({
        business: D.business,
        prompts: D.prompts,
        competitors: D.competitors,
        tasks: tasks,
        trust: D.trust,
        note: 'Demo data — Shortlist prototype'
      }, null, 2), 'application/json');
      showToast('Workspace data exported.');
    });

    // Reports
    const copyLink = $('#copyReportLink');
    if (copyLink) copyLink.addEventListener('click', () => {
      const link = window.location.origin + window.location.pathname + '#reports';
      copyText(link).then((ok) => showToast(ok ? 'Share link copied.' : 'Could not copy the link.'));
    });
    const downloadReport = $('#downloadReport');
    if (downloadReport) downloadReport.addEventListener('click', () => {
      showToast('Opening print dialog — choose “Save as PDF”.');
      setTimeout(() => window.print(), 450);
    });
    const saveBrandButton = $('#saveWhiteLabel');
    if (saveBrandButton) saveBrandButton.addEventListener('click', saveWhiteLabel);
    const reportPeriod = $('#reportPeriod');
    if (reportPeriod) reportPeriod.addEventListener('change', () => {
      brand.period = reportPeriod.value;
      updateReportMeta();
      showToast('Report period updated.');
    });
    ['#wlColor', '#settingsColor'].forEach((selector) => {
      const color = $(selector);
      if (color) color.addEventListener('input', () => {
        const paper = $('#reportPaper');
        if (paper) {
          paper.style.setProperty('--orange', color.value);
          paper.style.setProperty('--orange-dark', color.value);
        }
      });
    });
    ['#wlName', '#settingsAgency'].forEach((selector) => {
      const input = $(selector);
      if (input) input.addEventListener('input', () => {
        const brandName = $('#reportBrand');
        if (brandName) brandName.innerHTML = esc(input.value || 'shortlist') + '<span>.</span>';
      });
    });

    // Settings
    const saveSettings = $('#saveSettings');
    if (saveSettings) saveSettings.addEventListener('click', () => {
      const agency = $('#settingsAgency');
      const color = $('#settingsColor');
      if (agency && color) {
        brand.name = agency.value.trim();
        brand.color = color.value;
        saveBrand();
        applyBrand();
      }
      showToast('Settings saved for this demo workspace.');
    });
    const manageBilling = $('#manageBilling');
    if (manageBilling) manageBilling.addEventListener('click', showBilling);

    // Avatar shortcuts
    const topAvatar = $('.top-avatar');
    if (topAvatar) topAvatar.addEventListener('click', () => showPage('settings', true));
    const userMore = $('.side-user .more');
    if (userMore) userMore.addEventListener('click', () => showPage('settings', true));
  }

  /* ------------------------------------------------------------
     Boot
     ------------------------------------------------------------ */
  function boot() {
    watchTranslations();
    renderEngines();
    renderLeaders();
    renderFixes();
    renderTrustMini();
    renderReferrals();
    renderChart();
    renderPrompts();
    renderCompetitors();
    renderTrust();
    renderKanban();
    applyBrand();
    bindEvents();
    hydrate();

    const initial = (window.location.hash || '#overview').replace('#', '') || 'overview';
    showPage(initial, false);
    // Keep the URL hash in sync after a direct visit.
    if (!window.location.hash) {
      try { history.replaceState(null, '', '#overview'); } catch (err) { /* ignore */ }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
