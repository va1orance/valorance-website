(() => {
  'use strict';

  // Theme switcher
  const btn = document.getElementById('theme-toggle');

  function syncTheme() {
    const t = document.documentElement.getAttribute('data-theme') || 'dark';
    if (btn) btn.textContent = t === 'dark' ? 'Light' : 'Dark';
  }
  syncTheme();
  if (btn) {
    btn.addEventListener('click', () => {
      const next = (document.documentElement.getAttribute('data-theme') || 'dark') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('valenora-theme', next); } catch (_) {}
      syncTheme();
    });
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

  // Interactive phone stage (Valenora v3.1 scenarios)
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

    const receipt = document.createElement('div');
    receipt.className = 'receipt ' + key;
    const title = document.createElement('strong');
    const detail = document.createElement('span');
    [title.textContent, detail.textContent] = {
      lockscreen: ['05:00', 'Pasta · Timer started'],
      research: ['Notes saved', 'Snapdragon NPU · Release notes'],
      cron: ['07:30', 'Morning brief · Mon – Fri'],
      termux: ['42 / 43 passed', '1 timeout · sync_worker.py'],
    }[key];
    receipt.append(title,detail);
    phBody.appendChild(receipt);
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
