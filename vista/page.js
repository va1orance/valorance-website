const root = document.documentElement;
const phone = document.querySelector('#vista-phone');

// Theme toggle
document.querySelector('#theme').addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('vista-theme', root.dataset.theme); } catch {}
});

// Live clock
const clockEl = document.querySelector('#v-clock');
const statusEl = document.querySelector('#status-time');
function tick() {
  const d = new Date();
  const t = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  clockEl.textContent = t;
  statusEl.textContent = t;
}
tick();
setInterval(tick, 15000);

// Stage mode tabs (Google Pixel / Apple feature switcher)
const captions = {
  home: 'Live mail, tasks, and calendar sit directly on your wallpaper — no opaque boxes, no icon grid.',
  resize: 'Drag the bottom pill on Tasks to resize height, or pull the side pill to snap Half and Full width.',
  search: 'Type part of an app name in the search field below your widgets.'
};
const captionEl = document.querySelector('#stage-caption');
const queryEl = document.querySelector('#v-query');
const resultsEl = document.querySelector('#v-results');
const tabs = document.querySelectorAll('.seg-tab');

for (const tab of tabs) {
  tab.addEventListener('click', () => {
    const view = tab.dataset.view;
    phone.dataset.mode = view;
    captionEl.textContent = captions[view];
    for (const t of tabs) t.setAttribute('aria-pressed', String(t === tab));
    if (view === 'search') {
      if (!queryEl.value) {
        queryEl.value = 'vi';
        renderSearch();
      }
      queryEl.focus();
    } else if (queryEl.value === 'vi') {
      queryEl.value = '';
      renderSearch();
    }
  });
}

// Interactive week rail
const weekData = [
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
    const [dLabel, title, sub] = weekData[idx];
    dateEl.textContent = dLabel;
    agendaEl.textContent = '';
    const ev = document.createElement('div');
    ev.className = 'v-event';
    const bar = document.createElement('i');
    const div = document.createElement('div');
    const st = document.createElement('strong');
    st.textContent = title;
    const sp = document.createElement('span');
    sp.textContent = sub;
    div.append(st, sp);
    ev.append(bar, div);
    agendaEl.append(ev);
  });
}

// Drag-to-resize handles inside phone preview
const tasksPanel = document.querySelector('#panel-tasks');
const tasksBody = document.querySelector('#tasks-body');
const sizeBtn = document.querySelector('#tasks-size-btn');
const bottomHandle = document.querySelector('#handle-bottom');
const sideHandle = document.querySelector('#handle-side');
let curH = 132;
function syncLabel() {
  bottomHandle.setAttribute('aria-valuenow', String(Math.round(curH)));
  sizeBtn.textContent = `${tasksPanel.dataset.span === '1' ? 'Half' : 'Full'} · ${Math.round(curH)}dp`;
}
sizeBtn.addEventListener('click', () => {
  tasksPanel.dataset.span = tasksPanel.dataset.span === '1' ? '2' : '1';
  syncLabel();
});
bottomHandle.addEventListener('keydown', e => {
  const targets = {ArrowUp:curH + 8, ArrowDown:curH - 8, Home:88, End:220};
  if (!Object.hasOwn(targets, e.key)) return;
  e.preventDefault();
  curH = Math.max(88, Math.min(220,targets[e.key]));
  tasksBody.style.height = curH + 'px';
  syncLabel();
});
bottomHandle.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  bottomHandle.setPointerCapture(e.pointerId);
  const y0 = e.clientY, h0 = curH;
  const move = (ev) => {
    curH = Math.max(88, Math.min(220, h0 + (ev.clientY - y0)));
    tasksBody.style.height = `${Math.round(curH)}px`;
    syncLabel();
  };
  const up = () => {
    bottomHandle.removeEventListener('pointermove', move);
    bottomHandle.removeEventListener('pointerup', up);
    bottomHandle.removeEventListener('pointercancel', up);
  };
  bottomHandle.addEventListener('pointermove', move);
  bottomHandle.addEventListener('pointerup', up);
  bottomHandle.addEventListener('pointercancel', up);
});
sideHandle.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  sideHandle.setPointerCapture(e.pointerId);
  const x0 = e.clientX;
  let done = false;
  const move = (ev) => {
    if (done) return;
    const dx = ev.clientX - x0;
    if (tasksPanel.dataset.span === '1' && dx > 24) {
      tasksPanel.dataset.span = '2'; done = true; syncLabel();
    } else if (tasksPanel.dataset.span === '2' && dx < -24) {
      tasksPanel.dataset.span = '1'; done = true; syncLabel();
    }
  };
  const up = () => {
    sideHandle.removeEventListener('pointermove', move);
    sideHandle.removeEventListener('pointerup', up);
    sideHandle.removeEventListener('pointercancel', up);
  };
  sideHandle.addEventListener('pointermove', move);
  sideHandle.addEventListener('pointerup', up);
  sideHandle.addEventListener('pointercancel', up);
});

// Accent swatches
const swatches = document.querySelectorAll('.sw');
for (const sw of swatches) {
  sw.addEventListener('click', () => {
    root.dataset.accent = sw.dataset.accent;
    for (const s of swatches) s.setAttribute('aria-pressed', String(s.dataset.accent === sw.dataset.accent));
  });
}

// Inline search
const apps = [['Vivaldi', 'Browser'], ['FairEmail', 'Mail'], ['jtx Board', 'Tasks'], ['Signal', 'Messages'], ['Immich', 'Photos'], ['Bitwarden', 'Vault']];
function renderSearch() {
  const q = queryEl.value.trim().toLowerCase();
  resultsEl.textContent = '';
  if (!q) return;
  for (const [name, tag] of apps.filter(([n]) => n.toLowerCase().includes(q)).slice(0, 3)) {
    const row = document.createElement('div');
    row.className = 'v-app-row';
    const sp = document.createElement('span');
    sp.textContent = name;
    const em = document.createElement('em');
    em.textContent = tag;
    row.append(sp, em);
    resultsEl.append(row);
  }
}
queryEl.addEventListener('input', renderSearch);
