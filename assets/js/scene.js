/* =============================================================================
   MRScene — the dot-built phone with a five-layer network inside.
   One generator, two mounts: the full-screen intro and the hero.
   No post-processing; glow comes from additive sprites, so it runs on phones.
   ========================================================================== */
(function () {
  'use strict';

  var THREE = window.THREE;
  if (!THREE) { window.MRScene = null; return; }

  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MINT = 0x2cf2c2, MINT2 = 0x9df7e2, ICE = 0xbfe9ff;

  /* ---------------------------------------------------------------- helpers */
  function glowTexture() {
    var s = 64, c = document.createElement('canvas');
    c.width = c.height = s;
    var x = c.getContext('2d');
    var g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(255,255,255,.85)');
    g.addColorStop(0.55, 'rgba(255,255,255,.25)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, s, s);
    var t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }

  /* rounded-rect signed distance */
  function sdRoundRect(px, py, hw, hh, r) {
    var qx = Math.abs(px) - hw + r, qy = Math.abs(py) - hh + r;
    var ax = Math.max(qx, 0), ay = Math.max(qy, 0);
    return Math.sqrt(ax * ax + ay * ay) + Math.min(Math.max(qx, qy), 0) - r;
  }

  /* Sample the phone: dense on the outline, a lattice across the glass. */
  function phonePoints(quality) {
    var W = 2.42, H = 5.06, R = 0.44;
    var hw = W / 2, hh = H / 2;
    var out = [];
    var step = quality === 'low' ? 0.062 : 0.045;
    for (var y = -hh; y <= hh; y += step) {
      for (var x = -hw; x <= hw; x += step) {
        var d = sdRoundRect(x, y, hw, hh, R);
        var keep = false, size = 1;
        if (d > -0.075 && d < 0.012) { keep = true; size = 1.35; }           // outline
        else if (d < -0.16) {
          var lat = Math.abs(((x + 100) % 0.19) - 0.095) < 0.028 &&
                    Math.abs(((y + 100) % 0.19) - 0.095) < 0.028;
          if (lat) { keep = true; size = 0.8; }                              // glass lattice
        }
        if (keep) {
          var jx = (Math.random() - 0.5) * 0.012, jy = (Math.random() - 0.5) * 0.012;
          var bend = 0.11 * (1 - Math.pow(x / hw, 2)) * (1 - Math.pow(y / hh, 2));
          out.push({ x: x + jx, y: y + jy, z: bend + (Math.random() - 0.5) * 0.01, s: size, c: size > 1 ? 1 : 0.34 });
        }
      }
    }
    /* notch + camera dot */
    out.push({ x: 0, y: hh - 0.16, z: 0.13, s: 2.1, c: 1.4 });
    return out;
  }

  /* five stacked layers, edges between neighbours */
  function buildNet() {
    var layers = [];
    var L = 5, counts = [5, 7, 7, 6, 4];
    var top = 1.72, bottom = -1.72;
    for (var l = 0; l < L; l++) {
      var n = counts[l], nodes = [];
      var y = bottom + (top - bottom) * (l / (L - 1));
      var spread = 0.66 - Math.abs(l - 2) * 0.035;
      for (var i = 0; i < n; i++) {
        var x = n === 1 ? 0 : -spread + (2 * spread) * (i / (n - 1));
        nodes.push(new THREE.Vector3(x + (Math.random() - 0.5) * 0.02, y + (Math.random() - 0.5) * 0.03, 0.14 + Math.random() * 0.03));
      }
      layers.push(nodes);
    }
    return layers;
  }

  /* ------------------------------------------------------------------ scene */
  function buildScene(canvas, quality) {
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: quality !== 'low', alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality === 'low' ? 1.4 : 1.75));
    if ('outputEncoding' in renderer) renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.setClearColor(0x000000, 0);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 120);
    camera.position.set(0, 0, 9);

    var tex = glowTexture();
    var root = new THREE.Group();
    scene.add(root);
    var tilt = new THREE.Group();          /* pointer + scroll rotation */
    root.add(tilt);

    /* ---- phone dots ---- */
    var pts = phonePoints(quality);
    var n = pts.length;
    var pos = new Float32Array(n * 3);
    var home = new Float32Array(n * 3);
    var scattered = new Float32Array(n * 3);
    var sizes = new Float32Array(n);
    var cols = new Float32Array(n * 3);
    var cMint = new THREE.Color(MINT), cIce = new THREE.Color(0x63ffd9);
    for (var i = 0; i < n; i++) {
      var p = pts[i];
      home[i * 3] = p.x; home[i * 3 + 1] = p.y; home[i * 3 + 2] = p.z;
      var r = 9 + Math.random() * 7, th = Math.random() * Math.PI * 2, ph = Math.acos(Math.random() * 2 - 1);
      scattered[i * 3] = r * Math.sin(ph) * Math.cos(th);
      scattered[i * 3 + 1] = r * Math.cos(ph) * 0.7;
      scattered[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th) - 3;
      pos[i * 3] = scattered[i * 3]; pos[i * 3 + 1] = scattered[i * 3 + 1]; pos[i * 3 + 2] = scattered[i * 3 + 2];
      sizes[i] = p.s;
      var cc = (p.c || 0.4) * (0.82 + Math.random() * 0.3);
      cols[i * 3] = cIce.r * cc; cols[i * 3 + 1] = cIce.g * cc; cols[i * 3 + 2] = cIce.b * cc;
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));

    var dotMat = new THREE.PointsMaterial({
      size: 0.052, map: tex, color: 0xffffff, vertexColors: true, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true
    });
    var dots = new THREE.Points(geo, dotMat);
    tilt.add(dots);

    /* soft halo: same cloud, fatter and faint, so the phone reads from a distance */
    var haloMat = new THREE.PointsMaterial({
      size: 0.17, map: tex, color: MINT, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    var halo = new THREE.Points(geo, haloMat);
    tilt.add(halo);

    /* the glass: a barely-there gradient panel behind the network */
    var glassCv = document.createElement('canvas');
    glassCv.width = 256; glassCv.height = 512;
    var gx = glassCv.getContext('2d');
    var gg = gx.createLinearGradient(0, 0, 0, 512);
    gg.addColorStop(0, 'rgba(70,255,215,.20)');
    gg.addColorStop(.45, 'rgba(10,34,44,.42)');
    gg.addColorStop(1, 'rgba(44,242,194,.13)');
    gx.fillStyle = gg;
    var R2 = 46, x0 = 4, y0 = 4, w0 = 248, h0 = 504;
    gx.beginPath();
    gx.moveTo(x0 + R2, y0);
    gx.arcTo(x0 + w0, y0, x0 + w0, y0 + h0, R2);
    gx.arcTo(x0 + w0, y0 + h0, x0, y0 + h0, R2);
    gx.arcTo(x0, y0 + h0, x0, y0, R2);
    gx.arcTo(x0, y0, x0 + w0, y0, R2);
    gx.closePath(); gx.fill();
    var glassTex = new THREE.CanvasTexture(glassCv);
    var glass = new THREE.Mesh(
      new THREE.PlaneGeometry(2.06, 4.6),
      new THREE.MeshBasicMaterial({ map: glassTex, transparent: true, opacity: 0, depthWrite: false })
    );
    glass.position.z = 0.03;
    tilt.add(glass);

    /* reflection on the floor */
    var reflMat = new THREE.PointsMaterial({
      size: 0.05, map: tex, color: MINT, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    var refl = new THREE.Points(geo, reflMat);
    refl.scale.y = -1;
    refl.position.y = -5.35;
    tilt.add(refl);

    /* a sparse set of brighter edge dots for depth */
    var bigGeo = new THREE.BufferGeometry();
    var bigPos = new Float32Array(n * 3), bigCount = 0;
    for (var b = 0; b < n; b++) {
      if (sizes[b] > 1.2) {
        bigPos[bigCount * 3] = home[b * 3];
        bigPos[bigCount * 3 + 1] = home[b * 3 + 1];
        bigPos[bigCount * 3 + 2] = home[b * 3 + 2];
        bigCount++;
      }
    }
    bigGeo.setAttribute('position', new THREE.BufferAttribute(bigPos.subarray(0, bigCount * 3), 3));
    var bigMat = new THREE.PointsMaterial({ size: 0.075, map: tex, color: MINT2, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    var bigDots = new THREE.Points(bigGeo, bigMat);
    tilt.add(bigDots);

    /* ---- network inside ---- */
    var layers = buildNet();
    var nodeGroups = [];
    layers.forEach(function (nodes) {
      var g = new THREE.BufferGeometry();
      var arr = new Float32Array(nodes.length * 3);
      nodes.forEach(function (v, k) { arr[k * 3] = v.x; arr[k * 3 + 1] = v.y; arr[k * 3 + 2] = v.z; });
      g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
      var m = new THREE.PointsMaterial({ size: 0.115, map: tex, color: MINT2, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      var o = new THREE.Points(g, m);
      tilt.add(o);
      nodeGroups.push(o);
    });

    var edges = [];
    for (var l = 0; l < layers.length - 1; l++) {
      var next = layers[l + 1];
      layers[l].forEach(function (a, ai) {
        var sorted = next.slice().sort(function (p1, p2) {
          return Math.abs(p1.x - a.x) - Math.abs(p2.x - a.x);
        });
        var take = Math.min(sorted.length, ai % 3 === 0 ? 3 : 2);
        for (var k = 0; k < take; k++) edges.push([a, sorted[k]]);
      });
    }
    var ePos = new Float32Array(edges.length * 6);
    edges.forEach(function (e, k) {
      ePos[k * 6] = e[0].x; ePos[k * 6 + 1] = e[0].y; ePos[k * 6 + 2] = e[0].z;
      ePos[k * 6 + 3] = e[1].x; ePos[k * 6 + 4] = e[1].y; ePos[k * 6 + 5] = e[1].z;
    });
    var eGeo = new THREE.BufferGeometry();
    eGeo.setAttribute('position', new THREE.BufferAttribute(ePos, 3));
    var eMat = new THREE.LineBasicMaterial({ color: MINT, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    var edgeLines = new THREE.LineSegments(eGeo, eMat);
    tilt.add(edgeLines);

    /* ---- pulses ---- */
    var PULSES = quality === 'low' ? 14 : 26;
    var pulseData = [];
    var pPos = new Float32Array(PULSES * 3);
    for (var q = 0; q < PULSES; q++) {
      var e2 = edges[(Math.random() * edges.length) | 0];
      pulseData.push({ a: e2[0], b: e2[1], t: Math.random(), sp: 0.35 + Math.random() * 0.5 });
      pPos[q * 3] = e2[0].x; pPos[q * 3 + 1] = e2[0].y; pPos[q * 3 + 2] = e2[0].z;
    }
    var pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    var pMat = new THREE.PointsMaterial({ size: 0.16, map: tex, color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    var pulses = new THREE.Points(pGeo, pMat);
    tilt.add(pulses);

    /* ---- floor ring ---- */
    var RING = 110, ringArr = new Float32Array(RING * 3);
    for (var rr = 0; rr < RING; rr++) {
      var ang = (rr / RING) * Math.PI * 2;
      ringArr[rr * 3] = Math.cos(ang) * 1.85;
      ringArr[rr * 3 + 1] = -2.72;
      ringArr[rr * 3 + 2] = Math.sin(ang) * 1.85;
    }
    var rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.BufferAttribute(ringArr, 3));
    var ringMat = new THREE.PointsMaterial({ size: 0.05, map: tex, color: MINT, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    var ring = new THREE.Points(rGeo, ringMat);
    root.add(ring);

    /* ------------------------------------------------------------------ view */
    var view = { w: 1, h: 1, rectH: 1, rectCX: 0.5, rectCY: 0.5, z: 9 };
    function applyView() {
      var tan = Math.tan((camera.fov * Math.PI / 180) / 2);
      var upp = (2 * view.z * tan) / view.h;                 /* world units per pixel */
      var px = (view.rectCX * view.w - view.w / 2) * upp;
      var py = -(view.rectCY * view.h - view.h / 2) * upp;
      root.position.set(px, py, 0);
    }
    function frame(rectPx, canvasW, canvasH, zOverride) {
      view.w = canvasW; view.h = canvasH;
      view.rectH = Math.max(rectPx, 1);
      view.rectCX = 0.5; view.rectCY = 0.5;
      var tan = Math.tan((camera.fov * Math.PI / 180) / 2);
      var PHONE_H = 5.06;
      view.z = zOverride != null ? zOverride : (PHONE_H * canvasH) / (2 * tan * view.rectH);
      camera.position.z = view.z;
      applyView();
    }
    function frameAt(rect) {
      var w = canvas.clientWidth || canvas.width, h = canvas.clientHeight || canvas.height;
      if (!w || !h) return;
      var tan = Math.tan((camera.fov * Math.PI / 180) / 2);
      view.w = w; view.h = h;
      view.rectH = Math.max(rect.h, 1);
      view.rectCX = (rect.x + rect.w / 2) / w;
      view.rectCY = (rect.y + rect.h / 2) / h;
      view.z = (5.06 * h) / (2 * tan * view.rectH);
      camera.position.z = view.z;
      applyView();
    }
    function resize() {
      var w = canvas.clientWidth || canvas.width, h = canvas.clientHeight || canvas.height;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      view.w = w; view.h = h;
      if (view.rectH > 1) frame(view.rectH, w, h);
    }
    if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
    else window.addEventListener('resize', resize);

    /* --------------------------------------------------------------- animation */
    var state = { assemble: 0, netReveal: 0, ringReveal: 0, pointerX: 0, pointerY: 0, tx: 0, ty: 0, scroll: 0, alive: true };
    var clock = new THREE.Clock();
    var raf = null;

    function assemblePositions(t) {
      /* t 0..1, staggered per point */
      for (var i2 = 0; i2 < n; i2++) {
        var k = (t * 1.55) - (i2 / n) * 0.55;
        k = Math.max(0, Math.min(1, k));
        var e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        pos[i2 * 3] = scattered[i2 * 3] + (home[i2 * 3] - scattered[i2 * 3]) * e;
        pos[i2 * 3 + 1] = scattered[i2 * 3 + 1] + (home[i2 * 3 + 1] - scattered[i2 * 3 + 1]) * e;
        pos[i2 * 3 + 2] = scattered[i2 * 3 + 2] + (home[i2 * 3 + 2] - scattered[i2 * 3 + 2]) * e;
      }
      geo.attributes.position.needsUpdate = true;
    }

    function tick() {
      if (!state.alive) return;
      var dt = Math.min(clock.getDelta(), 0.05);
      var time = clock.elapsedTime;

      state.tx += (state.pointerX - state.tx) * Math.min(1, dt * 3.2);
      state.ty += (state.pointerY - state.ty) * Math.min(1, dt * 3.2);

      tilt.rotation.y = state.tx * 0.42 + Math.sin(time * 0.32) * 0.055 + state.scroll * 0.5;
      tilt.rotation.x = -state.ty * 0.3 + Math.sin(time * 0.24 + 1) * 0.03;
      tilt.position.y = Math.sin(time * 0.8) * 0.028;

      ring.rotation.y = time * 0.14;

      if (state.assemble > 0) assemblePositions(state.assemble);
      var asm = Math.min(1, state.assemble * 1.6);
      dotMat.opacity = asm;
      bigMat.opacity = asm;
      haloMat.opacity = asm * 0.15;
      glass.material.opacity = asm * 0.9;
      reflMat.opacity = asm * 0.12;
      ringMat.opacity = state.ringReveal * 0.45;

      /* layers light up in sequence, then breathe */
      var lit = state.netReveal;
      nodeGroups.forEach(function (o, idx) {
        var local = Math.max(0, Math.min(1, (lit * layers.length) - idx));
        o.material.opacity = local * (0.85 + 0.15 * Math.sin(time * 2 + idx));
        o.scale.setScalar(1 + (1 - local) * 0.25);
      });
      eMat.opacity = Math.max(0, lit - 0.55) * 0.34;

      var pOp = Math.max(0, lit - 0.7) * 1.1;
      pMat.opacity = pOp;
      if (pOp > 0.01) {
        var arr = pGeo.attributes.position.array;
        for (var p2 = 0; p2 < PULSES; p2++) {
          var d = pulseData[p2];
          d.t += dt * d.sp;
          if (d.t > 1) {
            d.t = 0;
            var ne = edges[(Math.random() * edges.length) | 0];
            d.a = ne[0]; d.b = ne[1];
          }
          var tt = d.t;
          arr[p2 * 3] = d.a.x + (d.b.x - d.a.x) * tt;
          arr[p2 * 3 + 1] = d.a.y + (d.b.y - d.a.y) * tt;
          arr[p2 * 3 + 2] = d.a.z + (d.b.z - d.a.z) * tt + 0.02;
        }
        pGeo.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    }

    resize();
    raf = requestAnimationFrame(tick);

    return {
      state: state,
      resize: resize,
      frame: frame,
      frameAt: frameAt,
      start: function () { if (!raf) { clock.start(); raf = requestAnimationFrame(tick); } },
      stop: function () { if (raf) { cancelAnimationFrame(raf); raf = null; } },
      setPointer: function (x, y) { state.pointerX = x; state.pointerY = y; },
      setScroll: function (v) { state.scroll = v; },
      dispose: function () {
        state.alive = false;
        this.stop();
        scene.traverse(function (o) {
          if (o.geometry) o.geometry.dispose();
          if (o.material) { if (o.material.map && o.material.map.dispose) o.material.map.dispose(); o.material.dispose(); }
        });
        renderer.dispose();
      }
    };
  }

  /* ================================================================== public */
  var MR = {
    available: true,
    quality: function () {
      var w = window.innerWidth, mem = navigator.deviceMemory || 4;
      return (w < 700 || mem < 4) ? 'low' : 'high';
    },

    /* full-screen cinematic: assemble → light the layers → dock into the hero */
    intro: function (canvas, opts) {
      opts = opts || {};
      var done = false, finished = false;
      var DUR = REDUCED ? 1.2 : 7.0;
      var scene = buildScene(canvas, MR.quality());
      var t0 = performance.now();

      var grow = 0.9;
      function frameIntro() {
        var h = canvas.clientHeight, w = canvas.clientWidth;
        var target = Math.min(h * 0.62, (w * 0.78) / 0.478) * grow;
        scene.frame(target, w, h);
      }
      frameIntro();
      window.addEventListener('resize', frameIntro);

      scene.start();

      function loop(now) {
        if (finished) return;
        var t = Math.min(1, (now - t0) / (DUR * 1000));
        scene.state.assemble = Math.min(1, t / 0.42);
        scene.state.netReveal = Math.max(0, Math.min(1, (t - 0.3) / 0.45));
        scene.state.ringReveal = Math.min(1, t / 0.5);
        if (opts.onProgress) opts.onProgress(t);
        if (t >= 1) { finish(); return; }
        requestAnimationFrame(loop);
      }
      requestAnimationFrame(loop);

      function finish() {
        if (finished) return;
        finished = true;
        window.removeEventListener('resize', frameIntro);
        if (opts.onDone) opts.onDone();
      }

      return {
        skip: finish,
        zoom: function (p) { grow = 0.88 + 0.14 * p; frameIntro(); },
        frameAt: function (rect) { scene.frameAt(rect); },
        dispose: function () { window.removeEventListener('resize', frameIntro); scene.dispose(); }
      };
    },

    /* persistent hero scene: keeps the phone, idles, reacts to pointer + scroll */
    hero: function (canvas) {
      var scene = buildScene(canvas, MR.quality());
      scene.state.assemble = 1;
      scene.state.netReveal = 1;
      scene.state.ringReveal = 1;
      function frameHero() {
        var w = canvas.clientWidth, h = canvas.clientHeight;
        if (!w || !h) return;
        scene.frame(h * 0.86, w, h);
      }
      frameHero();
      window.addEventListener('resize', frameHero);
      scene.start();

      var visible = true;
      if (window.IntersectionObserver) {
        new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            visible = e.isIntersecting;
            if (visible) scene.start(); else scene.stop();
          });
        }, { threshold: 0.02 }).observe(canvas);
      }
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) scene.stop(); else if (visible) scene.start();
      });

      return {
        scene: scene,
        frame: frameHero,
        setPointer: scene.setPointer,
        setScroll: scene.setScroll,
        dispose: function () { window.removeEventListener('resize', frameHero); scene.dispose(); }
      };
    }
  };

  window.MRScene = MR;
})();
