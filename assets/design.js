/* ==========================================================================
   zaighum.co — glassy day/night switch + theme (own vanilla implementation)
   Knob left + pixel sun = light; knob right + pixel moon = dark.
   Choice persists in localStorage 'zaighum-theme' (only key touched);
   default is the OS preference. Runs first in this file so data-theme is
   set as early as a deferred script allows. Reduced motion = instant.
   ========================================================================== */
(function () {
  'use strict';
  var KEY = 'zaighum-theme';
  var root = document.documentElement;

  function storedTheme() {
    try {
      var v = window.localStorage.getItem(KEY);
      return (v === 'light' || v === 'dark') ? v : null;
    } catch (e) { return null; }
  }
  function osTheme() {
    try {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    } catch (e) { return 'light'; }
  }
  var theme = storedTheme() || osTheme();
  root.setAttribute('data-theme', theme);

  var reduced = false;
  try { reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function build() {
    if (!document.body || document.querySelector('.z-theme-switch')) return;

    /* ---- pixel shapes (16x16 grid) ---- */
    function hash(x, y) { var n = (x * 73856093) ^ (y * 19349663); return ((n >> 8) & 255) / 255; }
    function moonShape() {
      var pts = [], x, y, d1, d2;
      for (y = 0; y < 16; y++) for (x = 0; x < 16; x++) {
        d1 = Math.hypot(x - 7.2, y - 7.5);
        d2 = Math.hypot(x - 10.6, y - 5.4);
        if (d1 <= 5.4 && d2 > 4.5) {
          var c = d1 > 4.5 ? [224, 242, 254] : (hash(x, y) > 0.72 ? [96, 165, 250] : [147, 197, 253]);
          if ((x === 5 && y === 9) || (x === 6 && y === 5) || (x === 4 && y === 7)) c = [96, 165, 250];
          pts.push({ x: x, y: y, c: c });
        }
      }
      return pts;
    }
    function sunShape() {
      var pts = [], seen = {}, x, y, d;
      function add(px, py, c) {
        px = Math.round(px); py = Math.round(py);
        var k = px + ',' + py;
        if (px < 0 || px > 15 || py < 0 || py > 15 || seen[k]) return;
        seen[k] = 1; pts.push({ x: px, y: py, c: c });
      }
      for (y = 0; y < 16; y++) for (x = 0; x < 16; x++) {
        d = Math.hypot(x - 7.5, y - 7.5);
        if (d <= 3.4) add(x, y, d <= 1.8 ? [253, 230, 138] : [251, 191, 36]);
      }
      for (var i = 0; i < 8; i++) {
        var a = i * Math.PI / 4;
        [4.7, 5.8, 6.9].forEach(function (r) {
          add(7.5 + Math.cos(a) * r, 7.5 + Math.sin(a) * r, [245, 158, 11]);
        });
      }
      return pts;
    }
    var MOON = moonShape(), SUN = sunShape();

    /* ---- DOM ---- */
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'z-theme-switch';
    btn.setAttribute('role', 'switch');
    btn.setAttribute('aria-label', 'Dark mode');
    btn.title = 'Dark mode';

    var rays = document.createElement('span');
    rays.className = 'z-ts-rays';
    rays.setAttribute('aria-hidden', 'true');
    btn.appendChild(rays);

    [[10, 9], [20, 27], [30, 7], [40, 30], [48, 13], [16, 33], [56, 25], [62, 9]].forEach(function (p, i) {
      var s = document.createElement('span');
      s.className = 'z-ts-star';
      s.setAttribute('aria-hidden', 'true');
      s.style.left = p[0] + '%';
      s.style.top = p[1] + 'px';
      s.style.animationDelay = (i * 0.35) + 's';
      btn.appendChild(s);
    });

    var knob = document.createElement('span');
    knob.className = 'z-ts-knob';
    knob.setAttribute('aria-hidden', 'true');
    var canvas = document.createElement('canvas');
    canvas.className = 'z-ts-canvas';
    canvas.width = 72; canvas.height = 72;
    knob.appendChild(canvas);
    btn.appendChild(knob);

    /* Placement (Zaighum, 22 Dec 2026): ONLY below the nav-menu links
       in the drawer (same menu on every page). Never loose in the
       header bar; the stored theme applies site-wide. */
    var drawerNav = document.querySelector('.z-drawer nav');
    if (!drawerNav) return;
    var wrap = document.createElement('div');
    wrap.className = 'z-ts-wrap';
    var label = document.createElement('span');
    label.className = 'z-ts-label';
    label.textContent = 'Day / Night';
    wrap.appendChild(label);
    wrap.appendChild(btn);
    var foot = drawerNav.querySelector('.d-foot');
    if (foot) drawerNav.insertBefore(wrap, foot);
    else drawerNav.appendChild(wrap);

    var ctx = canvas.getContext('2d');
    var CELL = 36 / 16;
    var particles = [];
    var bursting = false, burstStart = 0;

    function shapeFor(t) { return t === 'dark' ? MOON : SUN; }
    function drawStatic(t) {
      particles = shapeFor(t).map(function (p) {
        return { x: p.x, y: p.y, tx: p.x, ty: p.y, vx: 0, vy: 0, c: p.c, tc: p.c };
      });
      bursting = false;
      draw(1);
    }
    function draw(progress) {
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      ctx.clearRect(0, 0, 36, 36);
      var i, p, r, g, b, s;
      for (i = 0; i < particles.length; i++) { /* soft glow pass */
        p = particles[i];
        r = Math.round(p.c[0] + (p.tc[0] - p.c[0]) * progress);
        g = Math.round(p.c[1] + (p.tc[1] - p.c[1]) * progress);
        b = Math.round(p.c[2] + (p.tc[2] - p.c[2]) * progress);
        ctx.fillStyle = 'rgba(' + r + ',' + g + ',' + b + ',0.30)';
        s = CELL * 1.9;
        ctx.fillRect(p.x * CELL + CELL / 2 - s / 2, p.y * CELL + CELL / 2 - s / 2, s, s);
      }
      for (i = 0; i < particles.length; i++) { /* pixel core pass */
        p = particles[i];
        r = Math.round(p.c[0] + (p.tc[0] - p.c[0]) * progress);
        g = Math.round(p.c[1] + (p.tc[1] - p.c[1]) * progress);
        b = Math.round(p.c[2] + (p.tc[2] - p.c[2]) * progress);
        ctx.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')';
        s = CELL * 0.94;
        ctx.fillRect(p.x * CELL + CELL / 2 - s / 2, p.y * CELL + CELL / 2 - s / 2, s, s);
      }
    }
    function burst(toTheme) {
      var from = shapeFor(toTheme === 'dark' ? 'light' : 'dark');
      var to = shapeFor(toTheme);
      var n = Math.max(from.length, to.length);
      particles = [];
      for (var i = 0; i < n; i++) {
        var f = from[i % from.length];
        var t = to[(i * 37 + 11) % to.length];
        var dx = f.x - 7.5, dy = f.y - 7.5;
        var len = Math.hypot(dx, dy) || 1;
        var speed = 9 + Math.random() * 15;
        particles.push({
          x: f.x, y: f.y, tx: t.x, ty: t.y,
          vx: (dx / len) * speed + (Math.random() - 0.5) * 7,
          vy: (dy / len) * speed + (Math.random() - 0.5) * 7,
          c: f.c, tc: t.c
        });
      }
      bursting = true;
      burstStart = performance.now();
    }

    /* ---- knob spring + shared animation loop ---- */
    var pos = theme === 'dark' ? 1 : 0;      /* 0 = light (left), 1 = dark (right) */
    var vel = 0, target = pos, dragging = false;
    var raf = null, lastT = 0;

    function travel() {
      return Math.max(0, btn.clientWidth - knob.offsetWidth - 6);
    }
    function applyKnob() {
      var stretch = reduced ? 0 : Math.min(0.38, Math.abs(vel) * 0.10);
      var squash = reduced ? 0 : Math.min(0.16, Math.abs(vel) * 0.045);
      knob.style.transform = 'translate(' + (pos * travel()).toFixed(2) + 'px,-50%)' +
        ' scale(' + (1 + stretch).toFixed(3) + ',' + (1 - squash).toFixed(3) + ')';
    }
    function step(now) {
      raf = null;
      var dt = Math.min(0.032, Math.max(0.001, (now - lastT) / 1000 || 0.016));
      lastT = now;
      var active = false;
      if (!dragging && !reduced) {
        var accel = (target - pos) * 180 - vel * 14; /* under-damped: springy overshoot */
        vel += accel * dt;
        pos += vel * dt;
        if (pos < -0.14) { pos = -0.14; vel = Math.abs(vel) * 0.4; }
        if (pos > 1.14) { pos = 1.14; vel = -Math.abs(vel) * 0.4; }
        if (Math.abs(target - pos) > 0.0015 || Math.abs(vel) > 0.02) active = true;
        else { pos = target; vel = 0; }
      }
      applyKnob();
      if (bursting) {
        var elapsed = now - burstStart;
        var progress = Math.min(1, elapsed / 720);
        var settled = true;
        for (var i = 0; i < particles.length; i++) {
          var p = particles[i];
          p.vx += ((p.tx - p.x) * 115 - p.vx * 9.5) * dt;
          p.vy += ((p.ty - p.y) * 115 - p.vy * 9.5) * dt;
          p.x += p.vx * dt; p.y += p.vy * dt;
          if (Math.abs(p.tx - p.x) > 0.05 || Math.abs(p.ty - p.y) > 0.05 ||
              Math.abs(p.vx) > 0.4 || Math.abs(p.vy) > 0.4) settled = false;
        }
        draw(progress);
        if (settled || elapsed > 1400) { drawStatic(theme); }
        else active = true;
      }
      if (active || dragging) raf = requestAnimationFrame(step);
    }
    function kick() {
      if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(step); }
    }

    /* ---- applying a theme ---- */
    var animTimer = null;
    function setTheme(next, opts) {
      opts = opts || {};
      var changed = next !== theme;
      theme = next;
      target = theme === 'dark' ? 1 : 0;
      btn.setAttribute('aria-checked', theme === 'dark' ? 'true' : 'false');
      if (opts.animate !== false && !reduced && changed) {
        root.classList.add('z-theme-anim');
        window.clearTimeout(animTimer);
        animTimer = window.setTimeout(function () {
          root.classList.remove('z-theme-anim');
        }, 700);
      }
      root.setAttribute('data-theme', theme);
      var meta = document.querySelector('meta[name="color-scheme"]');
      if (meta) meta.setAttribute('content', theme);
      if (opts.persist !== false) {
        try { window.localStorage.setItem(KEY, theme); } catch (e) {}
      }
      if (reduced || opts.animate === false) {
        pos = target; vel = 0; applyKnob(); drawStatic(theme);
      } else {
        if (changed && opts.burst !== false) burst(theme);
        kick();
      }
    }
    function toggle() { setTheme(theme === 'dark' ? 'light' : 'dark'); }

    /* initial sync, no animation */
    btn.setAttribute('aria-checked', theme === 'dark' ? 'true' : 'false');
    applyKnob();
    drawStatic(theme);
    window.addEventListener('resize', applyKnob, { passive: true });

    /* ---- pointer: click toggles, drag snaps ---- */
    var startX = 0, startPos = 0, moved = 0, lastX = 0, lastMoveT = 0, dragVel = 0;
    btn.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      dragging = true; moved = 0; dragVel = 0;
      startX = lastX = e.clientX; startPos = pos; lastMoveT = performance.now();
      try { btn.setPointerCapture(e.pointerId); } catch (err) {}
      kick();
    });
    btn.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      var now = performance.now();
      var dt = Math.max(4, now - lastMoveT) / 1000;
      var next = Math.min(1, Math.max(0, startPos + dx / (travel() || 1)));
      dragVel = 0.7 * dragVel + 0.3 * ((next - pos) / dt);
      vel = dragVel;
      pos = next; lastX = e.clientX; lastMoveT = now;
      applyKnob();
    });
    function endPointer(e) {
      if (!dragging) return;
      dragging = false;
      if (moved < 7) { toggle(); return; }
      var next;
      if (dragVel > 1.6) next = 'dark';
      else if (dragVel < -1.6) next = 'light';
      else next = pos >= 0.5 ? 'dark' : 'light';
      if (next === theme) { target = theme === 'dark' ? 1 : 0; kick(); }
      else setTheme(next);
    }
    btn.addEventListener('pointerup', endPointer);
    btn.addEventListener('pointercancel', endPointer);
    btn.addEventListener('click', function (e) {
      if (e.detail === 0) toggle(); /* keyboard/AT-generated click only */
    });

    /* ---- keyboard ---- */
    btn.addEventListener('keydown', function (e) {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); }
      else if (e.key === 'ArrowLeft' || e.key === 'Home') { e.preventDefault(); setTheme('light'); }
      else if (e.key === 'ArrowRight' || e.key === 'End') { e.preventDefault(); setTheme('dark'); }
    });
    btn.addEventListener('keyup', function (e) {
      if (e.key === ' ') e.preventDefault();
    });

    /* ---- cross-tab + OS changes (only while no stored choice) ---- */
    window.addEventListener('storage', function (e) {
      if (e.key === KEY && (e.newValue === 'light' || e.newValue === 'dark') && e.newValue !== theme) {
        setTheme(e.newValue, { persist: false });
      }
    });
    try {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      var onOs = function () { if (!storedTheme()) setTheme(osTheme(), { persist: false }); };
      if (mq.addEventListener) mq.addEventListener('change', onOs);
      else if (mq.addListener) mq.addListener(onOs);
    } catch (e) {}
  }

  if (document.body) build();
  else document.addEventListener('DOMContentLoaded', build, { once: true });
})();

