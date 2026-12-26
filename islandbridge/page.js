const root = document.documentElement;
const theme = document.querySelector('#theme');
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('islandbridge-theme', root.dataset.theme); } catch {}
});

const stage = document.querySelector('.stage');
const controls = document.querySelector('.switch');
controls.hidden = false;
for (const button of controls.querySelectorAll('button')) {
  button.addEventListener('click', () => {
    stage.dataset.view = button.dataset.view;
    for (const choice of controls.querySelectorAll('button')) {
      choice.setAttribute('aria-pressed', String(button === choice));
    }
  });
}
