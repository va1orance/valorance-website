(() => {
  'use strict';
  try {
    const saved = localStorage.getItem('doro-theme');
    document.documentElement.dataset.theme = [
      'cutecore', 'light', 'dark', 'catppuccin', 'latte', 'sunset', 'nord', 'dracula'
    ].includes(saved) ? saved : 'cutecore';
  } catch (_) {}
})();
