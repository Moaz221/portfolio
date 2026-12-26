/* =============================================================================
   Site behaviour: intro sequence, handoff, nav, reveals, filters, video modal,
   gallery drag, counters, contact form, sound.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var body = document.body;
  var introEl = $('#intro');
  var introCanvas = $('#introCanvas');
  var introCap = $('#introCap');
  var introPct = $('#introPct');
  var introBar = $('#introBar');
  var introState = $('#introState');
  var introSkip = $('#introSkip');
  var stage = $('#stage');
  var heroCanvas = $('#heroCanvas');

  var MR = window.MRScene;
  var hero = null;
  var introCtl = null;
  var heroStarted = false;

  /* ------------------------------------------------------------------ sound */
  var audio = null;
  var soundOn = false;
  function ac() {
    if (!audio) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      audio = new C();
    }
    if (audio.state === 'suspended') audio.resume();
    return audio;
  }
  function tone(freq, dur, type, gain) {
    if (!soundOn) return;
    var ctx = ac(); if (!ctx) return;
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.value = 0;
    o.connect(g); g.connect(ctx.destination);
    var t = ctx.currentTime;
    g.gain.linearRampToValueAtTime(gain || 0.045, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function sweep() {
    if (!soundOn) return;
    var ctx = ac(); if (!ctx) return;
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(120, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(520, ctx.currentTime + 1.4);
    g.gain.value = 0.0001;
    o.connect(g); g.connect(ctx.destination);
    g.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.6);
    o.start(); o.stop(ctx.currentTime + 1.7);
  }
  var soundBtn = $('#soundBtn');
  if (soundBtn) {
    soundBtn.addEventListener('click', function () {
      soundOn = !soundOn;
      soundBtn.setAttribute('aria-pressed', String(soundOn));
      $('#soundTxt').textContent = soundOn ? 'SOUND ON' : 'SOUND OFF';
      if (soundOn) { ac(); tone(660, 0.18, 'sine', 0.05); setTimeout(function () { tone(990, 0.22, 'sine', 0.04); }, 90); }
    });
  }

  /* ------------------------------------------------------------------- hero */
  function startHero() {
    if (heroStarted) return;
    heroStarted = true;
    if (MR && heroCanvas) {
      try { hero = MR.hero(heroCanvas); } catch (e) { hero = null; }
    }
    animateCounters();
  }

  function animateCounters() {
    $$('[data-count]').forEach(function (el) {
      var target = parseInt(el.getAttribute('data-count'), 10);
      if (!target) { el.textContent = '0'; return; }
      if (reduced) { el.textContent = target.toLocaleString('en-US'); return; }
      var start = performance.now(), dur = 1400 + Math.random() * 500;
      function step(now) {
        var p = Math.min(1, (now - start) / dur);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * e).toLocaleString('en-US');
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  /* ------------------------------------------------------------------ intro */
  var CAPS = [
    { t: 0.05, html: 'Building the device.<span class="sub">Android · Kotlin · Compose</span>' },
    { t: 0.40, html: 'Five layers of intelligence inside it.<span class="sub">On-device inference</span>' },
    { t: 0.70, html: 'Beni Suef, Egypt — shipped everywhere.<span class="sub">Moaz Ragab · 2026</span>' }
  ];
  var capShown = -1;

  function setCap(i) {
    if (i === capShown || !introCap) return;
    capShown = i;
    if (i < 0) { introCap.classList.remove('on'); introCap.innerHTML = ''; return; }
    introCap.innerHTML = CAPS[i].html;
    introCap.classList.add('on');
  }

  var SKIP_KEY = 'mr-intro-played';
  var skipIntro = false;
  try { skipIntro = sessionStorage.getItem(SKIP_KEY) === '1'; } catch (e) {}
  if (location.search.indexOf('intro=off') > -1) skipIntro = true;
  if (!MR || !introCanvas) skipIntro = true;

  function unlock() {
    body.classList.remove('is-locked');
    body.classList.add('ready');
  }

  function handoff(instant) {
    if (!introEl || introEl.classList.contains('is-done')) return;
    try { sessionStorage.setItem(SKIP_KEY, '1'); } catch (e) {}
    var finish = function () {
      introEl.classList.add('is-done');
      startHero();
      unlock();
      setTimeout(function () {
        introEl.style.display = 'none';
        if (introCtl) { try { introCtl.dispose(); } catch (e) {} introCtl = null; }
      }, 800);
    };
    if (instant || reduced || !introCtl) { finish(); return; }

    /* dock the phone into the hero slot before the crossfade */
    var w = window.innerWidth, h = window.innerHeight;
    var t = Math.min(h * 0.66, w * 0.62);
    var from = { x: (w - t * 0.478) / 2, y: (h - t) / 2, w: t * 0.478, h: t };
    var to = stage ? stage.getBoundingClientRect() : from;
    var t0 = performance.now(), DUR = 720;
    function step(now) {
      var p = Math.min(1, (now - t0) / DUR);
      var e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      introCtl.frameAt({
        x: from.x + (to.x - from.x) * e,
        y: from.y + (to.y - from.y) * e,
        w: from.w + (to.w - from.w) * e,
        h: from.h + (to.h - from.h) * e
      });
      if (p < 1) requestAnimationFrame(step);
      else finish();
    }
    requestAnimationFrame(step);
  }

  function runIntro() {
    if (!introEl) return;
    try {
      introCtl = MR.intro(introCanvas, {
        onProgress: function (p) {
          if (introPct) introPct.textContent = String(Math.round(p * 100)).padStart(3, '0');
          if (introBar) introBar.style.width = (p * 100).toFixed(1) + '%';
          if (introState) {
            introState.textContent = p < 0.3 ? 'ASSEMBLING' : p < 0.62 ? 'TRAINING LAYERS' : p < 0.9 ? 'SHIPPING' : 'READY';
          }
          var idx = -1;
          for (var i = 0; i < CAPS.length; i++) if (p >= CAPS[i].t) idx = i;
          setCap(idx);
        },
        onDone: function () { setCap(-1); handoff(false); }
      });
    } catch (e) {
      handoff(true);
      return;
    }
    if (soundOn) sweep();
    if (introSkip) {
      introSkip.addEventListener('click', function () { handoff(false); });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && introEl && !introEl.classList.contains('is-done')) handoff(false);
    });
    window.addEventListener('pointermove', function (e) {
      if (introCtl) {
        var nx = (e.clientX / window.innerWidth) * 2 - 1;
        var ny = (e.clientY / window.innerHeight) * 2 - 1;
        if (introCtl.setPointer) introCtl.setPointer(nx, ny);
      }
    }, { passive: true });
  }

  if (skipIntro) {
    if (introEl) introEl.style.display = 'none';
    unlock();
    startHero();
  } else {
    runIntro();
  }

  /* ------------------------------------------------------------ hero pointer */
  window.addEventListener('pointermove', function (e) {
    if (!hero) return;
    hero.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
  }, { passive: true });

  /* --------------------------------------------------------------- scroll ui */
  var progress = $('#scrollProgress');
  var nav = $('#nav');
  var lastY = window.scrollY;
  function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    if (nav) nav.classList.toggle('solid', y > 24);
    if (hero && !reduced) hero.setScroll(Math.min(1, y / (window.innerHeight || 1)) * 0.22);
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------ active links */
  var links = $$('.nav-links a');
  var sections = $$('main section[id]');
  if (window.IntersectionObserver && sections.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = '#' + en.target.id;
        links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === id); });
        $$('.rail a').forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { io.observe(s); });
  }

  /* ---------------------------------------------------------------- reveals */
  var revealEls = $$('.reveal');
  if (window.IntersectionObserver && !reduced) {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); rio.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    revealEls.forEach(function (el) { rio.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }
  /* safety net: never leave content invisible if the observer misses */
  setTimeout(function () {
    var shown = document.querySelectorAll('.reveal.in').length;
    if (shown < revealEls.length * 0.4) revealEls.forEach(function (el) { el.classList.add('in'); });
  }, 3000);

  /* ------------------------------------------------------------------- menu */
  var burger = $('#burger'), menu = $('#menu');
  function toggleMenu(force) {
    if (!burger || !menu) return;
    var open = force != null ? force : burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', String(!open));
    body.classList.toggle('is-locked', open);
    if (open) tone(520, 0.1, 'sine', 0.03);
  }
  if (burger) burger.addEventListener('click', function () { toggleMenu(); });
  if (menu) $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { toggleMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') toggleMenu(false); });

  /* ---------------------------------------------------------------- filters */
  var filters = $$('.filter');
  var cards = $$('#grid .card');
  var empty = $('#gridEmpty');
  filters.forEach(function (f) {
    f.addEventListener('click', function () {
      filters.forEach(function (x) { x.classList.remove('is-on'); });
      f.classList.add('is-on');
      var cat = f.getAttribute('data-filter');
      var shown = 0;
      cards.forEach(function (c) {
        var cats = (c.getAttribute('data-cat') || '').split(/\s+/);
        var ok = cat === 'all' || cats.indexOf(cat) > -1;
        c.hidden = !ok;
        if (ok) shown++;
      });
      if (empty) empty.hidden = shown > 0;
      tone(700, 0.09, 'triangle', 0.025);
    });
  });

  /* ------------------------------------------------------------ gallery drag */
  var gallery = $('#gallery');
  if (gallery) {
    var down = false, sx = 0, sl = 0, moved = false;
    gallery.addEventListener('pointerdown', function (e) {
      down = true; moved = false; sx = e.clientX; sl = gallery.scrollLeft;
      gallery.classList.add('dragging');
      gallery.setPointerCapture && gallery.setPointerCapture(e.pointerId);
    });
    gallery.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 4) moved = true;
      gallery.scrollLeft = sl - dx;
    });
    function up() { down = false; gallery.classList.remove('dragging'); }
    gallery.addEventListener('pointerup', up);
    gallery.addEventListener('pointercancel', up);
    gallery.addEventListener('pointerleave', up);
    gallery.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { gallery.scrollBy({ left: 180, behavior: 'smooth' }); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { gallery.scrollBy({ left: -180, behavior: 'smooth' }); e.preventDefault(); }
    });
  }

  /* -------------------------------------------------------------- video modal */
  var modal = $('#modal'), modalFrame = $('#modalFrame'), modalTitle = $('#modalTitle'), modalClose = $('#modalClose');
  var lastFocus = null;
  function openVideo(kind, id, title) {
    if (!modal) return;
    lastFocus = document.activeElement;
    var src = kind === 'vimeo'
      ? 'https://player.vimeo.com/video/' + id + '?autoplay=1&title=0&byline=0&portrait=0'
      : 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1';
    modalFrame.className = 'modal-frame' + (kind === 'vimeo' ? ' vertical' : '');
    modalFrame.innerHTML = '<iframe src="' + src + '" title="' + (title || 'Demo') + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>';
    if (modalTitle) modalTitle.textContent = title || 'Demo';
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    body.classList.add('is-locked');
    if (modalClose) modalClose.focus();
  }
  function closeVideo() {
    if (!modal || !modal.classList.contains('open')) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    modalFrame.innerHTML = '';
    body.classList.remove('is-locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $$('[data-video]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-video').split(':');
      openVideo(v[0], v[1], b.getAttribute('data-vtitle'));
      tone(600, 0.12, 'sine', 0.03);
    });
  });
  if (modalClose) modalClose.addEventListener('click', closeVideo);
  if (modal) modal.addEventListener('click', function (e) { if (e.target === modal) closeVideo(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeVideo(); });

  /* ------------------------------------------------------------- contact form */
  var form = $('#contactForm'), formStatus = $('#formStatus'), formSend = $('#formSend');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var btn = formSend;
      btn.disabled = true;
      var label = btn.textContent;
      btn.textContent = 'Sending…';
      if (formStatus) { formStatus.textContent = ''; formStatus.classList.remove('err'); }
      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      }).then(function (r) {
        if (r.ok) {
          if (formStatus) formStatus.textContent = 'SENT — I WILL REPLY WITHIN A DAY.';
          form.reset();
          tone(880, 0.2, 'sine', 0.04);
        } else {
          throw new Error('bad status ' + r.status);
        }
      }).catch(function () {
        if (formStatus) {
          formStatus.classList.add('err');
          formStatus.innerHTML = 'COULD NOT SEND — EMAIL ME AT <a href="mailto:moazragab652@gmail.com" style="text-decoration:underline">MOAZRAGAB652@GMAIL.COM</a>';
        }
      }).then(function () {
        btn.disabled = false;
        btn.textContent = label;
      });
    });
  }

  /* ------------------------------------------------------------------- misc */
  var year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  $$('[data-magnetic]').forEach(function (el) {
    if (reduced) return;
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      var mx = (e.clientX - r.left) / r.width - 0.5;
      var my = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = 'translate(' + (mx * 8).toFixed(1) + 'px,' + (my * 6 - 2).toFixed(1) + 'px)';
    });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; });
  });

  $$('.btn, .contact-row, .filter').forEach(function (el) {
    el.addEventListener('pointerenter', function () { tone(1180, 0.06, 'sine', 0.012); });
  });

  /* smooth in-page anchors with sticky-nav offset */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (!id || id === '#' || id.length < 2) return;
      var t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      var y = t.getBoundingClientRect().top + window.scrollY - 62;
      window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
    });
  });
})();
