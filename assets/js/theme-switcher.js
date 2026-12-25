/* Editors Community — single orange and clean white palette */
(function () {
  'use strict';
  const ORANGE = {
    label: 'نارنجی',
    bg: '#FAF9F7', surface: '#FFFFFF', surface2: '#FFF0E6',
    primary: '#F07832', primary2: '#D85C25', accent: '#F07832',
    text: '#28231F', muted: '#77716D', line: 'rgba(40,35,31,.12)',
    glow: 'rgba(240,120,50,.18)', primaryRgb: '240,120,50',
    soft: '#FFF0E6', strong: '#D85C25', contrast: '#FFFFFF'
  };
  let currentMode = 'orange';
  function applyTheme() {
    currentMode = 'orange';
    const root = document.documentElement;
    root.dataset.ecTheme = 'orange';
    const variables = {
      '--ec-bg': ORANGE.bg, '--ec-surface': ORANGE.surface, '--ec-surface-2': ORANGE.surface2,
      '--ec-accent': ORANGE.primary, '--ec-accent-2': ORANGE.primary2,
      '--ec-accent-rgb': ORANGE.primaryRgb, '--ec-accent-soft': ORANGE.soft,
      '--ec-accent-strong': ORANGE.strong, '--ec-accent-contrast': ORANGE.contrast,
      '--ec-text': ORANGE.text, '--ec-muted': ORANGE.muted, '--ec-border': ORANGE.line,
      '--ec-glow': ORANGE.glow, '--ec-yellow': ORANGE.primary, '--ec-orange': ORANGE.primary,
      '--bg': ORANGE.bg, '--s1': ORANGE.surface, '--s2': ORANGE.surface2,
      '--pri': ORANGE.primary, '--pri2': ORANGE.primary2, '--acc': ORANGE.primary,
      '--tx': ORANGE.text, '--mu': ORANGE.muted, '--navy': ORANGE.text,
      '--ln': ORANGE.line, '--gl': ORANGE.glow, '--pri-rgb': ORANGE.primaryRgb,
      '--pri-soft': ORANGE.soft, '--pri-strong': ORANGE.strong,
      '--surface': ORANGE.surface, '--surface-2': ORANGE.surface2,
      '--primary': ORANGE.primary, '--primary-2': ORANGE.primary2, '--accent': ORANGE.primary,
      '--text': ORANGE.text, '--muted': ORANGE.muted, '--line': ORANGE.line,
      '--primary-rgb': ORANGE.primaryRgb
    };
    Object.keys(variables).forEach(function (name) { root.style.setProperty(name, variables[name]); });
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute('content', ORANGE.primary);
    document.querySelectorAll('[data-theme-logo]').forEach(function (logo) {
      const source = logo.dataset.orangeSrc;
      if (source && logo.getAttribute('src') !== source) logo.setAttribute('src', source);
    });
    document.querySelectorAll('[data-theme-switcher]').forEach(function (button) {
      button.hidden = true;
      button.setAttribute('aria-hidden', 'true');
    });
    return currentMode;
  }
  window.applyECColorTheme = applyTheme;
  window.setECColorTheme = applyTheme;
  window.getECColorTheme = function () { return currentMode; };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyTheme, {once:true});
  }
  applyTheme();
})();
