const root = document.documentElement;

// Theme toggle
const themeBtn = document.querySelector('#theme');
themeBtn.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('vista-theme', root.dataset.theme); } catch {}
});

// Adaptive accent switcher (re-themes both page and live Vista canvas)
const swatches = document.querySelectorAll('.swatch');
for (const sw of swatches) {
  sw.addEventListener('click', () => {
    root.dataset.accent = sw.dataset.accent;
    for (const s of swatches) s.setAttribute('aria-pressed', String(s === sw));
  });
}

// Live clock in Vista canvas
const clockEl = document.querySelector('#v-clock');
function tickClock() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  clockEl.textContent = `${h}:${m}`;
}
tickClock();
setInterval(tickClock, 15000);

// Interactive 7-day curved week rail
const dayEvents = [
  ['Monday, Dec 29', 'Design Review · 14:00', 'Valorance Vista v1.0 release'],
  ['Tuesday, Dec 30', 'Lab Sync · 11:00', 'Sequence alignment & notes'],
  ['Wednesday, Dec 31', 'New Year Dinner · 19:30', 'Downtown · 4 guests'],
  ['Thursday, Jan 1', 'Quiet Day · All day', 'No scheduled meetings'],
  ['Friday, Jan 2', 'Homelab Check · 16:00', 'Immich & WireGuard audit'],
  ['Saturday, Jan 3', 'Photo Walk · 10:30', 'Coastal trail · 35mm'],
  ['Sunday, Jan 4', 'Weekly Reset · 18:00', 'Plan upcoming week']
];
const dateEl = document.querySelector('#v-date');
const agendaEl = document.querySelector('#v-agenda');
const dayBtns = document.querySelectorAll('.v-day');
for (const btn of dayBtns) {
  btn.addEventListener('click', () => {
    const idx = Number(btn.dataset.i);
    for (const b of dayBtns) b.setAttribute('aria-pressed', String(b === btn));
    const [dateLabel, title, sub] = dayEvents[idx];
    dateEl.textContent = dateLabel;
    agendaEl.textContent = '';
    const ev = document.createElement('div');
    ev.className = 'v-event';
    const bar = document.createElement('i');
    bar.className = 'v-bar';
    const copy = document.createElement('div');
    const st = document.createElement('strong');
    st.textContent = title;
    const sp = document.createElement('span');
    sp.textContent = sub;
    copy.append(st, sp);
    ev.append(bar, copy);
    agendaEl.append(ev);
  });
}

// Interactive Lawnchair-style widget resize on Tasks + Half/Full toggle on Inbox
const tasksPanel = document.querySelector('#panel-tasks');
const tasksBody = document.querySelector('#tasks-body');
const tasksSizeBtn = document.querySelector('#tasks-size-btn');
const tasksDone = document.querySelector('#tasks-done');
const bottomHandle = document.querySelector('#handle-bottom');
const sideHandle = document.querySelector('#handle-side');

let curH = 138;
function updateSizeReadout() {
  const isHalf = tasksPanel.dataset.span === '1';
  tasksSizeBtn.textContent = `${isHalf ? 'Half' : 'Full'} · ${Math.round(curH)}dp`;
}
tasksDone.addEventListener('click', () => {
  const on = tasksPanel.classList.toggle('is-resizing');
  tasksDone.textContent = on ? '✓' : '···';
});
tasksSizeBtn.addEventListener('click', () => {
  tasksPanel.dataset.span = tasksPanel.dataset.span === '1' ? '2' : '1';
  updateSizeReadout();
});
document.querySelector('[data-toggle-span="panel-inbox"]').addEventListener('click', () => {
  const p = document.querySelector('#panel-inbox');
  p.dataset.span = p.dataset.span === '1' ? '2' : '1';
});

// Drag bottom handle vertically
bottomHandle.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  bottomHandle.setPointerCapture(e.pointerId);
  const startY = e.clientY;
  const startH = curH;
  const onMove = (ev) => {
    curH = Math.max(92, Math.min(250, startH + (ev.clientY - startY)));
    tasksBody.style.height = `${Math.round(curH)}px`;
    updateSizeReadout();
  };
  const onUp = () => {
    bottomHandle.removeEventListener('pointermove', onMove);
    bottomHandle.removeEventListener('pointerup', onUp);
    bottomHandle.removeEventListener('pointercancel', onUp);
  };
  bottomHandle.addEventListener('pointermove', onMove);
  bottomHandle.addEventListener('pointerup', onUp);
  bottomHandle.addEventListener('pointercancel', onUp);
});

// Drag side handle horizontally to snap Half <-> Full
sideHandle.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  sideHandle.setPointerCapture(e.pointerId);
  const startX = e.clientX;
  let snapped = false;
  const onMove = (ev) => {
    if (snapped) return;
    const dx = ev.clientX - startX;
    if (tasksPanel.dataset.span === '1' && dx > 28) {
      tasksPanel.dataset.span = '2';
      snapped = true;
      updateSizeReadout();
    } else if (tasksPanel.dataset.span === '2' && dx < -28) {
      tasksPanel.dataset.span = '1';
      snapped = true;
      updateSizeReadout();
    }
  };
  const onUp = () => {
    sideHandle.removeEventListener('pointermove', onMove);
    sideHandle.removeEventListener('pointerup', onUp);
    sideHandle.removeEventListener('pointercancel', onUp);
  };
  sideHandle.addEventListener('pointermove', onMove);
  sideHandle.addEventListener('pointerup', onUp);
  sideHandle.addEventListener('pointercancel', onUp);
});

// Live inline search-first app drawer
const sampleApps = [
  ['Vivaldi', 'Browser'],
  ['FairEmail', 'Mail'],
  ['jtx Board', 'Tasks'],
  ['Signal', 'Messages'],
  ['Immich', 'Photos'],
  ['Spotify', 'Music'],
  ['Bitwarden', 'Vault'],
  ['WireGuard', 'VPN'],
  ['AnkiDroid', 'Study'],
  ['Camera', 'Capture']
];
const queryEl = document.querySelector('#v-query');
const resultsEl = document.querySelector('#v-results');
queryEl.addEventListener('input', () => {
  const q = queryEl.value.trim().toLowerCase();
  resultsEl.textContent = '';
  if (!q) return;
  const hits = sampleApps
    .filter(([name]) => name.toLowerCase().includes(q))
    .slice(0, 4);
  for (const [name, tag] of hits) {
    const row = document.createElement('div');
    row.className = 'v-app-item';
    const label = document.createElement('span');
    label.textContent = name;
    const kind = document.createElement('em');
    kind.textContent = tag;
    row.append(label, kind);
    resultsEl.append(row);
  }
});