/* ==========================================================================
   zaighum.co — shared design system behaviour (pairs with design.css)
   Inject with: <script src="/assets/design.js" defer></script>
   Vanilla, defensive, visual only: every module runs in its own try/catch,
   nothing here writes browser storage, touches form values, or depends on (or
   interferes with) page/tool/game scripts. Reduced-motion is respected.
   ========================================================================== */
(function () {
  'use strict';

  function init(fn) { try { fn(); } catch (err) { /* never break the page */ } }

  var reduced = false, finePointer = false;
  init(function () {
    reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  });

  function ready(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { init(fn); }, { once: true });
    } else { init(fn); }
  }

  ready(function () {
    var doc = document, body = doc.body;
    if (!body) return;

    /* ---- ambient orbs (decorative) ---- */
    init(function () {
      ['z-orb z-orb--a', 'z-orb z-orb--b'].forEach(function (cls) {
        var orb = doc.createElement('div');
        orb.className = cls;
        orb.setAttribute('aria-hidden', 'true');
        body.appendChild(orb);
      });
    });

    /* ---- scroll progress bar ---- */
    init(function () {
      var bar = doc.createElement('div');
      bar.className = 'z-progress';
      bar.setAttribute('aria-hidden', 'true');
      body.appendChild(bar);
      var ticking = false;
      function update() {
        ticking = false;
        var max = doc.documentElement.scrollHeight - window.innerHeight;
        var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        bar.style.transform = 'scaleX(' + ratio + ')';
      }
      function queue() {
        if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
      }
      window.addEventListener('scroll', queue, { passive: true });
      window.addEventListener('resize', queue, { passive: true });
      update();
    });

    /* ---- scroll reveal (cards / panels / headings / figures) ---- */
    var revealSelector = [
      '.card', '.service-card', '.cert', '.panel', '.proof', '.path', '.svc',
      '.tool-card', '.tool-panel', '.faq', '.guide-cta', '.cta-box',
      '.contact-panel', '.service-how', '.guide-hero', '.guide-diagram',
      '.related-tools', 'h2.cat', '.cat > h2', 'section > h2', '.article h2',
      '.article blockquote', '.player'
    ].join(',');
    var io = null;

    function armReveal(el) {
      if (!el || el.classList.contains('z-reveal') || el.classList.contains('z-done')) return;
      if (el.closest('.z-drawer, .vcard-wrap, .ticker, .z-ticker')) return;
      /* Above-the-fold content stays visible; CSS hero entrance covers it. */
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) { el.classList.add('z-done'); return; }
      el.classList.add('z-reveal');
      if (io) io.observe(el); else el.classList.add('z-in');
    }

    init(function () {
      if (reduced || !('IntersectionObserver' in window)) return; // content simply visible
      io = new IntersectionObserver(function (entries) {
        var shown = 0;
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          io.unobserve(el);
          /* stagger siblings entering together, capped so nothing feels laggy */
          el.style.setProperty('--z-delay', Math.min(shown * 60, 360) + 'ms');
          shown += 1;
          el.classList.add('z-in');
          /* hand transform/transition back to hover styles once revealed */
          window.setTimeout(function () {
            el.classList.remove('z-reveal', 'z-in');
            el.classList.add('z-done');
            el.style.removeProperty('--z-delay');
          }, 1250);
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });

      var candidates = Array.prototype.slice.call(doc.querySelectorAll(revealSelector));
      /* keep innermost elements only — no section+card double animation */
      candidates = candidates.filter(function (el) {
        return !candidates.some(function (other) {
          return other !== el && el.contains(other);
        });
      });
      candidates.forEach(armReveal);

      /* Play (and any dynamic list) renders cards after load — arm those too. */
      if ('MutationObserver' in window) {
        var pending = false;
        new MutationObserver(function (mutations) {
          if (pending) return;
          var added = [];
          mutations.forEach(function (m) {
            Array.prototype.forEach.call(m.addedNodes, function (node) {
              if (node.nodeType !== 1) return;
              if (node.matches && node.matches(revealSelector)) added.push(node);
              if (node.querySelectorAll) {
                Array.prototype.forEach.call(node.querySelectorAll(revealSelector), function (n) {
                  added.push(n);
                });
              }
            });
          });
          if (!added.length) return;
          pending = true;
          window.requestAnimationFrame(function () {
            pending = false;
            added.forEach(armReveal);
          });
        }).observe(body, { childList: true, subtree: true });
      }
    });

    /* ---- subtle card tilt + spotlight (fine pointers only) ----
       Delegated, so dynamically rendered cards work. Panels containing
       inputs/canvases, the player, drawer and visiting card are excluded. */
    init(function () {
      if (reduced || !finePointer) return;
      var tiltSelector = 'a.card, button.card, .service-card, .tool-card, .path, .proof';
      var current = null, rect = null, frame = null, lastEvent = null;

      function eligible(el) {
        return el && !el.querySelector('input, textarea, select, canvas') &&
          !el.closest('.z-drawer, .vcard-wrap, .player, .tool-panel');
      }
      function reset() {
        if (current) {
          current.classList.remove('z-tilting');
          current.style.removeProperty('--z-rx');
          current.style.removeProperty('--z-ry');
        }
        current = null; rect = null;
      }
      function apply() {
        frame = null;
        if (!current || !rect || !lastEvent) return;
        var px = (lastEvent.clientX - rect.left) / rect.width;
        var py = (lastEvent.clientY - rect.top) / rect.height;
        px = Math.min(1, Math.max(0, px));
        py = Math.min(1, Math.max(0, py));
        current.style.setProperty('--z-ry', ((px - 0.5) * 7).toFixed(2) + 'deg');
        current.style.setProperty('--z-rx', ((0.5 - py) * 7).toFixed(2) + 'deg');
        current.style.setProperty('--z-mx', (px * 100).toFixed(1) + '%');
        current.style.setProperty('--z-my', (py * 100).toFixed(1) + '%');
      }
      doc.addEventListener('pointerover', function (e) {
        var el = e.target.closest ? e.target.closest(tiltSelector) : null;
        if (el === current) return;
        reset();
        if (eligible(el)) {
          current = el;
          rect = el.getBoundingClientRect();
          el.classList.add('z-tilting');
        }
      }, { passive: true });
      doc.addEventListener('pointermove', function (e) {
        if (!current) return;
        lastEvent = e;
        if (!frame) frame = window.requestAnimationFrame(apply);
      }, { passive: true });
      doc.addEventListener('pointerout', function (e) {
        if (current && !current.contains(e.relatedTarget)) reset();
      }, { passive: true });
      window.addEventListener('scroll', function () {
        if (current) rect = current.getBoundingClientRect();
      }, { passive: true });
    });

    /* ---- ticker: duplicate content once for a seamless loop ---- */
    init(function () {
      doc.querySelectorAll('.z-ticker').forEach(function (ticker) {
        if (ticker.dataset.zReady) return;
        ticker.dataset.zReady = '1';
        var track = ticker.querySelector('.z-ticker-track');
        if (!track) {
          track = doc.createElement('div');
          track.className = 'z-ticker-track';
          while (ticker.firstChild) track.appendChild(ticker.firstChild);
          ticker.appendChild(track);
        }
        Array.prototype.slice.call(track.children).forEach(function (child) {
          var clone = child.cloneNode(true);
          clone.setAttribute('aria-hidden', 'true');
          if (clone.removeAttribute) clone.removeAttribute('id');
          clone.querySelectorAll('[id]').forEach(function (n) { n.removeAttribute('id'); });
          track.appendChild(clone);
        });
      });
    });

    /* ---- lazy-load images that forgot the attribute ----
       Hero/avatar/visiting-card imagery stays eager. */
    init(function () {
      doc.querySelectorAll('img:not([loading])').forEach(function (img) {
        if (img.closest('.guide-hero, .hero-card, .vcard-wrap, header')) return;
        img.loading = 'lazy';
        if (!img.hasAttribute('decoding')) img.decoding = 'async';
      });
    });

    /* ---- current year, only where a placeholder exists ---- */
    init(function () {
      var year = String(new Date().getFullYear());
      doc.querySelectorAll('[data-year], #year, .year').forEach(function (el) {
        el.textContent = year;
      });
      var footer = doc.querySelector('footer');
      if (footer && /\{\{\s*year\s*\}\}|\[year\]|%YEAR%/i.test(footer.textContent)) {
        var walker = doc.createTreeWalker(footer, NodeFilter.SHOW_TEXT);
        var node;
        while ((node = walker.nextNode())) {
          node.nodeValue = node.nodeValue.replace(/\{\{\s*year\s*\}\}|\[year\]|%YEAR%/gi, year);
        }
      }
    });
  });
})();

