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

  // Add icons to the initial view
  window.hydrateIcons();
})();
