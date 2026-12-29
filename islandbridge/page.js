const root = document.documentElement;
document.querySelector('#theme').addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('islandbridge-theme', root.dataset.theme); } catch {}
});

const phone = document.querySelector('#ib-phone');
const caption = document.querySelector('#ib-caption');
const notes = {
  compact: 'A quiet live pill at the top of your screen tracks transfer throughput without leaving your current app.',
  expanded: 'Tap the Island pill to inspect the full 60-second rolling upload graph and live speed readout.'
};
const buttons = document.querySelectorAll('.seg button');
for (const btn of buttons) {
  btn.addEventListener('click', () => {
    const view = btn.dataset.view;
    phone.dataset.view = view;
    caption.textContent = notes[view];
    for (const b of buttons) b.setAttribute('aria-pressed', String(b === btn));
  });
}
