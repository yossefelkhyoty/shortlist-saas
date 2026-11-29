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
    const isAr = currentLang === 'ar';
    const business = scan.businessName;
    const city = scan.city;
    const category = scan.category;
    const score = scan.score || D.business.score;
    const engines = scan.engines || D.engines;
    const prompts = scan.prompts || D.prompts;
    const competitors = scan.competitors || D.competitors;
    const gaps = scan.gaps || D.gaps;
    const plan = scan.plan || D.plan;
    const total = scan.totalPrompts || prompts.length || 12;
    const won = typeof scan.promptsWon === 'number' ? scan.promptsWon : prompts.filter((p) => p.mentioned).length;
    const topCompetitor = competitors[0] || null;
    const topName = topCompetitor ? topCompetitor.name : '';
    const topWon = topName
      ? prompts.filter((p) => Array.isArray(p.competitors) && p.competitors.indexOf(topName) !== -1).length || Math.round(((topCompetitor.score || 65) / 100) * total)
      : 0;

    $('#resultTitle').textContent = isAr ? (business + ' ليس في القائمة القصيرة بعد.') : (business + ' is not on the shortlist — yet.');
    $('#resultMeta').textContent = city + ' · ' + category + ' · ' + total + (isAr ? ' سؤال شراء · ٥ محركات ذكاء اصطناعي' : ' buyer questions · 5 AI engines');
    $('#resultDate').textContent = isAr ? 'الآن' : 'just now';
    $('#scoreText').textContent = score;
    $('#scoreSummary').textContent = isAr
      ? 'ظهرت في ' + won + ' من أصل ' + total + ' إجابة'
      : 'You appeared in ' + won + ' of ' + total + ' answers';
    $('#scoreSubText').textContent = isAr
      ? 'أقوى منافس لك ظهر في ' + topWon + ' من ' + total + '. الذكاء الاصطناعي يذكر عادة ٢–٤ أنشطة في الإجابة.'
      : 'Your top competitor appeared in ' + topWon + ' of ' + total + '. AI typically names 2–4 businesses per answer.';
    $('#promptCountMini').textContent = isAr
      ? 'عرض ' + Math.min(6, total) + ' من أصل ' + total + ' سؤالاً'
      : Math.min(6, total) + ' of ' + total + ' shown';
    $('#leaderNote').textContent = isAr
      ? 'الذكاء الاصطناعي يذكر عادة ٢–٤ أنشطة لكل إجابة. أنت ظاهر في ' + won + ' من ' + total + '.'
      : 'AI typically names 2–4 businesses per answer. You appear in ' + won + ' of ' + total + ' prompts.';

    // Engine cards
    const engineNotesAr = {
      ChatGPT: 'البحث والاستشهادات',
      Claude: 'تحليل الكيانات والاستدلال',
      Gemini: 'خرائط جوجل والرسم المحلي',
      Perplexity: 'مصادر عالية الموثوقية',
      'Google AI': 'ملخصات AI والنتائج المحلية'
    };
    $('#engineGrid').innerHTML = engines.map((e) => (
      '<div class="engine-card">' +
        '<div class="ec-top"><span class="ec-name"><span class="engine-dot" style="background:' + e.color + '"></span>' + esc(e.name) + '</span><span class="ec-score">' + e.score + '</span></div>' +
        '<div class="ec-bar"><i style="width:' + e.score + '%;background:' + e.color + '"></i></div>' +
        '<div class="ec-note">' + (isAr ? ('يظهر في ' + (e.wins || 0) + ' من ' + (scan.totalPrompts || 12) + ' سؤال') : ('Appears in ' + (e.wins || 0) + ' of ' + (scan.totalPrompts || 12) + ' prompts')) + ' · ' + esc(isAr ? (engineNotesAr[e.name] || e.note) : e.note) + '</div>' +
      '</div>'
    )).join('');

    const deltaEl = $('#scoreDelta');
    if (deltaEl) {
      const prev = typeof scan.previousScore === 'number' ? scan.previousScore : score - 6;
      const diff = score - prev;
      deltaEl.textContent = isAr
        ? (diff >= 0 ? '↑ ' : '↓ ') + Math.abs(diff) + ' مقارنة بالفحص السابق (عينة)'
        : (diff >= 0 ? '↑ ' : '↓ ') + Math.abs(diff) + ' vs. last scan (sample)';
    }

    // Prompt table
    $('#promptRows').innerHTML = prompts.slice(0, 6).map((p) => {
      const statusText = p.mentioned
        ? (isAr ? ('مرشح بالمركز #' + p.pos) : ('Mentioned #' + p.pos))
        : (isAr ? 'غير مذكور' : 'Not mentioned');
      const status = p.mentioned
        ? '<span class="hit">' + statusText + '</span>'
        : '<span class="miss">' + statusText + '</span>';
      const trendClass = p.trend === 'up' ? 'up' : p.trend === 'down' ? 'down' : 'flat';
      const arrow = p.trend === 'up' ? '↑' : p.trend === 'down' ? '↓' : '→';
      const compText = Array.isArray(p.competitors) ? p.competitors.join(', ') : (competitors[0] ? competitors[0].name : (isAr ? 'أقوى منافس' : 'Top competitor'));
      return '<tr>' +
        '<td class="q">' + esc(p.q) + '</td>' +
        '<td>' + status + '</td>' +
        '<td class="comp">' + esc(compText) + '</td>' +
        '<td><span class="trend ' + trendClass + '">' + arrow + ' ' + (p.delta || '0') + '</span></td>' +
      '</tr>';
    }).join('');

    // Leaderboard
    const leaders = competitors.concat([{ name: business + (isAr ? ' (أنت)' : ' (you)'), score: score, you: true }]).sort((a, b) => b.score - a.score);
    $('#leaderList').innerHTML = leaders.map((l, i) => (
      '<div class="leader-row' + (l.you ? ' you' : '') + '">' +
        '<span class="lr-rank">' + (i + 1) + '</span>' +
        '<span class="lr-body"><b>' + esc(l.name) + '</b><span class="track"><i style="width:' + l.score + '%"></i></span></span>' +
        '<span class="lr-score">' + l.score + '</span>' +
      '</div>'
    )).join('');

    // Gaps
    $('#gapList').innerHTML = gaps.slice(0, 3).map((g) => {
      const impactLabel = isAr ? (g.impact === 'High' ? 'تأثير مرتفع' : 'تأثير متوسط') : (g.impact + ' impact');
      const effortLabel = isAr ? (g.effort === 'Low' ? 'جهد بسيط' : g.effort === 'Medium' ? 'جهد متوسط' : 'جهد كبير') : (g.effort + ' effort');
      return '<div class="gap-row">' +
        '<div class="gap-icon">' + window.icon(g.icon || 'shield') + '</div>' +
        '<div class="gap-body"><b>' + esc(g.title) + '</b><p>' + esc(g.desc) + '</p>' +
          '<div class="gap-tags"><span class="gap-tag high">' + esc(impactLabel) + '</span><span class="gap-tag">' + esc(effortLabel) + '</span></div>' +
        '</div>' +
      '</div>';
    }).join('');

    // Plan
    $('#planGrid').innerHTML = plan.map((p) => {
      const weekLabel = isAr ? p.week.replace(/Week/g, 'أسبوع').replace(/–/g, ' إلى ') : p.week;
      return '<div class="plan-step"><div class="ps-week">' + esc(weekLabel) + '</div><b>' + esc(p.title) + '</b><p>' + esc(p.desc) + '</p></div>';
    }).join('');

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
      demoPill: 'Interactive demo',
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
      webPlace: 'https://example.com',
      catLabel: 'Category',
      cityLabel: 'City',
      cityPlace: 'e.g. Cairo or Dubai',
      countryLabel: 'Country',
      emailLabel: 'Work email',
      emailPlace: 'you@business.com',
      submitBtn: 'Run my free AI scan',
      fine: 'No card. 12 buyer questions across 5 AI engines. Demo results are simulated; your scan is stored on this demo server only.',
      sampleLink: 'Or see a sample report →',
      whatSee: "What you'll see",
      whatSub: 'A real baseline, not a generic SEO score.',
      sampleScore: 'Sample score',
      sampleStatus: 'Not on the shortlist',
      sampleWon: '2 of 12 prompts won',
      bullet1: 'Which competitors AI names instead of you',
      bullet2: 'The 3 trust gaps costing you the answer',
      bullet3: 'A 90-day plan ranked by impact',
      bullet4: 'A report you can share with your team',
      stat1: 'of consumers ask AI for local recommendations',
      stat2: 'of locations get recommended by ChatGPT',
      asideNote: 'Sources: BrightLocal LCRS 2026, SOCi Local Visibility Index 2026. Demo data is illustrative.',
      scanTitle: 'Asking AI about',
      scanCitySub: 'Running real buyer questions in',
      scanDemoNote: 'This takes a few seconds in the demo.',
      scanFootnote: 'Demo scan · simulated results · no emails sent',
      resEyebrow: 'Free scan report',
      resBadge: 'Not on the shortlist',
      rescanBtn: 'Scan again',
      scoreLabel: 'Shortlist score',
      scoreSummary: 'You appeared in 2 of 12 answers',
      scoreSubText: 'Your top competitor appeared in 9 of 12. AI names 2–4 businesses per answer.',
      questionsTitle: 'The questions that matter',
      promptCountMini: '6 of 12 shown',
      thQ: 'Buyer question',
      thStatus: 'Status',
      thCompetitor: 'Named instead',
      thTrend: 'Trend',
      whoNamesTitle: 'Who AI names instead',
      shareOfVoice: 'Share of voice',
      leaderNote: 'AI names an average of 3.2 businesses per answer. You are in 2 of 12 prompts.',
      answerTitle: 'What the answer looks like',
      acNotMentioned: 'Your business is not mentioned in this answer.',
      gapsTitle: 'Your 3 biggest trust gaps',
      gapsSub: 'Fix these first',
      planTitle: 'Your 90-day shortlist plan',
      planSub: 'Ranked by impact',
      gateTitle: 'Get the full 12-page report',
      gateDesc: 'Includes all 12 prompts, engine-by-engine answers, the full Trust Graph and a prioritized fix plan you can hand to your team.',
      btnEmailMe: 'Email it to me',
      dashBtn: 'Open the full dashboard',
      plansBtn: 'See plans',
      rescanBottom: 'Run another scan',
      resultNote: 'Demo data · AI answers vary between runs. Shortlist reports patterns across multiple prompts, not a guaranteed ranking. Sources: BrightLocal LCRS 2026, SOCi Local Visibility Index 2026.',
      optChooseCat: 'Choose a category',
      optDental: 'Dental / orthodontics',
      optMedSpa: 'Med spa / aesthetics',
      optHome: 'Home services (HVAC, plumbing, roofing)',
      optLaw: 'Law firm',
      optVet: 'Veterinary',
      optAuto: 'Auto repair',
      optOther: 'Other local service',
      optEgypt: 'Egypt',
      optUAE: 'United Arab Emirates',
      optKSA: 'Saudi Arabia',
      optUS: 'United States',
      optUK: 'United Kingdom',
      optCanada: 'Canada',
      optAus: 'Australia',
      optOtherCountry: 'Other',
      hitPrefix: 'Mentioned #',
      missText: 'Not mentioned',
      highImpact: 'High impact',
      medImpact: 'Medium impact',
      lowEffort: 'Low effort',
      medEffort: 'Medium effort',
      highEffort: 'High effort'
    },
    ar: {
      langBtn: 'English',
      demoPill: 'عرض تفاعلي',
      back: 'الرجوع للموقع',
      backLink: 'ar.html',
      eyebrow: 'فحص مجاني للظهور في الذكاء الاصطناعي',
      title: 'هل الذكاء الاصطناعي يرشّح شركتك أو عيادتك؟',
      subtitle: 'اكتب اسم نشاطك وهنسأل أسئلة الشراء الحقيقية اللي مرضاك وعملاؤك بيسألوها — عبر ChatGPT وClaude وGemini وPerplexity وGoogle AI. هتشوف درجتك، مين المنافسين اللي الـ AI بيذكرهم بدالك، وأهم ٣ فجوات تصلحهم الأول.',
      cardTitle: 'ابدأ فحصك المجاني الآن',
      cardSub: '٦٠ ثانية. بدون بطاقة ائتمان. مصمم للأعمال والعيادات المحلية.',
      nameLabel: 'اسم النشاط / العيادة',
      namePlace: 'مثال: عيادة الأمل للأسنان',
      webLabel: 'رابط الموقع الإلكتروني',
      webPlace: 'https://example.com',
      catLabel: 'نوع النشاط أو التخصص',
      cityLabel: 'المدينة أو المنطقة',
      cityPlace: 'مثال: التجمع الخامس، زايد، دبي',
      countryLabel: 'الدولة',
      emailLabel: 'البريد الإلكتروني للعمل',
      emailPlace: 'you@business.com',
      submitBtn: 'ابدأ فحص الذكاء الاصطناعي المجاني',
      fine: 'بدون بطاقة. ١٢ سؤال شراء عبر ٥ محركات ذكاء اصطناعي. النتائج محاكاة للعرض، وبيانات الفحص بتتخزن على سيرفر التجربة فقط.',
      sampleLink: 'أو شوف نموذج تقرير تجريبي ←',
      whatSee: 'إيه اللي هتشوفه في التقرير؟',
      whatSub: 'فحص مبني على بيانات حقيقية وإشارات ثقة، مش مجرد SEO قديم.',
      sampleScore: 'درجة تجريبية',
      sampleStatus: 'لست في القائمة القصيرة بعد',
      sampleWon: 'رابح في ٢ من أصل ١٢ سؤالاً',
      bullet1: 'مين المنافسين اللي الذكاء الاصطناعي بيذكرهم بدالك',
      bullet2: 'أهم ٣ فجوات ثقة بتكلفك الاستبعاد من الإجابة',
      bullet3: 'خطة عمل لـ ٩٠ يوماً مرتبة حسب التأثير والجهد',
      bullet4: 'تقرير كامل ومفصل تقدر تشاركه مع فريقك',
      stat1: 'من العملاء بيسألوا الذكاء الاصطناعي عن أفضل الخدمات القريبة',
      stat2: 'فقط من الشركات بيرشحها ChatGPT بالاسم',
      asideNote: 'المصادر: BrightLocal LCRS 2026، SOCi 2026. البيانات لغرض العرض التجريبي.',
      scanTitle: 'بنسأل الذكاء الاصطناعي عن',
      scanCitySub: 'بنسأل أسئلة الشراء الحقيقية في',
      scanDemoNote: 'العملية بتاخد ثواني في العرض التجريبي.',
      scanFootnote: 'فحص تجريبي · نتائج محاكاة · مفيش إيميلات بتتبعت',
      resEyebrow: 'تقرير الفحص المجاني',
      resBadge: 'لست في القائمة بعد',
      rescanBtn: 'إعادة الفحص',
      scoreLabel: 'درجة الظهور في الذكاء الاصطناعي',
      scoreSummary: 'ظهرت في ٢ فقط من أصل ١٢ إجابة',
      scoreSubText: 'أقرب منافس لك ظهر في ٩ من ١٢. الذكاء الاصطناعي يذكر من ٢ إلى ٤ خيارات في الإجابة.',
      questionsTitle: 'أسئلة الشراء الأكثر أهمية',
      promptCountMini: 'عرض ٦ من أصل ١٢ سؤالاً',
      thQ: 'سؤال المشتري',
      thStatus: 'حالة الظهور',
      thCompetitor: 'المنافس المذكور بدالك',
      thTrend: 'المسار',
      whoNamesTitle: 'مين المنافسين اللي الـ AI بيرشحهم مكانك؟',
      shareOfVoice: 'حصة الظهور',
      leaderNote: 'الذكاء الاصطناعي يذكر متوسط ٣.٢ نشاط لكل سؤال. أنت ظهرت في ٢ فقط.',
      answerTitle: 'شكل إجابة الذكاء الاصطناعي الحقيقية',
      acNotMentioned: 'نشاطك التجاري غير مذكور في هذه الإجابة.',
      gapsTitle: 'أكبر ٣ فجوات ثقة بتكلفك الاستبعاد',
      gapsSub: 'ابدأ بإصلاح دول الأول',
      planTitle: 'خطة الـ ٩٠ يوماً لدخول القائمة الأولى',
      planSub: 'مرتبة حسب التأثير والجهد',
      gateTitle: 'احصل على التقرير الكامل المكون من ١٢ صفحة',
      gateDesc: 'يشمل كل الـ ١٢ سؤالاً، الإجابات لكل محرك، شجرة الثقة الكاملة، وخطة إصلاح جاهزة للتطبيق.',
      btnEmailMe: 'أرسل لي التقرير',
      dashBtn: 'فتح لوحة التحكم الكاملة',
      plansBtn: 'خطط الأسعار',
      rescanBottom: 'إجراء فحص آخر',
      resultNote: 'بيانات تجريبية · إجابات الذكاء الاصطناعي تختلف بحسب السياق. Shortlist يرصد الأنماط العامة وليس تصنيفاً مضموناً.',
      optChooseCat: 'اختر نوع النشاط',
      optDental: 'طب وتجميل الأسنان',
      optMedSpa: 'سبا طبي وتجميل وجلدية',
      optHome: 'خدمات منزلية (تشطيبات، تكييف، صيانة)',
      optLaw: 'مكاتب محاماة واستشارات قانونية',
      optVet: 'عيادات بيطرية',
      optAuto: 'صيانة سيارات',
      optOther: 'نشاط محلي آخر',
      optEgypt: 'مصر',
      optUAE: 'الإمارات العربية المتحدة',
      optKSA: 'المملكة العربية السعودية',
      optUS: 'الولايات المتحدة',
      optUK: 'المملكة المتحدة',
      optCanada: 'كندا',
      optAus: 'أستراليا',
      optOtherCountry: 'دولة أخرى',
      hitPrefix: 'مرشح بالمركز #',
      missText: 'غير مذكور',
      highImpact: 'تأثير مرتفع',
      medImpact: 'تأثير متوسط',
      lowEffort: 'جهد بسيط',
      medEffort: 'جهد متوسط',
      highEffort: 'جهد كبير'
    }
  };

  let currentLang = localStorage.getItem('shortlist_lang') ||
    ((navigator.language || 'en').toLowerCase().startsWith('ar') ? 'ar' : 'en');

  function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('shortlist_lang', lang);
    const t = I18N[lang];
    if (!t) return;

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title = lang === 'ar'
      ? 'فحص مجاني للظهور في الذكاء الاصطناعي — Shortlist'
      : 'Free AI visibility scan — Shortlist';
    const desc = document.querySelector('meta[name="description"]');
    if (desc) {
      desc.setAttribute('content', lang === 'ar'
        ? 'اعرف إذا كان ChatGPT وClaude وGemini وPerplexity وGoogle AI يرشحون نشاطك المحلي — وأهم ٣ فجوات ثقة تمنعك من القائمة.'
        : 'See whether ChatGPT, Claude, Gemini, Perplexity and Google AI recommend your local business — and the three trust gaps keeping you off the shortlist.');
    }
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

    const linkPricing = $('#linkPricing');
    if (linkPricing) {
      linkPricing.href = (lang === 'ar' ? 'ar.html#pricing' : 'index.html#pricing');
    }

    // Apply translations to all data-i18n elements
    $$('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (t[key]) {
        el.textContent = t[key];
      }
    });

    // Placeholders
    const bInput = $('#businessName');
    if (bInput && t.namePlace) bInput.placeholder = t.namePlace;
    const wInput = $('#website');
    if (wInput && t.webPlace) wInput.placeholder = t.webPlace;
    const cInput = $('#city');
    if (cInput && t.cityPlace) cInput.placeholder = t.cityPlace;
    const eInput = $('#email');
    if (eInput && t.emailPlace) eInput.placeholder = t.emailPlace;
    const repInput = $('#reportEmail');
    if (repInput && t.emailPlace) repInput.placeholder = t.emailPlace;

    // Translate category select options
    const catSelect = $('#category');
    if (catSelect) {
      const catOpts = {
        '': t.optChooseCat,
        'Dental': t.optDental,
        'Med spa': t.optMedSpa,
        'Home services': t.optHome,
        'Law firm': t.optLaw,
        'Veterinary': t.optVet,
        'Auto repair': t.optAuto,
        'Other': t.optOther
      };
      Array.from(catSelect.options).forEach(opt => {
        if (catOpts[opt.value]) opt.textContent = catOpts[opt.value];
      });
    }

    // Translate country select options
    const countrySelect = $('#country');
    if (countrySelect) {
      const countryOpts = {
        'Egypt': t.optEgypt,
        'UAE': t.optUAE,
        'Saudi Arabia': t.optKSA,
        'US': t.optUS,
        'UK': t.optUK,
        'Canada': t.optCanada,
        'Australia': t.optAus,
        'Other': t.optOtherCountry
      };
      Array.from(countrySelect.options).forEach(opt => {
        if (countryOpts[opt.value]) opt.textContent = countryOpts[opt.value];
      });
    }

    // Scan step text update
    const steps = $$('.scan-step');
    const stepEn = [
      'Finding the questions buyers ask',
      'Asking ChatGPT',
      'Asking Claude',
      'Asking Gemini',
      'Asking Perplexity',
      'Asking Google AI',
      'Auditing trust signals'
    ];
    const stepAr = [
      'تحديد أسئلة الشراء الحقيقية للعملاء',
      'سؤال ChatGPT عن أفضل مقدم خدمة',
      'سؤال Claude وتحليل الكيانات',
      'سؤال Gemini واستخراج إشارات الخرائط',
      'سؤال Perplexity وتحليل المصادر',
      'سؤال Google AI Overviews',
      'فحص إشارات الثقة والـ Schema المهيكلة'
    ];
    steps.forEach((s, idx) => {
      const st = s.querySelector('.st');
      const stHtml = st ? st.outerHTML : '<span class="st"></span>';
      s.innerHTML = stHtml + ' ' + (lang === 'ar' ? stepAr[idx] : stepEn[idx]);
    });

    // If results are currently showing, re-render them with the current language
    if (currentScanData && !resultsView.hidden) {
      renderResults(currentScanData);
    }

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

  window.hydrateIcons();
})();
