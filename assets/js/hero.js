/* Hero field: a phone drawn in points, with a neural net running inside it.
   Hand-written WebGL, no library. Pauses off-screen, falls back to CSS. */
(function () {
  var canvas = document.getElementById('gl');
  if (!canvas) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var smallQuery = window.matchMedia('(max-width: 820px)');
  function fallback() { document.body.classList.add('no-gl'); }

  if (reduce.matches) { fallback(); return; }

  var gl = null;
  try {
    gl = canvas.getContext('webgl', { antialias: false, alpha: true, powerPreference: 'high-performance' })
      || canvas.getContext('experimental-webgl', { antialias: false, alpha: true });
  } catch (e) { gl = null; }
  if (!gl) { fallback(); return; }

  var SMALL = smallQuery.matches;
  var rnd = Math.random;

  /* ---------------- geometry ---------------- */
  function rrectOutline(hw, hh, r, count) {
    var pieces = [];
    function line(ax, ay, bx, by) {
      pieces.push({ a: 0, ax: ax, ay: ay, bx: bx, by: by,
        len: Math.sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay)) });
    }
    function arc(cx, cy, rad, a0, a1) {
      pieces.push({ a: 1, cx: cx, cy: cy, rad: rad, a0: a0, a1: a1, len: Math.abs(a1 - a0) * rad });
    }
    line(-hw + r, hh, hw - r, hh);
    arc(hw - r, hh - r, r, Math.PI / 2, 0);
    line(hw, hh - r, hw, -hh + r);
    arc(hw - r, -hh + r, r, 0, -Math.PI / 2);
    line(hw - r, -hh, -hw + r, -hh);
    arc(-hw + r, -hh + r, r, -Math.PI / 2, -Math.PI);
    line(-hw, -hh + r, -hw, hh - r);
    arc(-hw + r, hh - r, r, Math.PI, Math.PI / 2);

    var total = 0, i;
    for (i = 0; i < pieces.length; i++) total += pieces[i].len;

    var out = [];
    for (i = 0; i < count; i++) {
      var d = (i / count) * total, k = 0, p = pieces[0];
      while (k < pieces.length - 1 && d > p.len) { d -= p.len; k++; p = pieces[k]; }
      var u = p.len ? Math.min(d / p.len, 1) : 0;
      if (p.a) {
        var ang = p.a0 + (p.a1 - p.a0) * u;
        out.push([p.cx + Math.cos(ang) * p.rad, p.cy + Math.sin(ang) * p.rad]);
      } else {
        out.push([p.ax + (p.bx - p.ax) * u, p.ay + (p.by - p.ay) * u]);
      }
    }
    return out;
  }

  var HW = 0.72, HH = 1.52, RR = 0.24;
  var pts = [];
  function add(x, y, z, size, seed) { pts.push([x, y, z, size, seed]); }

  /* phone frame: three concentric passes give the edge some thickness */
  var rings = SMALL
    ? [{ k: 1.0, n: 340 }, { k: 1.004, n: 270 }, { k: 0.996, n: 270 }]
    : [{ k: 1.0, n: 760 }, { k: 1.004, n: 580 }, { k: 0.996, n: 580 }];
  for (var ri = 0; ri < rings.length; ri++) {
    var o = rrectOutline(HW * rings[ri].k, HH * rings[ri].k, RR, rings[ri].n);
    for (var oi = 0; oi < o.length; oi++) {
      add(o[oi][0] + (rnd() - 0.5) * 0.0035, o[oi][1] + (rnd() - 0.5) * 0.0035,
        (rnd() - 0.5) * 0.03, 0.86, 0.7 + rnd() * 0.3);
    }
  }

  /* speaker slot and home bar */
  for (var si = 0; si < 34; si++) add(-0.15 + (si / 33) * 0.30, HH - 0.135, 0, 0.75, 0.35);
  for (var hi = 0; hi < 54; hi++) add(-0.19 + (hi / 53) * 0.38, -HH + 0.135, 0, 0.8, 0.3);

  /* the net inside the screen: layers stacked down the phone */
  var layers = [
    { y: 0.92, n: SMALL ? 3 : 4, w: 0.30 },
    { y: 0.47, n: SMALL ? 4 : 6, w: 0.42 },
    { y: 0.00, n: SMALL ? 5 : 7, w: 0.46 },
    { y: -0.47, n: SMALL ? 4 : 6, w: 0.42 },
    { y: -0.92, n: SMALL ? 3 : 4, w: 0.30 }
  ];
  var nodes = [];
  for (var li = 0; li < layers.length; li++) {
    var L = layers[li], row = [];
    for (var ni = 0; ni < L.n; ni++) {
      var nx = L.n === 1 ? 0 : -L.w + (2 * L.w) * (ni / (L.n - 1));
      row.push([nx + (rnd() - 0.5) * 0.02, L.y + (rnd() - 0.5) * 0.02, (rnd() - 0.5) * 0.07]);
    }
    nodes.push(row);
  }

  for (var n0 = 0; n0 < nodes.length; n0++) {
    for (var n1 = 0; n1 < nodes[n0].length; n1++) {
      var np = nodes[n0][n1];
      for (var nk = 0; nk < 9; nk++) {
        var aa = rnd() * Math.PI * 2, bb = Math.acos(2 * rnd() - 1), rr2 = 0.024 * Math.cbrt(rnd());
        add(np[0] + Math.sin(bb) * Math.cos(aa) * rr2,
            np[1] + Math.sin(bb) * Math.sin(aa) * rr2,
            np[2] + Math.cos(bb) * rr2, 1.85, 0.85 + rnd() * 0.15);
      }
    }
  }

  /* faint screen texture */
  var gx0 = -0.58, gx1 = 0.58, gy0 = -1.22, gy1 = 1.22;
  var sx = SMALL ? 0.165 : 0.115, sy = SMALL ? 0.175 : 0.125;
  for (var gx = gx0; gx <= gx1; gx += sx) {
    for (var gy = gy0; gy <= gy1; gy += sy) {
      add(gx, gy, (rnd() - 0.5) * 0.05, 0.5, 0.10 + rnd() * 0.13);
    }
  }

  /* edges between consecutive layers */
  var edges = [];
  for (var el = 0; el < nodes.length - 1; el++) {
    for (var ea = 0; ea < nodes[el].length; ea++) {
      for (var eb = 0; eb < nodes[el + 1].length; eb++) {
        edges.push([nodes[el][ea], nodes[el + 1][eb]]);
      }
    }
  }

  /* ---------------- buffers ---------------- */
  function scatter(out, i) {
    var z = rnd() * 2 - 1, t = rnd() * Math.PI * 2, r = 3.4 + rnd() * 1.8;
    var q = Math.sqrt(1 - z * z);
    out[i] = Math.cos(t) * q * r;
    out[i + 1] = Math.sin(t) * q * r * 0.8;
    out[i + 2] = z * r * 0.6;
  }

  var COUNT = pts.length;
  var pData = new Float32Array(COUNT * 9);
  for (var pi = 0; pi < COUNT; pi++) {
    var base = pi * 9, P = pts[pi];
    pData[base] = P[0]; pData[base + 1] = P[1]; pData[base + 2] = P[2];
    scatter(pData, base + 3);
    pData[base + 6] = rnd();
    pData[base + 7] = P[3];
    pData[base + 8] = rnd();
  }

  var EC = edges.length;
  var lData = new Float32Array(EC * 2 * 8);
  for (var ei = 0; ei < EC; ei++) {
    for (var ev = 0; ev < 2; ev++) {
      var vp = edges[ei][ev], lb = (ei * 2 + ev) * 8;
      lData[lb] = vp[0]; lData[lb + 1] = vp[1]; lData[lb + 2] = vp[2];
      scatter(lData, lb + 3);
      lData[lb + 6] = ev;
      lData[lb + 7] = rnd();
    }
  }

  /* ---------------- shaders ---------------- */
  function shader(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return null;
    return s;
  }

  var EASE = 'float ease(float t){ t = clamp(t,0.0,1.0); return t*t*(3.0-2.0*t); }';

  var PVS = [
    'attribute vec3 aPos;', 'attribute vec3 aSc;', 'attribute vec3 aMeta;',
    'uniform mat4 uRot;',
    'uniform float uTime, uMorph, uScale, uOffX, uOffY, uAspect, uFocal, uDpr, uSize, uScroll, uAlpha;',
    'varying float vA;', 'varying float vSeed;',
    EASE,
    'void main(){',
    '  float m = ease((uMorph - aMeta.z * 0.45) / 0.55);',
    '  vec3 p = mix(aSc, aPos, m);',
    '  p.xy *= 1.0 + 0.010 * sin(uTime * 1.2 + aMeta.x * 6.2831) * m;',
    '  vec4 rp = uRot * vec4(p * uScale, 1.0);',
    '  float depth = 4.9 - rp.z + uScroll * 2.2;',
    '  vec2 ndc = vec2(rp.x / uAspect, rp.y) * uFocal / depth;',
    '  ndc += vec2(uOffX, uOffY);',
    '  gl_Position = vec4(ndc, 0.0, 1.0);',
    '  gl_PointSize = (uSize * aMeta.y * uDpr) / depth * (0.8 + 0.4 * aMeta.x);',
    '  vA = uAlpha * mix(0.22, 1.0, m) * (0.34 + 0.66 * aMeta.x) * smoothstep(11.0, 2.0, depth);',
    '  vSeed = aMeta.x;',
    '}'
  ].join('\n');

  var PFS = [
    'precision mediump float;',
    'varying float vA;', 'varying float vSeed;',
    'uniform vec3 uColor;',
    'void main(){',
    '  vec2 d = gl_PointCoord - 0.5;',
    '  float r = length(d);',
    '  if (r > 0.5) discard;',
    '  float a = pow(1.0 - r * 2.0, 1.25);',
    '  vec3 c = mix(uColor, vec3(1.0), 0.32 * vSeed);',
    '  gl_FragColor = vec4(c, a * vA);',
    '}'
  ].join('\n');

  var LVS = [
    'attribute vec3 aPos;', 'attribute vec3 aSc;', 'attribute vec2 aLine;',
    'uniform mat4 uRot;',
    'uniform float uTime, uMorph, uScale, uOffX, uOffY, uAspect, uFocal, uScroll, uAlpha;',
    'varying float vA;', 'varying float vP;',
    EASE,
    'void main(){',
    '  float m = ease((uMorph - 0.30) / 0.55);',
    '  vec3 p = mix(aSc, aPos, m);',
    '  vec4 rp = uRot * vec4(p * uScale, 1.0);',
    '  float depth = 4.9 - rp.z + uScroll * 2.2;',
    '  vec2 ndc = vec2(rp.x / uAspect, rp.y) * uFocal / depth + vec2(uOffX, uOffY);',
    '  gl_Position = vec4(ndc, 0.0, 1.0);',
    '  float w = fract(uTime * 0.34 + aLine.y * 0.22);',
    '  vP = exp(-pow((aLine.x - w) * 5.5, 2.0));',
    '  vA = uAlpha * m * (0.17 + 1.15 * vP) * smoothstep(11.0, 2.0, depth);',
    '}'
  ].join('\n');

  var LFS = [
    'precision mediump float;',
    'varying float vA;', 'varying float vP;',
    'uniform vec3 uColor;',
    'void main(){',
    '  gl_FragColor = vec4(mix(uColor, vec3(1.0), vP * 0.55), vA);',
    '}'
  ].join('\n');

  function program(vs, fs) {
    var a = shader(gl.VERTEX_SHADER, vs), b = shader(gl.FRAGMENT_SHADER, fs);
    if (!a || !b) return null;
    var pr = gl.createProgram();
    gl.attachShader(pr, a); gl.attachShader(pr, b);
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    return pr;
  }

  var pProg = program(PVS, PFS), lProg = program(LVS, LFS);
  if (!pProg || !lProg) { fallback(); return; }

  var pU = {}, lU = {};
  ['uRot', 'uTime', 'uMorph', 'uScale', 'uOffX', 'uOffY', 'uAspect', 'uFocal', 'uDpr', 'uSize', 'uScroll', 'uAlpha', 'uColor']
    .forEach(function (n) { pU[n] = gl.getUniformLocation(pProg, n); });
  ['uRot', 'uTime', 'uMorph', 'uScale', 'uOffX', 'uOffY', 'uAspect', 'uFocal', 'uScroll', 'uAlpha', 'uColor']
    .forEach(function (n) { lU[n] = gl.getUniformLocation(lProg, n); });

  var pBuf = gl.createBuffer();
  var lBuf = gl.createBuffer();

  function upload() {
    gl.bindBuffer(gl.ARRAY_BUFFER, pBuf);
    gl.bufferData(gl.ARRAY_BUFFER, pData, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, lBuf);
    gl.bufferData(gl.ARRAY_BUFFER, lData, gl.STATIC_DRAW);
  }
  upload();

  function bindPoints() {
    gl.useProgram(pProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, pBuf);
    var aP = gl.getAttribLocation(pProg, 'aPos');
    var aS = gl.getAttribLocation(pProg, 'aSc');
    var aM = gl.getAttribLocation(pProg, 'aMeta');
    gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 36, 0);
    gl.enableVertexAttribArray(aS); gl.vertexAttribPointer(aS, 3, gl.FLOAT, false, 36, 12);
    gl.enableVertexAttribArray(aM); gl.vertexAttribPointer(aM, 3, gl.FLOAT, false, 36, 24);
  }

  function bindLines() {
    gl.useProgram(lProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, lBuf);
    var aP = gl.getAttribLocation(lProg, 'aPos');
    var aS = gl.getAttribLocation(lProg, 'aSc');
    var aL = gl.getAttribLocation(lProg, 'aLine');
    gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 32, 0);
    gl.enableVertexAttribArray(aS); gl.vertexAttribPointer(aS, 3, gl.FLOAT, false, 32, 12);
    gl.enableVertexAttribArray(aL); gl.vertexAttribPointer(aL, 2, gl.FLOAT, false, 32, 24);
  }

  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  gl.clearColor(0, 0, 0, 0);

  /* ---------------- view ---------------- */
  var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  var aspect = 1;
  var roll = 0;

  function view() {
    var w = canvas.clientWidth || window.innerWidth;
    var h = canvas.clientHeight || window.innerHeight;
    if (!w || !h) return;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    aspect = w / h;
    gl.viewport(0, 0, canvas.width, canvas.height);
    var wide = w > 900;
    var scale = wide ? 1.06 : 0.47;
    var offX = wide ? 0.46 : 0.30;
    var offY = wide ? 0.115 : 0.60;
    var size = wide ? 13 : 9;
    var alpha = wide ? 1.0 : 0.80;
    roll = 0;

    gl.useProgram(pProg);
    gl.uniform1f(pU.uAspect, aspect);
    gl.uniform1f(pU.uDpr, dpr);
    gl.uniform1f(pU.uFocal, 1.4);
    gl.uniform1f(pU.uScale, scale);
    gl.uniform1f(pU.uOffX, offX);
    gl.uniform1f(pU.uOffY, offY);
    gl.uniform1f(pU.uSize, size);
    gl.uniform1f(pU.uAlpha, alpha);
    gl.uniform3f(pU.uColor, 0.196, 0.968, 0.788);

    gl.useProgram(lProg);
    gl.uniform1f(lU.uAspect, aspect);
    gl.uniform1f(lU.uFocal, 1.4);
    gl.uniform1f(lU.uScale, scale);
    gl.uniform1f(lU.uOffX, offX);
    gl.uniform1f(lU.uOffY, offY);
    gl.uniform1f(lU.uAlpha, alpha);
    gl.uniform3f(lU.uColor, 0.196, 0.968, 0.788);
  }
  view();

  var mouse = { x: 0, y: 0 }, target = { x: 0, y: 0 };
  var scroll = 0, scrollTarget = 0;
  var visible = true;
  var start = performance.now();
  var morphStart = null;

  function beginMorph() { if (morphStart === null) morphStart = performance.now(); }

  if (document.getElementById('cine')) {
    window.addEventListener('cine:done', beginMorph);
    setTimeout(beginMorph, 15000);
  } else {
    setTimeout(beginMorph, 700);
  }

  window.addEventListener('pointermove', function (e) {
    target.x = (e.clientX / window.innerWidth) * 2 - 1;
    target.y = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  window.addEventListener('scroll', function () {
    scrollTarget = Math.min(window.scrollY / Math.max(1, window.innerHeight), 1.4);
  }, { passive: true });

  var ro = null;
  if ('ResizeObserver' in window) {
    ro = new ResizeObserver(view);
    ro.observe(canvas);
  } else {
    window.addEventListener('resize', view);
  }

  var hero = canvas.parentElement;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
    }, { threshold: 0.02 }).observe(hero);
  }

  function mul(a, b) {
    var o = new Float32Array(16);
    for (var c = 0; c < 4; c++) {
      for (var r = 0; r < 4; r++) {
        var v = 0;
        for (var k = 0; k < 4; k++) v += a[k * 4 + r] * b[c * 4 + k];
        o[c * 4 + r] = v;
      }
    }
    return o;
  }
  function rotX(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); }
  function rotY(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); }
  function rotZ(a) { var c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
  function matrix(yaw, pitch, roll) {
    return mul(mul(rotY(yaw), rotX(pitch)), rotZ(roll));
  }

  var running = true, last = performance.now();
  document.addEventListener('visibilitychange', function () {
    running = !document.hidden;
    if (running) { last = performance.now(); requestAnimationFrame(frame); }
  });

  function renderAt(t, morph) {
    var yaw = Math.sin(t * 0.28) * 0.13 + mouse.x * 0.30;
    var pitch = Math.sin(t * 0.21) * 0.05 - mouse.y * 0.16;

    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(lProg);
    gl.uniformMatrix4fv(lU.uRot, false, matrix(yaw, pitch, roll));
    gl.uniform1f(lU.uTime, t);
    gl.uniform1f(lU.uMorph, morph);
    gl.uniform1f(lU.uScroll, scroll);
    bindLines();
    gl.drawArrays(gl.LINES, 0, EC * 2);

    gl.useProgram(pProg);
    gl.uniformMatrix4fv(pU.uRot, false, matrix(yaw, pitch, roll));
    gl.uniform1f(pU.uTime, t);
    gl.uniform1f(pU.uMorph, morph);
    gl.uniform1f(pU.uScroll, scroll);
    bindPoints();
    gl.drawArrays(gl.POINTS, 0, COUNT);
  }

  function frame(now) {
    if (!running) return;
    last = now;
    if (!visible) { requestAnimationFrame(frame); return; }

    mouse.x += (target.x - mouse.x) * 0.045;
    mouse.y += (target.y - mouse.y) * 0.045;
    scroll += (scrollTarget - scroll) * 0.06;

    var t = (now - start) / 1000;
    var morph = morphStart === null ? 0 : Math.min((now - morphStart) / 2600, 1);
    renderAt(t, morph);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.__hero = {
    frame: function (t, m) { renderAt(t, typeof m === 'number' ? m : 1); },
    pause: function () { running = false; },
    play: function () { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } },
    ready: true
  };

  canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); fallback(); });
})();
