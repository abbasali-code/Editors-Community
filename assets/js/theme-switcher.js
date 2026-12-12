/* Editors Community — per-device color theme switcher */
(function () {
  'use strict';
  const STORAGE_KEY = 'ec_color_theme_v1';
  const NAVY = '#14243A';
  const THEMES = {
    yellow: {
      label: 'زرد', bg: '#F8FAFC', surface: '#FFFFFF', surface2: '#F1F5F9',
      primary: '#FACC15', primary2: '#FACC15', accent: '#FACC15',
      text: '#1E293B', muted: '#64748B', line: 'rgba(30,41,59,.12)',
      glow: 'rgba(250,204,21,.24)', primaryRgb: '250,204,21',
      soft: '#FEF08A', strong: '#EAB308'
    },
    orange: {
      label: 'نارنجی', bg: '#FFFBF7', surface: '#FFFFFF', surface2: '#FFF1E6',
      primary: '#F97316', primary2: '#EA580C', accent: '#F97316',
      text: '#292524', muted: '#78716C', line: 'rgba(41,37,36,.13)',
      glow: 'rgba(249,115,22,.2)', primaryRgb: '249,115,22',
      soft: '#FFEDD5', strong: '#C2410C'
    }
  };

  let currentMode = 'yellow';

  function readTheme() {
    try { return localStorage.getItem(STORAGE_KEY) === 'orange' ? 'orange' : 'yellow'; }
    catch (_) { return 'yellow'; }
  }

  function applyTheme(mode) {
    const active = THEMES[mode] ? mode : 'yellow';
    currentMode = active;
    const current = THEMES[active];
    const next = THEMES[active === 'yellow' ? 'orange' : 'yellow'];
    const root = document.documentElement;
    root.dataset.ecTheme = active;

    const variables = {
      '--bg': current.bg, '--s1': current.surface, '--s2': current.surface2,
      '--pri': current.primary, '--pri2': current.primary2, '--acc': current.accent,
      '--tx': current.text, '--mu': current.muted, '--navy': NAVY,
      '--ln': current.line, '--gl': current.glow, '--pri-rgb': current.primaryRgb,
      '--pri-soft': current.soft, '--pri-strong': current.strong,

      '--surface': current.surface, '--surface-2': current.surface2,
      '--primary': current.primary, '--primary-2': current.primary2,
      '--accent': current.accent, '--text': current.text, '--muted': current.muted,
      '--line': current.line, '--primary-rgb': current.primaryRgb
    };
    Object.keys(variables).forEach(function (name) {
      root.style.setProperty(name, variables[name]);
    });

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute('content', current.primary);

    document.querySelectorAll('[data-theme-switcher]').forEach(function (button) {
      const label = button.querySelector('.ec-theme-switcher-text');
      const dot = button.querySelector('.ec-theme-switcher-dot');
      if (label) label.textContent = 'تم ' + next.label;
      if (dot) dot.style.backgroundColor = next.primary;
      button.setAttribute('aria-label', 'تغییر به تم ' + next.label);
      button.setAttribute('aria-pressed', String(active === 'orange'));
      button.setAttribute('title', 'تم فعلی: ' + current.label + '؛ تغییر به تم ' + next.label);
    });
  }

  function setTheme(mode) {
    const active = THEMES[mode] ? mode : 'yellow';
    currentMode = active;
    try { localStorage.setItem(STORAGE_KEY, active); }
    catch (error) { console.warn('Theme preference could not be saved:', error); }
    applyTheme(active);
  }

  window.applyECColorTheme = function () { applyTheme(readTheme()); };
  window.setECColorTheme = setTheme;

  document.querySelectorAll('[data-theme-switcher]').forEach(function (button) {
    button.addEventListener('click', function () {
      setTheme(currentMode === 'yellow' ? 'orange' : 'yellow');
    });
  });

  window.addEventListener('storage', function (event) {
    if (event.key === STORAGE_KEY) applyTheme(readTheme());
  });

  window.applyECColorTheme();
})();
