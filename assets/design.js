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
      if (el.closest('.drawer, .vcard-wrap, .ticker, .z-ticker')) return;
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
          !el.closest('.drawer, .vcard-wrap, .player, .tool-panel');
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
