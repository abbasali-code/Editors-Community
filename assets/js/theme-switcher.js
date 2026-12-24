/* Editors Community — shared Studio palette engine */
(function () {
  'use strict';
  const STORAGE_KEY = 'ec_color_theme_v1';
  const NAVY = '#173C43';
  const THEMES = {
    yellow: {
      label: 'کهربایی',
      bg: '#F5F2EA', surface: '#FFFEFA', surface2: '#EDE8DD',
      primary: '#E7B84B', primary2: '#C9942B', accent: '#E7B84B',
      text: '#1D2A31', muted: '#66777A', line: 'rgba(29,42,49,.13)',
      glow: 'rgba(231,184,75,.22)', primaryRgb: '231,184,75',
      soft: '#F5E5B6', strong: '#A87A20', contrast: '#1D2A31'
    },
    orange: {
      label: 'مرجانی',
      bg: '#F5F1EC', surface: '#FFFEFA', surface2: '#EFE7DF',
      primary: '#E27655', primary2: '#C95C3E', accent: '#E27655',
      text: '#1D2A31', muted: '#6F7776', line: 'rgba(29,42,49,.13)',
      glow: 'rgba(226,118,85,.18)', primaryRgb: '226,118,85',
      soft: '#F9E1D8', strong: '#AC4B33', contrast: '#1D2A31'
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
      '--ec-bg': current.bg, '--ec-surface': current.surface, '--ec-surface-2': current.surface2,
      '--ec-accent': current.primary, '--ec-accent-2': current.primary2,
      '--ec-accent-rgb': current.primaryRgb, '--ec-accent-soft': current.soft,
      '--ec-accent-strong': current.strong, '--ec-accent-contrast': current.contrast,
      '--ec-text': current.text, '--ec-muted': current.muted, '--ec-border': current.line,
      '--ec-glow': current.glow, '--ec-yellow': THEMES.yellow.primary, '--ec-orange': THEMES.orange.primary,
      '--bg': current.bg, '--s1': current.surface, '--s2': current.surface2,
      '--pri': current.primary, '--pri2': current.primary2, '--acc': current.accent,
      '--tx': current.text, '--mu': current.muted, '--navy': NAVY,
      '--ln': current.line, '--gl': current.glow, '--pri-rgb': current.primaryRgb,
      '--pri-soft': current.soft, '--pri-strong': current.strong,
      '--surface': current.surface, '--surface-2': current.surface2,
      '--primary': current.primary, '--primary-2': current.primary2, '--accent': current.accent,
      '--text': current.text, '--muted': current.muted, '--line': current.line,
      '--primary-rgb': current.primaryRgb
    };
    Object.keys(variables).forEach(function (name) { root.style.setProperty(name, variables[name]); });
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute('content', current.primary);
    document.querySelectorAll('[data-theme-logo]').forEach(function (logo) {
      const source = active === 'orange' ? logo.dataset.orangeSrc : logo.dataset.yellowSrc;
      if (source && logo.getAttribute('src') !== source) logo.setAttribute('src', source);
    });
    document.querySelectorAll('[data-theme-switcher]').forEach(function (button) {
      const label = button.querySelector('.ec-theme-switcher-text');
      const hint = button.querySelector('.ec-theme-switcher-hint');
      if (label) label.textContent = current.label;
      if (hint) hint.textContent = 'تغییر به ' + next.label;
      button.setAttribute('aria-label', 'تغییر به تم ' + next.label);
      button.setAttribute('aria-pressed', String(active === 'orange'));
      button.setAttribute('title', 'تم فعلی: ' + current.label + '؛ برای تغییر کلیک کن');
    });
    return active;
  }
  function setTheme(mode) {
    const active = THEMES[mode] ? mode : 'yellow';
    try { localStorage.setItem(STORAGE_KEY, active); }
    catch (error) { console.warn('Theme preference could not be saved:', error); }
    applyTheme(active);
  }
  window.applyECColorTheme = function () { return applyTheme(readTheme()); };
  window.setECColorTheme = setTheme;
  window.getECColorTheme = function () { return currentMode; };
  document.querySelectorAll('[data-theme-switcher]').forEach(function (button) {
    button.addEventListener('click', function () { setTheme(currentMode === 'yellow' ? 'orange' : 'yellow'); });
  });
  window.addEventListener('storage', function (event) { if (event.key === STORAGE_KEY) applyTheme(readTheme()); });
  window.applyECColorTheme();
})();
