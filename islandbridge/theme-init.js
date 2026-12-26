// Apply saved theme before stylesheet renders to prevent flash of wrong theme.
(() => {
  'use strict';
  try {
    const saved = localStorage.getItem('islandbridge-theme') || localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') {
      document.documentElement.setAttribute('data-theme', saved);
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      document.documentElement.setAttribute('data-theme', 'light');
    }
  } catch (_) {
    // Storage may be restricted in private browsing.
  }
})();
