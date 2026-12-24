(() => {
  'use strict';

  // Theme switcher
  const btn = document.getElementById('theme-toggle');
  let redrawCanvas = () => {};

  function syncTheme() {
    const t = document.documentElement.getAttribute('data-theme') || 'dark';
    if (btn) btn.textContent = t === 'dark' ? 'Light' : 'Dark';
  }
  syncTheme();
  if (btn) {
    btn.addEventListener('click', () => {
      const next = (document.documentElement.getAttribute('data-theme') || 'dark') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('orbit-theme', next); } catch (_) {}
      syncTheme();
      redrawCanvas();
    });
  }

  // Subtle architectural orbital canvas in hero — pauses on hidden tab, offscreen, or reduced motion
  const canvas = document.getElementById('orbit-canvas');
  const heroSection = document.querySelector('.hero');
  const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  const reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  if (ctx) {
    let w = 0;
    let h = 0;
    let rafId = 0;
    let heroVisible = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const t0 = performance.now();

    function isReducedMotion() {
      return !!(reducedMotionQuery && reducedMotionQuery.matches);
    }

    function renderFrame(now) {
      const dt = (now - t0) * 0.00022;
      ctx.clearRect(0, 0, w, h);
      const dark = (document.documentElement.getAttribute('data-theme') || 'dark') === 'dark';
      const cx = w * 0.5;
      const cy = h * 0.44;
      const base = Math.min(w, h) * 0.34;
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(dt * (i % 2 ? -0.7 : 0.9) + i * 0.9);
        ctx.scale(1.45, 0.52);
        ctx.beginPath();
        ctx.arc(0, 0, base * (0.72 + i * 0.24), 0, Math.PI * 2);
        ctx.strokeStyle = dark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)';
        ctx.lineWidth = 1;
        ctx.stroke();
        const ang = dt * (2.4 - i * 0.55) + i * 2.1;
        const sx = Math.cos(ang) * base * (0.72 + i * 0.24);
        const sy = Math.sin(ang) * base * (0.72 + i * 0.24);
        ctx.beginPath();
        ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = i === 0 ? '#30d158' : (i === 1 ? '#2997ff' : (dark ? '#f5f5f7' : '#1d1d1f'));
        ctx.fill();
        ctx.restore();
      }
    }

    function stopCanvas() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    function loop(now) {
      rafId = 0;
      if (document.hidden || !heroVisible || isReducedMotion()) return;
      renderFrame(now);
      rafId = requestAnimationFrame(loop);
    }

    function syncCanvasLoop() {
      if (document.hidden || !heroVisible || isReducedMotion()) {
        stopCanvas();
        if (isReducedMotion() && !document.hidden) renderFrame(t0);
        return;
      }
      if (!rafId) rafId = requestAnimationFrame(loop);
    }

    function resize() {
      w = canvas.offsetWidth;
      h = canvas.offsetHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderFrame(isReducedMotion() ? t0 : performance.now());
    }

    redrawCanvas = () => {
      if (isReducedMotion()) renderFrame(t0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', syncCanvasLoop);
    if (reducedMotionQuery && reducedMotionQuery.addEventListener) {
      reducedMotionQuery.addEventListener('change', syncCanvasLoop);
    }
    if (heroSection && 'IntersectionObserver' in window) {
      const heroObserver = new IntersectionObserver((entries) => {
        heroVisible = entries[0] ? entries[0].isIntersecting : true;
        syncCanvasLoop();
      }, { threshold: 0.01 });
      heroObserver.observe(heroSection);
    }
    syncCanvasLoop();
  }

  // Scroll reveals + benchmark bar animations
  let benchAnimated = false;
  let currentMetric = 'tg';

  function updateBars() {
    const rows = document.querySelectorAll('.b-row');
    const maxVal = currentMetric === 'tg' ? 64.8 : 1816;
    rows.forEach((r) => {
      const v = parseFloat(r.getAttribute('data-' + currentMetric));
      const pct = Math.max(4, Math.min(100, (v / maxVal) * 100));
      r.querySelector('.b-fill').style.width = pct.toFixed(1) + '%';
      r.querySelector('.b-val').textContent = (currentMetric === 'pp' ? Math.round(v).toLocaleString() : v.toFixed(1)) + ' tok/s';
    });
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          if (e.target.id === 'bench-list' && !benchAnimated) {
            benchAnimated = true;
            updateBars();
          }
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.14 });
    document.querySelectorAll('.reveal').forEach((el) => { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach((el) => { el.classList.add('in'); });
    updateBars();
  }

  document.querySelectorAll('.seg-btn').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.seg-btn').forEach((x) => { x.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      currentMetric = b.getAttribute('data-metric');
      updateBars();
    });
  });

  // Interactive phone stage (Orbit v3.1 scenarios)
  const scenarios = {
    lockscreen: {
      route: 'HEXAGON NPU · +67ms', cloud: false,
      user: 'Set a 5 minute timer for pasta',
      meta: 'Qwen3.5-2B · 30.3 tok/s · Bluetooth mic',
      reply: 'Pasta timer set for 5 minutes. Confirmed over Bluetooth audio.',
      tool: 'set_timer(300s, "Pasta")'
    },
    research: {
      route: 'WEB + JINA + FIRECRAWL', cloud: true,
      user: 'Summarize the latest Snapdragon NPU release notes',
      meta: 'Web Search → Jina Reader → MEMORY.md',
      reply: 'Fetched the release changelog via Jina Reader, extracted the HTP v75 throughput notes, and saved key facts to MEMORY.md.',
      tool: 'web_search → jina_read → memory_write'
    },
    cron: {
      route: 'ALARMMANAGER CRON', cloud: false,
      user: 'Every weekday at 7:30 AM, check traffic and read my brief',
      meta: 'SKILL.md · AlarmManager · 0% screen-off drain',
      reply: 'Scheduled exact AlarmManager cron job weekday_morning_brief using your commute SKILL.md playbook.',
      tool: 'schedule_cron("30 7 * * 1-5", "commute_brief")'
    },
    termux: {
      route: 'TERMUX CLI BRIDGE', cloud: true,
      user: 'Run my repo tests in Termux and summarize failures',
      meta: 'Subscription CLI Bridge · Keystore AES-256-GCM',
      reply: 'Bridged into Termux via authenticated CLI session: 42/43 tests passed; 1 timeout in sync_worker.py:118.',
      tool: 'termux_exec("pytest -q")'
    }
  };

  const phBody = document.getElementById('ph-body');
  const phRoute = document.getElementById('ph-route');

  function renderScenario(key) {
    const s = scenarios[key];
    if (!s || !phBody || !phRoute) return;
    phRoute.textContent = s.route;
    phRoute.className = 'phone-route' + (s.cloud ? ' cloud' : '');
    phBody.replaceChildren();

    const u = document.createElement('div');
    u.className = 'bubble-u';
    u.textContent = s.user;
    phBody.appendChild(u);

    const a = document.createElement('div');
    a.className = 'bubble-a';
    const h = document.createElement('div');
    h.className = 'bubble-head';
    h.textContent = s.meta;
    a.appendChild(h);
    const p = document.createElement('div');
    p.textContent = s.reply;
    a.appendChild(p);
    if (s.tool) {
      const tc = document.createElement('div');
      tc.className = 'tool-chip';
      tc.textContent = '⚡ ' + s.tool;
      a.appendChild(tc);
    }
    phBody.appendChild(a);
  }

  renderScenario('lockscreen');
  document.querySelectorAll('.scenario-btn').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.scenario-btn').forEach((x) => { x.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      renderScenario(b.getAttribute('data-sc'));
    });
  });
})();
