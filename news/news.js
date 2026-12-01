/* Roam Access News: the phone menu, "Copy link", and the text size /
   contrast / motion choices made in the landing page's Accessibility panel
   (saved on this device). First-party only: no third-party scripts. */
(function () {
  var root = document.documentElement;

  /* Saved accessibility choices from the landing page (same storage key). */
  try {
    var prefs = JSON.parse(localStorage.getItem('roam-a11y-v1') || 'null');
    if (prefs && typeof prefs === 'object') {
      var scale = parseFloat(prefs.scale);
      if (scale >= 1 && scale <= 2) root.style.setProperty('--type-scale', String(scale));
      if (prefs.contrast) root.dataset.contrast = 'high';
      if (prefs.motion) root.dataset.motion = 'reduce';
    }
  } catch (e) {}

  /* Phone menu */
  var toggle = document.getElementById('menu-toggle');
  var nav = document.getElementById('nav-mobile');
  if (toggle && nav) {
    var iconOpen = document.getElementById('menu-icon-open');
    var iconClose = document.getElementById('menu-icon-close');
    var onKey = function (e) {
      if (e.key === 'Escape') { setOpen(false); toggle.focus(); }
    };
    var setOpen = function (open) {
      nav.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      iconOpen.hidden = open;
      iconClose.hidden = !open;
      if (open) document.addEventListener('keydown', onKey);
      else document.removeEventListener('keydown', onKey);
    };
    toggle.addEventListener('click', function () { setOpen(nav.hidden); });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setOpen(false); });
    });
  }

  /* Copy link (shown only when this script runs) */
  var copy = document.getElementById('copy-link');
  var status = document.getElementById('share-status');
  if (copy && status) {
    copy.closest('li').hidden = false;
    var url = copy.getAttribute('data-url');
    var say = function (msg) {
      status.textContent = '';
      setTimeout(function () { status.textContent = msg; }, 50);
    };
    var fallback = function () {
      var field = document.createElement('textarea');
      field.value = url;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(field);
      copy.focus();
      return ok;
    };
    copy.addEventListener('click', function () {
      var done = function () { say('Link copied.'); };
      var failed = function () {
        if (fallback()) done();
        else say('Couldn’t copy. The link is ' + url);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(url).then(done, failed);
      } else {
        failed();
      }
    });
  }
})();
