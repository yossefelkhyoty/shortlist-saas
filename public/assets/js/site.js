/* Shortlist — landing interactions */
(function () {
  'use strict';

  // Sticky nav state
  const nav = document.getElementById('nav');
  const onScroll = () => {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 8);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('mobileMenu');
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.innerHTML = open ? window.icon('x') : window.icon('menu');
    });
    menu.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.innerHTML = window.icon('menu');
      });
    });
  }

  // FAQ accordion
  document.querySelectorAll('.faq-item').forEach((item) => {
    const btn = item.querySelector('.faq-q');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach((other) => {
        if (other !== item) {
          other.classList.remove('open');
          const q = other.querySelector('.faq-q');
          if (q) q.setAttribute('aria-expanded', 'false');
        }
      });
      item.classList.toggle('open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  // Scroll reveal
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }

  // Billing toggle
  const billingButtons = document.querySelectorAll('[data-billing]');
  const priceNums = document.querySelectorAll('.price-amount .num');
  billingButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      billingButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const mode = btn.dataset.billing;
      priceNums.forEach((num) => {
        const value = num.dataset[mode];
        if (value !== undefined) {
          num.textContent = value;
          num.animate(
            [{ opacity: 0.2, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0)' }],
            { duration: 260, easing: 'ease-out' }
          );
        }
      });
      document.querySelectorAll('.price-amount .per').forEach((per) => {
        if (per.textContent.trim() === 'forever') return;
        per.textContent = mode === 'annual' ? '/ mo billed yearly' : '/ month';
      });
    });
  });

  // Pilot form (demo)
  const pilotForm = document.getElementById('pilotForm');
  if (pilotForm) {
    pilotForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const business = document.getElementById('pilotBusiness');
      const website = document.getElementById('pilotWebsite');
      const email = document.getElementById('pilotEmail');
      if (!business.value.trim() || !website.value.trim() || !email.value.trim()) return;
      const card = pilotForm.closest('.pilot-card');
      card.innerHTML =
        '<div style="text-align:center;padding:26px 6px 10px">' +
        '<div style="width:58px;height:58px;border-radius:50%;background:var(--mint-soft);color:var(--green);display:grid;place-items:center;margin:0 auto 18px">' +
        window.icon('check') +
        '</div>' +
        '<h3 style="margin-bottom:8px">You’re on the shortlist.</h3>' +
        '<p style="margin-bottom:18px">This is a demo form, so nothing was sent. In the real product you’d get your scan and a first fix plan within 24 hours.</p>' +
        '<a class="btn btn-dark btn-block" href="audit.html">Try the free scan instead ' + window.icon('arrow-right') + '</a>' +
        '<div class="fine">Prototype · sample data</div>' +
        '</div>';
      window.hydrateIcons(card);
    });
  }

  // Add scroll margin to anchors under sticky nav
  document.querySelectorAll('section[id], div[id]').forEach((el) => {
    el.style.scrollMarginTop = '92px';
  });
})();
