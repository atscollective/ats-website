/* ATS — Above The Standard Co. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Load-in ---------- */
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { document.body.classList.add('is-loaded'); });
  });

  /* ---------- Nav: sticky state ---------- */
  var nav = document.getElementById('nav');
  function onScroll() {
    if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var toggle = document.getElementById('navToggle');
  var menu = document.getElementById('menu');
  function setMenu(open) {
    root.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', String(!open));
  }
  if (toggle && menu) {
    toggle.addEventListener('click', function () { setMenu(!root.classList.contains('nav-open')); });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && root.classList.contains('nav-open')) { setMenu(false); toggle.focus(); }
    });
    window.matchMedia('(min-width: 821px)').addEventListener('change', function (e) { if (e.matches) setMenu(false); });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealTargets = document.querySelectorAll('.reveal, #processList, #whyFigure');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealTargets.forEach(function (el) { io.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Active nav link ---------- */
  var navLinks = document.querySelectorAll('[data-nav]');
  if ('IntersectionObserver' in window && navLinks.length) {
    var sectionIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        navLinks.forEach(function (l) { l.classList.toggle('is-active', l.dataset.nav === id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['top', 'solutions', 'process', 'why', 'building', 'about', 'contact'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) sectionIO.observe(el);
    });
  }

  /* ---------- Hero: routed network ---------- */
  var canvas = document.getElementById('heroCanvas');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var staticLayer = document.createElement('canvas');
  var sctx = staticLayer.getContext('2d');

  var BLUE = '9, 139, 234';
  var W = 0, H = 0, dpr = 1, cell = 44, cols = 0, rows = 0;
  var traces = [];
  var running = false, visible = true, last = 0, rafId = 0;

  function rand(a, b) { return a + Math.random() * (b - a); }
  function randInt(a, b) { return Math.floor(rand(a, b + 1)); }

  function buildTrace(mobile) {
    // Start column biased to the right on wider screens, away from the headline.
    var bias = mobile ? Math.random() : 0.38 + 0.62 * Math.pow(Math.random(), 0.8);
    var cx = Math.min(cols - 1, Math.floor(bias * cols));
    var cy = randInt(1, rows - 2);
    var pts = [[cx, cy]];
    var segs = randInt(3, 6);
    var horiz = Math.random() < 0.5;
    for (var i = 0; i < segs; i++) {
      var len = randInt(2, 6);
      if (horiz) cx = Math.max(0, Math.min(cols, cx + (Math.random() < 0.7 ? len : -len)));
      else cy = Math.max(0, Math.min(rows, cy + (Math.random() < 0.5 ? len : -len)));
      var prev = pts[pts.length - 1];
      if (prev[0] !== cx || prev[1] !== cy) pts.push([cx, cy]);
      horiz = !horiz;
    }
    if (pts.length < 3) return null;
    var px = pts.map(function (p) { return [p[0] * cell, p[1] * cell]; });
    var lens = [0];
    for (var j = 1; j < px.length; j++) {
      lens.push(lens[j - 1] + Math.abs(px[j][0] - px[j - 1][0]) + Math.abs(px[j][1] - px[j - 1][1]));
    }
    return {
      pts: px, lens: lens, total: lens[lens.length - 1],
      accent: Math.random() < 0.22,
      speed: rand(38, 70),
      pos: -rand(0, 900),          // negative = waiting before launch
      flash: 0
    };
  }

  function pointAt(t, d) {
    if (d <= 0) return t.pts[0];
    if (d >= t.total) return t.pts[t.pts.length - 1];
    for (var i = 1; i < t.lens.length; i++) {
      if (d <= t.lens[i]) {
        var a = t.pts[i - 1], b = t.pts[i], k = (d - t.lens[i - 1]) / (t.lens[i] - t.lens[i - 1]);
        return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
      }
    }
    return t.pts[t.pts.length - 1];
  }

  function drawStatic() {
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sctx.clearRect(0, 0, W, H);

    // Grid intersections
    sctx.fillStyle = 'rgba(255,255,255,0.075)';
    for (var x = 0; x <= cols; x++) {
      for (var y = 0; y <= rows; y++) sctx.fillRect(x * cell - 0.75, y * cell - 0.75, 1.5, 1.5);
    }

    // Traces
    traces.forEach(function (t) {
      sctx.beginPath();
      sctx.moveTo(t.pts[0][0], t.pts[0][1]);
      for (var i = 1; i < t.pts.length; i++) sctx.lineTo(t.pts[i][0], t.pts[i][1]);
      sctx.strokeStyle = t.accent ? 'rgba(' + BLUE + ',0.28)' : 'rgba(255,255,255,0.07)';
      sctx.lineWidth = 1;
      sctx.stroke();

      // Terminal nodes
      [t.pts[0], t.pts[t.pts.length - 1]].forEach(function (p, idx) {
        if (idx === 1 && t.accent) {
          sctx.strokeStyle = 'rgba(' + BLUE + ',0.7)';
          sctx.strokeRect(p[0] - 4.5, p[1] - 4.5, 9, 9);
        } else {
          sctx.fillStyle = 'rgba(255,255,255,0.22)';
          sctx.fillRect(p[0] - 2, p[1] - 2, 4, 4);
        }
      });
    });
  }

  function frame(now) {
    var dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(staticLayer, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var tail = 70;
    traces.forEach(function (t) {
      t.pos += t.speed * dt;
      if (t.flash > 0) t.flash = Math.max(0, t.flash - dt * 1.4);

      if (t.pos > t.total + tail) {
        t.flash = 1;
        t.pos = -rand(300, 1400);
      }
      if (t.pos > 0) {
        var steps = 14;
        for (var s = 0; s < steps; s++) {
          var d1 = t.pos - (s / steps) * tail, d0 = t.pos - ((s + 1) / steps) * tail;
          if (d1 < 0 || d0 > t.total) continue;
          var p1 = pointAt(t, Math.min(d1, t.total)), p0 = pointAt(t, Math.max(d0, 0));
          ctx.beginPath();
          ctx.moveTo(p0[0], p0[1]);
          ctx.lineTo(p1[0], p1[1]);
          ctx.strokeStyle = 'rgba(' + BLUE + ',' + (0.9 * (1 - s / steps)).toFixed(3) + ')';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        if (t.pos <= t.total) {
          var h = pointAt(t, t.pos);
          ctx.fillStyle = 'rgba(190, 228, 255, 0.95)';
          ctx.fillRect(h[0] - 1.5, h[1] - 1.5, 3, 3);
        }
      }
      if (t.flash > 0) {
        var e = t.pts[t.pts.length - 1];
        var r = 4 + (1 - t.flash) * 10;
        ctx.strokeStyle = 'rgba(' + BLUE + ',' + (0.6 * t.flash).toFixed(3) + ')';
        ctx.lineWidth = 1;
        ctx.strokeRect(e[0] - r, e[1] - r, r * 2, r * 2);
      }
    });

    if (running) rafId = requestAnimationFrame(frame);
  }

  function start() {
    if (running || reduceMotion || !visible || document.hidden) return;
    running = true; last = 0;
    rafId = requestAnimationFrame(frame);
  }
  function stop() { running = false; cancelAnimationFrame(rafId); }

  function setup() {
    var rect = canvas.getBoundingClientRect();
    W = Math.max(1, rect.width); H = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var mobile = W < 820;
    cell = mobile ? 36 : 44;
    cols = Math.ceil(W / cell); rows = Math.ceil(H / cell);
    canvas.width = staticLayer.width = Math.round(W * dpr);
    canvas.height = staticLayer.height = Math.round(H * dpr);

    traces = [];
    var target = Math.min(mobile ? 12 : 26, Math.round((cols * rows) / 34));
    var guard = 0;
    while (traces.length < target && guard++ < 200) {
      var t = buildTrace(mobile);
      if (t) traces.push(t);
    }
    // Stagger so some pulses are already in flight on load
    traces.forEach(function (t, i) { if (i % 3 === 0) t.pos = rand(0, t.total); });

    drawStatic();
    // Paint one frame immediately so the network is visible before (or without) animation
    last = performance.now();
    frame(last);
  }

  var resizeTimer;
  var lastWidth = window.innerWidth;
  window.addEventListener('resize', function () {
    // Ignore height-only changes (mobile URL bar show/hide)
    if (window.innerWidth === lastWidth) return;
    lastWidth = window.innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { stop(); setup(); start(); }, 180);
  });

  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      visible ? start() : stop();
    }).observe(canvas);
  }

  setup();
  start();
})();
