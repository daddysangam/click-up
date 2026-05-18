// ══════════════════════════════════════════════════════════════
//  InboxAgency — Application Logic v2
//  Requires: config.js (SITE_CONFIG)
// ══════════════════════════════════════════════════════════════

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    setupPageTransition();
    setupNav();
    setupMobileMenu();
    setupScrollAnimations();
    setupBookingLinks();

    if (document.getElementById('revBadge')) {
      setupRevenueBadge();
      setupCtaTracking();
      setupRevenueSectionSpikes();
    }

    setupExitIntent();
    setupCardTilt();
    setupParallaxFloaters();
    setupDashboardCounters();
    setupChartAnimation();
  }

  // ── PAGE TRANSITION ──────────────────────────────────────────
  function setupPageTransition() {
    // Fade out on navigation
    document.querySelectorAll('a[href^="/"]').forEach(a => {
      a.addEventListener('click', e => {
        const href = a.getAttribute('href');
        if (!href || a.target === '_blank') return;
        e.preventDefault();
        document.body.classList.add('page-out');
        setTimeout(() => { window.location.href = href; }, 280);
      });
    });
  }

  // ── BOOKING LINKS ─────────────────────────────────────────────
  function setupBookingLinks() {
    document.querySelectorAll('[data-book]').forEach(el => {
      el.addEventListener('click', () => window.open(SITE_CONFIG.bookingUrl, '_blank'));
    });
  }

  // ── NAVBAR ───────────────────────────────────────────────────
  function setupNav() {
    const nav = document.querySelector('.nav');
    if (!nav) return;
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 30);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Active link
    const path = window.location.pathname.replace(/\/$/, '') || '/';
    document.querySelectorAll('.nav-links a, .nav-mobile a').forEach(a => {
      const href = (a.getAttribute('href') || '').replace(/\/$/, '') || '/';
      if (href === path) a.classList.add('active');
    });
  }

  function setupMobileMenu() {
    const btn = document.querySelector('.nav-hamburger');
    const menu = document.querySelector('.nav-mobile');
    if (!btn || !menu) return;
    btn.addEventListener('click', () => menu.classList.toggle('open'));
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));
  }

  // ── SCROLL ANIMATIONS ──────────────────────────────────────────
  function setupScrollAnimations() {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in-view');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -48px 0px' });

    document.querySelectorAll('.anim-up,.anim-left,.anim-right,.anim-scale')
      .forEach(el => obs.observe(el));
  }

  // ══════════════════════════════════════════════════════════════
  //  REVENUE COUNTER
  // ══════════════════════════════════════════════════════════════

  const rcfg = SITE_CONFIG.revenue;
  const sessionStart = Date.now();
  let displayed = 0;
  let dropPenalty = 0;
  let dropStart = 0;
  let spikeBonus = 0;
  let spikeStart = 0;

  // Shares of total for breakdown
  const shares = { cart: 0.22, flows: 0.46, repeat: 0.32 };

  function computeTarget() {
    const scrollable = Math.max(1, document.body.scrollHeight - window.innerHeight);
    const scrollPct  = Math.min(1, window.scrollY / scrollable);
    const elapsed    = (Date.now() - sessionStart) / 1000;

    let base = scrollPct * 100 * rcfg.revenuePerScrollPct + elapsed * rcfg.revenuePerSecond;

    // Active drop
    if (dropPenalty > 0 && dropStart > 0) {
      const t = (Date.now() - dropStart) / rcfg.dropDuration;
      if (t >= 1) { dropPenalty = 0; dropStart = 0; }
      else {
        const wave = t < 0.25 ? t / 0.25 : 1 - (t - 0.25) / 0.75;
        base -= dropPenalty * wave;
      }
    }

    // Active spike bonus (fades in 0.8s, fades out over remaining)
    if (spikeBonus > 0 && spikeStart > 0) {
      const st = (Date.now() - spikeStart) / 4000; // spike lasts 4s
      if (st >= 1) { spikeBonus = 0; spikeStart = 0; }
      else {
        const wave = st < 0.2 ? st / 0.2 : 1 - (st - 0.2) / 0.8;
        base += spikeBonus * wave;
      }
    }

    return Math.min(rcfg.maxRevenue, Math.max(0, base));
  }

  function fmt(v) { return '$' + Math.round(v).toLocaleString('en-US'); }

  function revTick() {
    const target = computeTarget();
    displayed += (target - displayed) * 0.042;

    const valEl = document.getElementById('revValue');
    const barEl = document.getElementById('revBar');
    const badge = document.getElementById('revBadge');
    const mval  = document.getElementById('revMobileValue');

    if (valEl) valEl.textContent = fmt(displayed);
    if (mval)  mval.textContent  = fmt(displayed);
    if (barEl) barEl.style.width = Math.min(100, (displayed / rcfg.maxRevenue) * 100) + '%';

    if (badge) {
      badge.classList.toggle('drop', dropPenalty > 0 && (Date.now() - dropStart) < rcfg.dropDuration * 0.3);
      badge.classList.toggle('spike', spikeBonus > 0 && (Date.now() - spikeStart) < 1200);
    }

    // Update breakdown
    const d = displayed;
    setEl('revCart',   fmt(d * shares.cart));
    setEl('revFlows',  fmt(d * shares.flows));
    setEl('revRepeat', fmt(d * shares.repeat));

    requestAnimationFrame(revTick);
  }

  function setEl(id, val) { const el = document.getElementById(id); if (el) el.textContent = val; }

  function setupRevenueBadge() {
    requestAnimationFrame(revTick);
  }

  function triggerDrop() {
    dropPenalty = rcfg.dropAmount;
    dropStart   = Date.now();
  }

  function triggerSpike(amount) {
    spikeBonus = amount || 4800;
    spikeStart = Date.now();
  }

  window._triggerRevDrop  = triggerDrop;
  window._triggerRevSpike = triggerSpike;

  // ── REVENUE SECTION SPIKES ─────────────────────────────────────
  // Spike when key revenue-moment sections enter view
  function setupRevenueSectionSpikes() {
    const spikes = {
      'cart':        5200,
      'repeat':      3800,
      'winback':     2900,
      'segmentation':3400,
    };
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const id = e.target.id;
          if (spikes[id]) { triggerSpike(spikes[id]); obs.unobserve(e.target); }
        }
      });
    }, { threshold: 0.25 });
    Object.keys(spikes).forEach(id => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
  }

  // ══════════════════════════════════════════════════════════════
  //  CTA SKIP POPUP
  // ══════════════════════════════════════════════════════════════

  let lastCtaPopup = 0;
  const ctaCfg = SITE_CONFIG.ctaSkip;

  function showCtaSkipPopup() {
    if (Date.now() - lastCtaPopup < ctaCfg.cooldownSeconds * 1000) return;
    lastCtaPopup = Date.now();
    triggerDrop();

    const overlay = document.getElementById('ctaSkipOverlay');
    if (!overlay) return;
    populatePopup(overlay, ctaCfg.headline, ctaCfg.body, ctaCfg.ctaLabel);
    overlay.classList.add('open');
    setTimeout(() => overlay.classList.remove('open'), 9000);
  }

  function setupCtaTracking() {
    wireOverlay('ctaSkipOverlay');

    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting && e.boundingClientRect.top < 0) {
          if (!e.target.dataset.clicked) showCtaSkipPopup();
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0 });

    document.querySelectorAll('.cta-tracked').forEach(btn => {
      btn.addEventListener('click', () => { btn.dataset.clicked = '1'; });
      // Skip fixed nav buttons (they never leave viewport)
      if (getComputedStyle(btn.closest?.('.nav') || btn).position !== 'fixed') {
        obs.observe(btn);
      }
    });
    // Observe content CTAs explicitly
    document.querySelectorAll('section .cta-tracked').forEach(btn => obs.observe(btn));
  }

  // ══════════════════════════════════════════════════════════════
  //  EXIT INTENT
  // ══════════════════════════════════════════════════════════════

  let exitShown = !!sessionStorage.getItem('exitShown');
  const eiCfg = SITE_CONFIG.exitIntent;

  function showExitIntent() {
    if (exitShown) return;
    exitShown = true;
    sessionStorage.setItem('exitShown', '1');
    const overlay = document.getElementById('exitIntentOverlay');
    if (!overlay) return;
    populateExitPopup(overlay);
    overlay.classList.add('open');
  }

  function setupExitIntent() {
    if (exitShown) return;

    // Desktop: cursor moves above viewport
    document.addEventListener('mouseleave', e => {
      if (e.clientY < 18 && !exitShown) showExitIntent();
    });

    // Mobile: fast upward scroll near top
    let lastY = window.scrollY, lastT = Date.now();
    window.addEventListener('scroll', () => {
      const now = Date.now(), dy = window.scrollY - lastY, dt = now - lastT;
      if (dy / dt < -1.4 && window.scrollY < 280 && !exitShown) showExitIntent();
      lastY = window.scrollY; lastT = now;
    }, { passive: true });

    // Tab hidden
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && !exitShown) showExitIntent();
    });

    wireOverlay('exitIntentOverlay');
  }

  // ── Popup helpers ─────────────────────────────────────────────
  function populatePopup(overlay, headline, body, cta) {
    setText(overlay, '.popup-headline', headline);
    setText(overlay, '.popup-body', body);
    setText(overlay, '.popup-cta', cta);
  }

  function populateExitPopup(overlay) {
    setText(overlay, '.popup-headline', eiCfg.headline);
    setText(overlay, '.popup-body', eiCfg.body);
    setText(overlay, '.popup-cta', eiCfg.ctaLabel);
    setText(overlay, '.popup-dismiss', eiCfg.dismissLabel);
  }

  function setText(root, sel, val) {
    const el = root.querySelector(sel);
    if (el) el.textContent = val;
  }

  function wireOverlay(id) {
    const overlay = document.getElementById(id);
    if (!overlay) return;
    overlay.querySelector('.popup-close')?.addEventListener('click', () => overlay.classList.remove('open'));
    overlay.querySelector('.popup-cta')?.addEventListener('click', () => {
      overlay.classList.remove('open');
      window.open(SITE_CONFIG.bookingUrl, '_blank');
    });
    overlay.querySelector('.popup-dismiss')?.addEventListener('click', () => overlay.classList.remove('open'));
    overlay.addEventListener('click', e => { if (e.target === overlay) overlay.classList.remove('open'); });
  }

  // ══════════════════════════════════════════════════════════════
  //  CARD TILT (3D micro-interaction)
  // ══════════════════════════════════════════════════════════════

  function setupCardTilt() {
    const isMobile = window.matchMedia('(max-width: 900px)').matches;
    if (isMobile) return;

    document.querySelectorAll('.card, .camp-card, .segment-card, .proc-detail, .why-big-card').forEach(card => {
      card.style.transformStyle = 'preserve-3d';
      card.style.willChange = 'transform';

      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width  - 0.5; // -0.5 to 0.5
        const y = (e.clientY - r.top)  / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateZ(6px)`;
        card.style.transition = 'transform 0.08s linear';
      });

      card.addEventListener('mouseleave', () => {
        card.style.transition = 'transform 0.5s cubic-bezier(0.34,1.56,0.64,1)';
        card.style.transform = '';
      });
    });
  }

  // ══════════════════════════════════════════════════════════════
  //  PARALLAX FLOATING CARDS
  // ══════════════════════════════════════════════════════════════

  function setupParallaxFloaters() {
    const floaters = document.querySelectorAll('.fc');
    if (!floaters.length) return;

    const speeds = [0.05, 0.08, 0.04];
    let ticking = false;

    window.addEventListener('scroll', () => {
      if (ticking) return;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        floaters.forEach((el, i) => {
          const s = speeds[i] || 0.05;
          const baseTransform = el.style.animation ? '' : '';
          el.style.setProperty('--parallax-y', `${y * s}px`);
        });
        ticking = false;
      });
      ticking = true;
    }, { passive: true });
  }

  // ══════════════════════════════════════════════════════════════
  //  DASHBOARD METRIC COUNT-UP
  // ══════════════════════════════════════════════════════════════

  function setupDashboardCounters() {
    const metrics = document.querySelectorAll('[data-count]');
    if (!metrics.length) return;

    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const target = parseFloat(el.dataset.count.replace(/[^0-9.]/g, ''));
        const prefix = el.dataset.count.startsWith('$') ? '$' : '';
        const suffix = el.dataset.count.endsWith('%') ? '%' : '';
        countUp(el, 0, target, 1800, prefix, suffix);
        obs.unobserve(el);
      });
    }, { threshold: 0.5 });

    metrics.forEach(el => obs.observe(el));
  }

  function countUp(el, from, to, dur, prefix, suffix) {
    const start = performance.now();
    const run = now => {
      const t = Math.min((now - start) / dur, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      const val = from + (to - from) * ease;
      el.textContent = prefix + (Number.isInteger(to) ? Math.round(val).toLocaleString() : val.toFixed(1)) + suffix;
      if (t < 1) requestAnimationFrame(run);
      else el.style.animation = 'count-up-flash .4s ease';
    };
    requestAnimationFrame(run);
  }

  // ══════════════════════════════════════════════════════════════
  //  SVG CHART LINE ANIMATION
  // ══════════════════════════════════════════════════════════════

  function setupChartAnimation() {
    const paths = document.querySelectorAll('.chart-path-animated');
    if (!paths.length) return;

    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('draw');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.3 });

    paths.forEach(p => obs.observe(p));
  }

})();
