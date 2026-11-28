/* Shortlist — free scan demo flow */
(function () {
  'use strict';

  const D = window.SHORTLIST_DATA;
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const auditView = $('#auditView');
  const scanView = $('#scanView');
  const resultsView = $('#resultsView');
  const form = $('#scanForm');
  let timers = [];

  const esc = (str) => String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function scrollTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function show(view) {
    auditView.hidden = view !== 'audit';
    scanView.hidden = view !== 'scan';
    resultsView.hidden = view !== 'results';
  }

  function clearTimers() {
    timers.forEach((t) => clearTimeout(t));
    timers = [];
  }

  function resetScanSteps() {
    $$('.scan-step').forEach((step) => {
      step.classList.remove('active', 'done');
      const st = step.querySelector('.st');
      if (st) st.innerHTML = '';
    });
    const bar = $('#scanBar');
    if (bar) bar.style.width = '0%';
  }

  let currentScanData = null;

  async function fetchScanApi(payload) {
    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const json = await res.json();
        if (json && json.audit) return json.audit;
      }
    } catch (e) {
      // Backend not running (e.g. static file:// protocol) - fallback to dynamic generator
    }
    return null;
  }

  function runScan(business, city, category, country, website, email) {
    clearTimers();
    $('#scanBusiness').textContent = business;
    $('#scanCity').textContent = city;
    resetScanSteps();
    show('scan');
    scrollTop();

    const payload = {
      businessName: business,
      website: website || `https://${business.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
      category: category || 'Med spa',
      city: city || 'Cairo',
      country: country || 'Egypt',
      email: email || 'user@example.com'
    };

    // Trigger API in background during scanning steps
    let apiPromise = fetchScanApi(payload);

    const steps = $$('.scan-step');
    const bar = $('#scanBar');
    steps.forEach((step, i) => {
      timers.push(setTimeout(() => {
        steps.forEach((s, j) => {
          if (j < i) {
            s.classList.remove('active');
            s.classList.add('done');
            const st = s.querySelector('.st');
            if (st) st.innerHTML = window.icon('check');
          }
        });
        step.classList.add('active');
        if (bar) bar.style.width = Math.round(((i + 1) / steps.length) * 100) + '%';
      }, 650 * i));
    });

    timers.push(setTimeout(async () => {
      steps.forEach((s) => {
        s.classList.remove('active');
        s.classList.add('done');
        const st = s.querySelector('.st');
        if (st) st.innerHTML = window.icon('check');
      });
      if (bar) bar.style.width = '100%';

      let scanResult = await apiPromise;
      if (!scanResult) {
        // Fallback generator for client-side offline demo
        scanResult = {
          id: 'scan_' + Date.now().toString(36),
          businessName: business,
          website: payload.website,
          category: category,
          city: city,
          country: country,
          score: D.business.score,
          engines: D.engines,
          prompts: D.prompts,
          competitors: D.competitors,
          gaps: D.gaps,
          plan: D.plan
        };
      }
      currentScanData = scanResult;
      try {
        localStorage.setItem('shortlist_current_scan', JSON.stringify(scanResult));
      } catch (err) {}

      timers.push(setTimeout(() => renderResults(scanResult), 450));
    }, 650 * steps.length + 200));
  }

  function renderResults(scan) {
    const business = scan.businessName;
    const city = scan.city;
    const category = scan.category;
    const score = scan.score || D.business.score;
    const engines = scan.engines || D.engines;
    const prompts = scan.prompts || D.prompts;
    const competitors = scan.competitors || D.competitors;
    const gaps = scan.gaps || D.gaps;
    const plan = scan.plan || D.plan;

    $('#resultTitle').textContent = business + ' is not on the shortlist — yet.';
    $('#resultMeta').textContent = city + ' · ' + category + ' · ' + (scan.totalPrompts || 12) + ' buyer questions · 4 AI engines';
    $('#resultDate').textContent = 'just now';
    $('#scoreText').textContent = score;

    // Engine cards
    $('#engineGrid').innerHTML = engines.map((e) => (
      '<div class="engine-card">' +
        '<div class="ec-top"><span class="ec-name"><span class="engine-dot" style="background:' + e.color + '"></span>' + esc(e.name) + '</span><span class="ec-score">' + e.score + '</span></div>' +
        '<div class="ec-bar"><i style="width:' + e.score + '%;background:' + e.color + '"></i></div>' +
        '<div class="ec-note">Appears in ' + (e.wins || 0) + ' of ' + (scan.totalPrompts || 12) + ' prompts · ' + esc(e.note) + '</div>' +
      '</div>'
    )).join('');

    // Prompt table
    $('#promptRows').innerHTML = prompts.slice(0, 6).map((p) => {
      const status = p.mentioned
        ? '<span class="hit">Mentioned #' + p.pos + '</span>'
        : '<span class="miss">Not mentioned</span>';
      const trendClass = p.trend === 'up' ? 'up' : p.trend === 'down' ? 'down' : 'flat';
      const arrow = p.trend === 'up' ? '↑' : p.trend === 'down' ? '↓' : '→';
      const compText = Array.isArray(p.competitors) ? p.competitors.join(', ') : (competitors[0] ? competitors[0].name : 'Top competitor');
      return '<tr>' +
        '<td class="q">' + esc(p.q) + '</td>' +
        '<td>' + status + '</td>' +
        '<td class="comp">' + esc(compText) + '</td>' +
        '<td><span class="trend ' + trendClass + '">' + arrow + ' ' + (p.delta || '0') + '</span></td>' +
      '</tr>';
    }).join('');

    // Leaderboard
    const leaders = competitors.concat([{ name: business + ' (you)', score: score, you: true }]).sort((a, b) => b.score - a.score);
    $('#leaderList').innerHTML = leaders.map((l, i) => (
      '<div class="leader-row' + (l.you ? ' you' : '') + '">' +
        '<span class="lr-rank">' + (i + 1) + '</span>' +
        '<span class="lr-body"><b>' + esc(l.name) + '</b><span class="track"><i style="width:' + l.score + '%"></i></span></span>' +
        '<span class="lr-score">' + l.score + '</span>' +
      '</div>'
    )).join('');

    // Gaps
    $('#gapList').innerHTML = gaps.slice(0, 3).map((g) => (
      '<div class="gap-row">' +
        '<div class="gap-icon">' + window.icon(g.icon || 'shield') + '</div>' +
        '<div class="gap-body"><b>' + esc(g.title) + '</b><p>' + esc(g.desc) + '</p>' +
          '<div class="gap-tags"><span class="gap-tag high">' + esc(g.impact) + ' impact</span><span class="gap-tag">' + esc(g.effort) + ' effort</span></div>' +
        '</div>' +
      '</div>'
    )).join('');

    // Plan
    $('#planGrid').innerHTML = plan.map((p) => (
      '<div class="plan-step"><div class="ps-week">' + esc(p.week) + '</div><b>' + esc(p.title) + '</b><p>' + esc(p.desc) + '</p></div>'
    )).join('');

    // Score ring
    const ring = $('#scoreRing');
    ring.style.strokeDashoffset = '326.7';
    timers.push(setTimeout(() => {
      ring.style.strokeDashoffset = String(326.7 * (1 - score / 100));
    }, 100));

    window.hydrateIcons(resultsView);
    show('results');
    scrollTop();
  }

  // Form submit
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const business = $('#businessName').value.trim();
      const website = $('#website') ? $('#website').value.trim() : '';
      const city = $('#city').value.trim();
      const category = $('#category').value;
      const country = $('#country').value;
      const email = $('#email') ? $('#email').value.trim() : '';
      runScan(business, city, category, country, website, email);
    });
  }

  // Sample report
  const sampleBtn = $('#sampleBtn');
  if (sampleBtn) {
    sampleBtn.addEventListener('click', () => {
      $('#businessName').value = 'Glow Med Spa';
      $('#website').value = 'https://glowmedspa.com';
      $('#category').value = 'Med spa';
      $('#city').value = 'Dubai';
      $('#country').value = 'UAE';
      $('#email').value = 'demo@shortlist.ai';
      runScan('Glow Med Spa', 'Dubai', 'Med spa', 'UAE', 'https://glowmedspa.com', 'demo@shortlist.ai');
    });
  }

  // Prefill from URL
  const params = new URLSearchParams(window.location.search);
  ['business', 'city', 'category', 'country', 'website', 'email'].forEach((key) => {
    const value = params.get(key);
    if (!value) return;
    const map = { business: '#businessName', city: '#city', category: '#category', country: '#country', website: '#website', email: '#email' };
    const el = $(map[key]);
    if (el) el.value = value;
  });
  if (params.get('demo') === '1') {
    timers.push(setTimeout(() => {
      $('#businessName').value = 'Glow Med Spa';
      $('#city').value = 'Dubai';
      $('#category').value = 'Med spa';
      $('#country').value = 'UAE';
      $('#email').value = 'demo@shortlist.ai';
      runScan('Glow Med Spa', 'Dubai', 'Med spa', 'UAE', 'https://glowmedspa.com', 'demo@shortlist.ai');
    }, 450));
  }

  // Report email form
  const reportForm = $('#reportForm');
  if (reportForm) {
    reportForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = $('#reportEmail');
      if (!email.value.trim() || !email.checkValidity()) { email.reportValidity(); return; }
      const wrap = reportForm.parentElement;
      reportForm.remove();
      const sent = document.createElement('div');
      sent.className = 'sent';
      sent.innerHTML = window.icon('check') + ' Report queued — this is a demo, so nothing was sent.';
      wrap.appendChild(sent);
    });
  }

  // Rescan
  function backToForm() {
    clearTimers();
    show('audit');
    resetScanSteps();
    scrollTop();
  }
  const rescanTop = $('#rescanTop');
  const rescanBottom = $('#rescanBottom');
  if (rescanTop) rescanTop.addEventListener('click', backToForm);
  if (rescanBottom) rescanBottom.addEventListener('click', backToForm);

  // Language dictionary & state
  const I18N = {
    en: {
      langBtn: 'العربية',
      back: 'Back to site',
      backLink: 'index.html',
      eyebrow: 'Free AI visibility scan',
      title: 'Is AI recommending your business?',
      subtitle: "Enter your business and we'll ask the real questions your customers ask — across ChatGPT, Claude, Gemini, Perplexity and Google AI. You'll see your score, the competitors AI names instead, and the three gaps to fix first.",
      cardTitle: 'Run your free scan',
      cardSub: '60 seconds. No card. Built for single-location local businesses.',
      nameLabel: 'Business name',
      namePlace: 'e.g. Apex Clinic',
      webLabel: 'Website',
      catLabel: 'Category',
      cityLabel: 'City',
      cityPlace: 'e.g. Cairo or Dubai',
      countryLabel: 'Country',
      emailLabel: 'Work email',
      submitBtn: 'Run my free AI scan',
      fine: "No card. We'll ask real buyer questions across 5 AI engines. This prototype uses sample data.",
      sampleLink: 'Or see a sample report →',
      whatSee: "What you'll see",
      whatSub: 'A real baseline, not a generic SEO score.',
      scoreSmall: 'Sample score',
      scoreSub: 'Not on the shortlist',
      scanTitle: 'Asking AI about ',
      scanCitySub: 'Running real buyer questions in ',
      resBadge: 'Not on the shortlist',
      rescanBtn: 'Scan again',
      questionsTitle: 'The questions that matter',
      whoNamesTitle: 'Who AI names instead',
      gapsTitle: 'Your 3 biggest trust gaps',
      gapsSub: 'Fix these first',
      planTitle: 'Your 90-day shortlist plan',
      planSub: 'Ranked by impact',
      dashBtn: 'Open the full dashboard',
      plansBtn: 'See plans'
    },
    ar: {
      langBtn: 'English',
      back: 'الرجوع للموقع',
      backLink: 'ar.html',
      eyebrow: 'فحص مجاني للظهور في الذكاء الاصطناعي',
      title: 'هل الذكاء الاصطناعي يرشّح شركتك أو عيادتك؟',
      subtitle: 'اكتب اسم نشاطك وهنسأل أسئلة الشراء الحقيقية اللي مرضاك وعملاؤك بيسألوها — عبر ChatGPT وClaude وGemini وPerplexity وGoogle AI. هتشوف درجتك، مين المنافسين اللي الـ AI بيذكرهم بدالك، وأهم ٣ فجوات تصلحهم الأول.',
      cardTitle: 'ابدأ فحصك المجاني الآن',
      cardSub: '٦٠ ثانية. بدون بطاقة ائتمان. مصمم للأعمال والعيادات المحلية.',
      nameLabel: 'اسم النشاط / العيادة',
      namePlace: 'مثال: عيادة الأمل للأسنان',
      webLabel: 'رابط الموقع (اختياري)',
      catLabel: 'نوع النشاط',
      cityLabel: 'المدينة / المنطقة',
      cityPlace: 'مثال: التجمع الخامس، زايد، دبي',
      countryLabel: 'الدولة',
      emailLabel: 'البريد الإلكتروني للعمل',
      submitBtn: 'ابدأ فحص الذكاء الاصطناعي المجاني',
      fine: 'بدون أي كارت. بنسأل أسئلة حقيقية عبر ٥ محركات ذكاء اصطناعي.',
      sampleLink: 'أو شوف نموذج تقرير تجريبي ←',
      whatSee: 'إيه اللي هتشوفه في التقرير؟',
      whatSub: 'فحص مبني على بيانات حقيقية وإشارات ثقة، مش مجرد SEO قديم.',
      scoreSmall: 'درجة الظهور',
      scoreSub: 'لست في القائمة القصيرة بعد',
      scanTitle: 'بنسأل الذكاء الاصطناعي عن ',
      scanCitySub: 'بنسأل عن حجز الخدمات الحقيقية في ',
      resBadge: 'لست في القائمة بعد',
      rescanBtn: 'إعادة الفحص',
      questionsTitle: 'أسئلة الشراء الأكثر أهمية',
      whoNamesTitle: 'مين المنافسين اللي الـ AI بيرشحهم مكانك؟',
      gapsTitle: 'أكبر ٣ فجوات ثقة بتكلفك الاستبعاد',
      gapsSub: 'ابدأ بإصلاح دول الأول',
      planTitle: 'خطة الـ ٩٠ يوماً لدخول القائمة الأولى',
      planSub: 'مرتبة حسب التأثير والجهد',
      dashBtn: 'فتح لوحة التحكم الكاملة',
      plansBtn: 'خطط الأسعار'
    }
  };

  let currentLang = localStorage.getItem('shortlist_lang') || 'en';

  function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('shortlist_lang', lang);
    const t = I18N[lang];
    if (!t) return;

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    if (lang === 'ar') {
      document.body.classList.add('rtl');
    } else {
      document.body.classList.remove('rtl');
    }

    const langLabel = $('#auditLangLabel');
    if (langLabel) langLabel.textContent = t.langBtn;

    const backLink = $('#auditBackLink');
    if (backLink) {
      backLink.href = t.backLink;
      backLink.innerHTML = (lang === 'ar' ? '' : window.icon('arrow-right')) + ' ' + t.back + (lang === 'ar' ? ' ' + window.icon('arrow-right') : '');
    }

    // Hero & Form texts
    const heroEye = $('.audit-hero .eyebrow');
    if (heroEye) heroEye.textContent = t.eyebrow;
    const heroH1 = $('.audit-hero h1');
    if (heroH1) heroH1.textContent = t.title;
    const heroP = $('.audit-hero p');
    if (heroP) heroP.textContent = t.subtitle;

    const cardH2 = $('.audit-card h2');
    if (cardH2) cardH2.textContent = t.cardTitle;
    const cardSub = $('.audit-card .sub');
    if (cardSub) cardSub.textContent = t.cardSub;

    const btnSubmit = form ? form.querySelector('button[type="submit"]') : null;
    if (btnSubmit) btnSubmit.innerHTML = t.submitBtn + ' ' + window.icon('arrow-right');

    const sampleBtn = $('#sampleBtn');
    if (sampleBtn) sampleBtn.textContent = t.sampleLink;

    window.hydrateIcons();
  }

  const auditLangBtn = $('#auditLangBtn');
  if (auditLangBtn) {
    auditLangBtn.addEventListener('click', () => {
      applyLanguage(currentLang === 'ar' ? 'en' : 'ar');
    });
  }

  // Initialize language on load
  applyLanguage(currentLang);
})();
