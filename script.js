// Mikey CCM — Preloader, Kinetic Text, Counters, Cursor & Filters
(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const curtain = document.querySelector('.intro-curtain');
  const pctEl = document.getElementById('intro-pct');
  const barEl = document.getElementById('intro-bar');

  function finishIntro() {
    document.body.classList.remove('is-loading');
    document.body.classList.add('is-ready');
    if (curtain) {
      curtain.classList.add('is-done');
      setTimeout(() => curtain.remove(), 1000);
    }
  }

  // 1. Opening Curtain Progress Counter (0 -> 100%)
  if (curtain && !reducedMotion) {
    let progress = 0;
    const duration = 1750;
    const start = performance.now();

    function tick(now) {
      const elapsed = now - start;
      const t = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      progress = Math.round(eased * 100);
      if (pctEl) pctEl.textContent = String(progress);
      if (barEl) barEl.style.width = `${progress}%`;

      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        setTimeout(finishIntro, 180);
      }
    }
    requestAnimationFrame(tick);
  } else {
    finishIntro();
  }

  // 2. Scroll Progress Bar
  const scrollBar = document.querySelector('.scroll-progress');
  window.addEventListener('scroll', () => {
    if (!scrollBar) return;
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docH > 0 ? (window.scrollY / docH) * 100 : 0;
    scrollBar.style.width = `${pct}%`;
  }, { passive: true });

  // 3. Custom Magnetic Ring Cursor
  const ring = document.querySelector('.cursor-ring');
  const dot = document.querySelector('.cursor-dot');
  if (ring && dot && !reducedMotion && window.matchMedia('(pointer: fine)').matches) {
    let mx = -100, my = -100, rx = -100, ry = -100;

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      ring.style.opacity = '1';
      dot.style.opacity = '1';
      dot.style.left = `${mx}px`;
      dot.style.top = `${my}px`;
    }, { passive: true });

    function follow() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.left = `${rx}px`;
      ring.style.top = `${ry}px`;
      requestAnimationFrame(follow);
    }
    requestAnimationFrame(follow);

    const interactive = document.querySelectorAll('a, button, summary, article');
    interactive.forEach((el) => {
      el.addEventListener('mouseenter', () => ring.classList.add('is-active'));
      el.addEventListener('mouseleave', () => ring.classList.remove('is-active'));
    });
  }

  // 4. Portrait subtle 3D tilt on hover
  const portrait = document.querySelector('.portrait');
  if (portrait && !reducedMotion) {
    portrait.addEventListener('mousemove', (e) => {
      const rect = portrait.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      portrait.style.transform = `rotate(${3 + x * 4}deg) rotateX(${-y * 6}deg) rotateY(${x * 6}deg) scale(1.02)`;
    });
    portrait.addEventListener('mouseleave', () => {
      portrait.style.transform = 'rotate(3deg) scale(1)';
    });
  }

  // 5. Scroll Reveal Observer
  const revealEls = document.querySelectorAll('[data-reveal]');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const delay = entry.target.dataset.delay || '0';
        entry.target.style.transitionDelay = `${delay}ms`;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealEls.forEach((el) => revealObserver.observe(el));

  // 6. Animated Count-up Numbers
  const statNums = document.querySelectorAll('[data-count]');
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const decimals = el.dataset.decimals ? parseInt(el.dataset.decimals, 10) : 0;
      const dur = 1200;
      const start = performance.now();

      function step(now) {
        const t = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = target * eased;
        el.textContent = val.toLocaleString('en-US', {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals
        }) + suffix;
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
      countObserver.unobserve(el);
    });
  }, { threshold: 0.4 });

  statNums.forEach((el) => countObserver.observe(el));

  // 7. Roster Filters
  const filters = document.querySelectorAll('.filters button');
  for (const button of filters) {
    button.addEventListener('click', () => {
      for (const item of filters) item.setAttribute('aria-pressed', String(item === button));
      const filterVal = button.dataset.filter;
      for (const card of document.querySelectorAll('[data-status]')) {
        card.hidden = filterVal !== 'All' && filterVal !== card.dataset.status;
      }
    });
  }

  // 8. Discord DM links — copy username & show toast while opening Discord
  const toastEl = document.getElementById('discord-toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 3600);
  }

  document.querySelectorAll('[data-discord]').forEach((link) => {
    link.addEventListener('click', () => {
      const handle = link.dataset.discord || 'amthe_mikey';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(handle).then(() => {
          showToast(`Copied Discord username "${handle}" — opening Discord…`);
        }).catch(() => {
          showToast(`Discord username: ${handle} — opening Discord…`);
        });
      } else {
        showToast(`Discord username: ${handle} — opening Discord…`);
      }
    });
  });
})();
