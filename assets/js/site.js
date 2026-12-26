/* Interaction layer: nav state, scroll reveals, counters, cursor,
   magnetic buttons, pinned STELLARIS gallery. All optional-safe. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var desktop = window.matchMedia('(min-width: 1001px)');

  /* ---------- nav ---------- */
  var nav = document.getElementById('nav');
  var progress = document.getElementById('progress');
  var burger = document.getElementById('burger');
  var mobileMenu = document.getElementById('mobileMenu');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle('solid', y > 40);
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    }
    updateGallery();
    updateActive(y);
  }

  if (burger && mobileMenu) {
    burger.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      mobileMenu.setAttribute('aria-hidden', open ? 'false' : 'true');
    });
    mobileMenu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        document.body.classList.remove('menu-open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- active section ---------- */
  var sections = ['work', 'about', 'stack', 'path', 'contact']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  function updateActive(y) {
    if (!navLinks.length) return;
    var mid = y + window.innerHeight * 0.35;
    var current = null;
    sections.forEach(function (s) { if (s.offsetTop <= mid) current = s.id; });
    navLinks.forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  }

  /* ---------- reveals ---------- */
  var revealables = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealables.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 70 + 'ms';
      io.observe(el);
    });
  } else {
    revealables.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- counters ---------- */
  function animateCount(el) {
    var to = parseFloat(el.getAttribute('data-count')) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduce) { el.textContent = to.toLocaleString('en-US') + suffix; return; }
    var t0 = performance.now();
    var dur = 1500;
    function step(now) {
      var p = Math.min((now - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var v = Math.round(to * eased);
      el.textContent = v.toLocaleString('en-US') + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var stats = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCount(e.target); sio.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    stats.forEach(function (el) { sio.observe(el); });
  } else {
    stats.forEach(animateCount);
  }

  /* ---------- pinned gallery ---------- */
  var flagship = document.getElementById('stellaris');
  var gallery = document.getElementById('gallery');
  var flagBar = document.getElementById('flagBar');

  function updateGallery() {
    if (!flagship || !gallery || !flagBar) return;
    if (!desktop.matches || reduce) {
      gallery.style.transform = '';
      flagBar.style.transform = '';
      return;
    }
    var rect = flagship.getBoundingClientRect();
    var span = flagship.offsetHeight - window.innerHeight;
    if (span <= 0) return;
    var p = Math.min(Math.max(-rect.top / span, 0), 1);
    var overflow = gallery.scrollWidth - gallery.parentElement.clientWidth + 40;
    gallery.style.transform = 'translate3d(' + (-p * Math.max(overflow, 0)) + 'px,0,0)';
    flagBar.style.transform = 'scaleX(' + p + ')';
  }

  /* ---------- magnetic buttons ---------- */
  if (fine && !reduce) {
    document.querySelectorAll('[data-magnetic]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - r.left - r.width / 2) / r.width;
        var dy = (e.clientY - r.top - r.height / 2) / r.height;
        el.style.transform = 'translate(' + dx * 10 + 'px,' + dy * 8 + 'px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------- custom cursor ---------- */
  if (fine && !reduce) {
    var ring = document.querySelector('.cursor');
    var dot = document.querySelector('.cursor-dot');
    if (ring && dot) {
      var rx = window.innerWidth / 2, ry = window.innerHeight / 2, tx = rx, ty = ry;
      window.addEventListener('pointermove', function (e) {
        tx = e.clientX; ty = e.clientY;
        dot.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0)';
        document.body.classList.add('cursor-ready');
      }, { passive: true });
      (function loop() {
        rx += (tx - rx) * 0.16; ry += (ty - ry) * 0.16;
        ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)';
        requestAnimationFrame(loop);
      })();
      document.querySelectorAll('a,button').forEach(function (el) {
        el.addEventListener('pointerenter', function () { document.body.classList.add('cursor-hot'); });
        el.addEventListener('pointerleave', function () { document.body.classList.remove('cursor-hot'); });
      });
    }
  }

  /* ---------- gentle parallax on work media ---------- */
  if (!reduce && fine) {
    var media = document.querySelectorAll('.work-media img');
    if (media.length) {
      window.addEventListener('scroll', function () {
        media.forEach(function (img) {
          var r = img.parentElement.getBoundingClientRect();
          if (r.bottom < -100 || r.top > window.innerHeight + 100) return;
          var rel = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
          img.style.setProperty('--py', (rel * -14).toFixed(1) + 'px');
        });
      }, { passive: true });
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();
})();
