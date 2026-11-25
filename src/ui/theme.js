// Theme picker: Auto (follow the device), Light or Dark, top right of the site bar (Jason, 2026-11-25).
// A classic script loaded in <head>, so the chosen theme is set before the page paints (no flash).
// The choice is kept in the browser (localStorage key trunk.theme); Auto removes the override.
// SPDX-License-Identifier: AGPL-3.0-only
(function () {
  var KEY = 'trunk.theme';
  var root = document.documentElement;

  function read() {
    try { var v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : 'auto'; } catch (e) { return 'auto'; }
  }
  function apply(choice) {
    if (choice === 'light' || choice === 'dark') root.setAttribute('data-theme', choice);
    else root.removeAttribute('data-theme');
  }
  apply(read());

  var ICONS = {
    auto: '<rect x="3" y="4.5" width="18" height="12" rx="1.6"/><path d="M8.5 20h7M12 16.5V20"/>',
    light: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
    dark: '<path d="M20 14.6A8 8 0 0 1 9.4 4a8 8 0 1 0 10.6 10.6Z"/>'
  };
  var NAMES = { auto: 'Auto (match this device)', light: 'Light', dark: 'Dark' };

  function mount() {
    var bar = document.querySelector('.site-bar');
    if (!bar || bar.querySelector('.theme-pick')) return;
    var group = document.createElement('div');
    group.className = 'theme-pick';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Colour theme');
    ['auto', 'light', 'dark'].forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.dataset.theme = k;
      b.title = NAMES[k];
      b.setAttribute('aria-label', NAMES[k]);
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ICONS[k] + '</svg>';
      b.addEventListener('click', function () {
        try { if (k === 'auto') localStorage.removeItem(KEY); else localStorage.setItem(KEY, k); } catch (e) { /* kept for this page only */ }
        apply(k);
        sync();
      });
      group.appendChild(b);
    });
    function sync() {
      var cur = read();
      if (cur === 'auto' && root.hasAttribute('data-theme')) cur = root.getAttribute('data-theme');
      Array.prototype.forEach.call(group.children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.theme === cur)); });
    }
    sync();
    bar.appendChild(group);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
  // Another tab changed the theme: follow it.
  window.addEventListener('storage', function (e) {
    if (e.key !== KEY) return;
    apply(read());
    var g = document.querySelector('.theme-pick');
    if (g) Array.prototype.forEach.call(g.children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.theme === read())); });
  });
})();
