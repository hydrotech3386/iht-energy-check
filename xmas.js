/* Temporary Christmas theme. Active 2026-12-21 00:00 through 2026-12-28 23:59
   Malaysia time (UTC+8). ?xmas=1 forces it on, ?xmas=0 forces it off.
   Outside that window the app is unchanged; this file can stay in place. */
(function () {
  'use strict';

  var START = Date.UTC(2026, 11, 20, 16, 0, 0); /* 2026-12-21 00:00 UTC+8 */
  var END = Date.UTC(2026, 11, 28, 15, 59, 59, 999); /* 2026-12-28 23:59:59.999 UTC+8 */
  var DISMISS_KEY = 'iht-xmas-banner-day';
  var THEME_ON = '#B3202A';
  var THEME_OFF = '#16213e';
  var SNOW_COUNT = 18;

  function malaysiaDayKey(now) {
    var d = new Date((now == null ? Date.now() : now) + 8 * 60 * 60 * 1000);
    var y = d.getUTCFullYear();
    var m = String(d.getUTCMonth() + 1).padStart(2, '0');
    var day = String(d.getUTCDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function inWindow(now) {
    var t = now == null ? Date.now() : now;
    return t >= START && t <= END;
  }

  function forced() {
    try {
      var v = new URLSearchParams(location.search).get('xmas');
      if (v === '1') return true;
      if (v === '0') return false;
    } catch (_) {}
    return null;
  }

  function isActive() {
    var f = forced();
    if (f !== null) return f;
    return inWindow();
  }

  function bannerDismissed() {
    try { return localStorage.getItem(DISMISS_KEY) === malaysiaDayKey(); }
    catch (_) { return false; }
  }

  function injectCss() {
    if (document.getElementById('xmas-css')) return;
    var s = document.createElement('style');
    s.id = 'xmas-css';
    s.textContent = [
      'html.xmas header{background:#B3202A;border-bottom:2px solid #1E7B45;color:#fff}',
      'html.xmas header h1,html.xmas header .hback,html.xmas header .hbtn,html.xmas header .saved,html.xmas header .tab{color:#fff}',
      'html.xmas .hrow h1.brand{color:#fff}',
      'html.xmas header .hbtn{border-color:rgba(255,255,255,.55)}',
      'html.xmas header .tab.on{color:#fff;border-bottom-color:#fff}',
      'html.xmas header .saved.busy{color:rgba(255,255,255,.8)}',
      'html.xmas header .saved.off{color:#ffe08a}',
      'html.xmas .btn.primary{background:#1E7B45;color:#fff}',
      '#xmas-banner{display:flex;align-items:center;gap:8px;min-height:36px;padding:6px 8px 6px 12px;background:#1E7B45;color:#fff;font-size:14px;font-weight:600;line-height:1.3}',
      '#xmas-banner span{flex:1;min-width:0}',
      '#xmas-banner button{flex:none;width:36px;height:36px;border:0;border-radius:8px;background:transparent;color:#fff;font-size:22px;line-height:1}',
      '#xmas-snow{position:fixed;inset:0;pointer-events:none;z-index:25;overflow:hidden}',
      '#xmas-snow i{position:absolute;top:-12px;border-radius:50%;background:#fff;opacity:.75;animation:xmas-fall linear infinite}',
      '@keyframes xmas-fall{to{transform:translateY(110vh) translateX(var(--dx,0px))}}',
      '@media (prefers-reduced-motion:reduce){#xmas-snow{display:none!important}}',
      '@media (max-width:420px){#xmas-banner{font-size:13px;padding-left:10px}}'
    ].join('');
    document.head.appendChild(s);
  }

  function setThemeColor(on) {
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', on ? THEME_ON : THEME_OFF);
  }

  function ensureBanner() {
    var header = document.querySelector('#app header');
    var banner = document.getElementById('xmas-banner');
    if (!header || bannerDismissed()) {
      if (banner) banner.remove();
      return;
    }
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'xmas-banner';
      banner.setAttribute('role', 'status');
      banner.innerHTML = '<span>🎄 Merry Christmas from Ipoh Hydrotech</span><button type="button" aria-label="Dismiss">×</button>';
      banner.querySelector('button').onclick = function () {
        try { localStorage.setItem(DISMISS_KEY, malaysiaDayKey()); } catch (_) {}
        banner.remove();
      };
    }
    if (header.nextElementSibling !== banner) header.after(banner);
  }

  function ensureSnow() {
    var reduce = false;
    try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) {}
    var layer = document.getElementById('xmas-snow');
    if (reduce) {
      if (layer) layer.remove();
      return;
    }
    if (layer) return;
    layer = document.createElement('div');
    layer.id = 'xmas-snow';
    layer.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < SNOW_COUNT; i++) {
      var flake = document.createElement('i');
      var size = 3 + (i % 4);
      flake.style.left = ((i * 17 + 7) % 100) + '%';
      flake.style.width = flake.style.height = size + 'px';
      flake.style.animationDuration = (8 + (i % 7)) + 's';
      flake.style.animationDelay = (-(i * 0.7)) + 's';
      flake.style.setProperty('--dx', ((i % 5) - 2) * 12 + 'px');
      flake.style.opacity = String(0.45 + (i % 4) * 0.12);
      layer.appendChild(flake);
    }
    document.body.appendChild(layer);
  }

  function teardown() {
    document.documentElement.classList.remove('xmas');
    setThemeColor(false);
    var banner = document.getElementById('xmas-banner');
    if (banner) banner.remove();
    var snow = document.getElementById('xmas-snow');
    if (snow) snow.remove();
  }

  var applying = false;
  function apply() {
    if (applying) return;
    applying = true;
    try {
      if (!isActive()) { teardown(); return; }
      injectCss();
      document.documentElement.classList.add('xmas');
      setThemeColor(true);
      ensureBanner();
      ensureSnow();
    } finally {
      applying = false;
    }
  }

  function start() {
    apply();
    var app = document.getElementById('app');
    if (app && window.MutationObserver) {
      new MutationObserver(function () {
        if (!isActive()) return;
        var header = app.querySelector('header');
        var banner = document.getElementById('xmas-banner');
        if (!header) { if (banner) banner.remove(); return; }
        if (bannerDismissed()) { if (banner) banner.remove(); return; }
        if (!banner || header.nextElementSibling !== banner) apply();
      }).observe(app, { childList: true, subtree: true });
    }
    try {
      matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', apply);
    } catch (_) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