/* Decorative arch band above footer on inner pages */
(function(){try{
  if(document.querySelector('.hero-grid'))return;
  var footer=document.querySelector('footer'); if(!footer||document.querySelector('.z-band'))return;
  var arches=''; for(var i=0;i<14;i++){var x=20+i*86; arches+='<path class="'+(i%3===1?'z-arch-gold':'z-arch')+'" d="M'+x+' 74 V38 Q'+(x+34)+' 2 '+(x+68)+' 38 V74"/>';}
  var svg='<svg class="z-band" viewBox="0 0 1200 74" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><circle class="z-sun" cx="1060" cy="26" r="13"/>'+arches+'<line x1="0" y1="73" x2="1200" y2="73" class="z-arch-gold"/></svg>';
  footer.insertAdjacentHTML('beforebegin',svg);
}catch(e){}})();


/* ==========================================================================
   Uniform header: drawer menu, live PKT clock, current-page link.
   Same component on every page (22 Dec 2026). The day/night slider is
   injected above, below the drawer nav links only.
   ========================================================================== */
(function () {
  'use strict';
  function init() {
    var drawer = document.querySelector('[data-z-drawer]');
    var openBtn = document.querySelector('[data-z-menu-open]');
    if (drawer && openBtn) {
      var closeBtn = drawer.querySelector('.z-drawer-close');
      function setOpen(open) {
        drawer.classList.toggle('open', open);
        drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
        openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        document.body.classList.toggle('z-menu-open', open);
        if (open && closeBtn) closeBtn.focus();
        if (!open) openBtn.focus();
      }
      openBtn.addEventListener('click', function () { setOpen(true); });
      drawer.querySelectorAll('[data-z-menu-close]').forEach(function (el) {
        el.addEventListener('click', function () { setOpen(false); });
      });
      drawer.querySelectorAll('nav > a').forEach(function (a) {
        a.addEventListener('click', function () { setOpen(false); });
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && drawer.classList.contains('open')) setOpen(false);
      });
    }
    /* live Pakistan clock in the uniform header */
    var clocks = document.querySelectorAll('[data-z-clock]');
    if (clocks.length) {
      var tick = function () {
        try {
          var t = new Date().toLocaleTimeString('en-GB', {
            timeZone: 'Asia/Karachi', hour12: false,
            hour: '2-digit', minute: '2-digit', second: '2-digit'
          });
          clocks.forEach(function (c) { c.textContent = t; });
        } catch (e) {}
      };
      tick();
      window.setInterval(tick, 1000);
    }
    /* mark current section in the header nav */
    var path = window.location.pathname;
    document.querySelectorAll('.z-nav a').forEach(function (a) {
      var href = a.getAttribute('href');
      if (href && href !== '/' && path.indexOf(href) === 0) {
        a.classList.add('z-current');
        a.setAttribute('aria-current', 'page');
      }
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
})();

/* z-clock-clean: clock shows PKT time only, no repeated city label */
document.addEventListener('DOMContentLoaded',function(){
  document.querySelectorAll('.z-clock').forEach(function(el){
    el.childNodes.forEach(function(n){if(n.nodeType===3)n.textContent=n.textContent.replace(/Karachi\s*/,'');});
  });
  document.querySelectorAll('.d-foot').forEach(function(el){
    el.innerHTML=el.innerHTML.replace(/Karachi, Pakistan<br>/,'');
  });
});

/* ==========================================================================
   BOLD pass (23 Dec 2026): cursor glow + magnetic buttons, desktop only.
   Transform/opacity only; reduced-motion and touch devices untouched.
   ========================================================================== */
(function () {
  'use strict';
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    function start() {
      var glow = document.createElement('div');
      glow.className = 'z-cursor-glow';
      glow.setAttribute('aria-hidden', 'true');
      document.body.appendChild(glow);
      var gx = -9999, gy = -9999, tx = gx, ty = gy, raf = null;
      function loop() {
        gx += (tx - gx) * 0.08; gy += (ty - gy) * 0.08;
        glow.style.transform = 'translate3d(' + gx + 'px,' + gy + 'px,0)';
        if (Math.abs(tx - gx) > 0.5 || Math.abs(ty - gy) > 0.5) {
          raf = window.requestAnimationFrame(loop);
        } else { raf = null; }
      }
      document.addEventListener('pointermove', function (e) {
        tx = e.clientX; ty = e.clientY;
        glow.classList.add('on');
        if (!raf) raf = window.requestAnimationFrame(loop);
      }, { passive: true });
      document.addEventListener('pointerleave', function () {
        glow.classList.remove('on');
      });

      /* magnetic pull on primary buttons + menu button */
      var magSelector = '.btn-primary, .btn-gold, .z-menu-btn';
      var current = null, rect = null;
      document.addEventListener('pointerover', function (e) {
        var el = e.target.closest ? e.target.closest(magSelector) : null;
        if (el === current) return;
        if (current) current.style.removeProperty('translate');
        current = el;
        rect = el ? el.getBoundingClientRect() : null;
      }, { passive: true });
      document.addEventListener('pointermove', function (e) {
        if (!current || !rect) return;
        var dx = e.clientX - (rect.left + rect.width / 2);
        var dy = e.clientY - (rect.top + rect.height / 2);
        current.style.translate = (dx * 0.14).toFixed(1) + 'px ' + (dy * 0.22).toFixed(1) + 'px';
      }, { passive: true });
      document.addEventListener('pointerout', function (e) {
        if (current && !current.contains(e.relatedTarget)) {
          current.style.removeProperty('translate');
          current = null; rect = null;
        }
      }, { passive: true });
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', start);
    } else { start(); }
  } catch (err) { /* never break the page */ }
})();
