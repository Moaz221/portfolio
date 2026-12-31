/* Cinematic intro — 3D extruded phone, layered canvas screens, neural mesh,
   bloom. Black + one mint accent. Ends by handing over to the hero. */
(function () {
  var host = document.getElementById('cine');
  if (!host || !window.THREE) { if (host) host.remove(); return; }
  if (location.search.indexOf('cine=off') >= 0) { host.remove(); return; }
  var playedOnce = false;
  try { playedOnce = sessionStorage.getItem('mr-cine-played') === '1'; } catch (e) {}
  if (playedOnce) {
    host.remove();
    window.__cineDone = true;
    try { window.dispatchEvent(new Event('cine:done')); } catch (e) {}
    return;
  }

  var cap = document.getElementById('cineCap');
  var skip = document.getElementById('cineSkip');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DUR = 11.4;

  var ACC = 0x2cf2c2, ACC2 = 0x9df7e2, BG = 0x04060a;

  /* Heavy WebGL work is deferred one frame so the overlay paints first;
     the intro looks identical, the page is no longer blank while shaders compile. */
  function boot() {
  var renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.outputEncoding = THREE.sRGBEncoding;
  host.insertBefore(renderer.domElement, host.firstChild);

  var sc = new THREE.Scene();
  var cam = new THREE.PerspectiveCamera(35, 1, 0.1, 100);

  /* environment for the metal body */
  var env = new THREE.Scene();
  [[ACC, -8, 2, 3], [ACC2, 8, 0, 2], [0xffffff, 0, 9, 4]].forEach(function (a) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(5, 9), new THREE.MeshBasicMaterial({ color: a[0], side: 2 }));
    m.position.set(a[1], a[2], a[3]);
    m.lookAt(0, 0, 0);
    env.add(m);
  });
  sc.environment = new THREE.PMREMGenerator(renderer).fromScene(env, 0.04).texture;

  var l1 = new THREE.PointLight(ACC, 2.2, 30), l2 = new THREE.PointLight(ACC2, 1.6, 30);
  l1.position.set(-5, 3, 4); l2.position.set(5, -2, 3);
  sc.add(l1, l2);

  function rr(w, h, r) {
    var s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  var phone = new THREE.Group();
  sc.add(phone);
  var body = new THREE.Mesh(
    new THREE.ExtrudeGeometry(rr(2.5, 5.1, 0.42), { depth: 0.2, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 6, curveSegments: 24 }),
    new THREE.MeshStandardMaterial({ color: 0x9aa4ad, metalness: 1, roughness: 0.22 })
  );
  body.position.z = -0.1;
  phone.add(body);

  /* three screen layers, each drawn on a canvas */
  function layer(z, draw) {
    var c = document.createElement('canvas');
    c.width = 460; c.height = 980;
    var x = c.getContext('2d');
    var P = function (a, b, w, h, r, col) {
      x.fillStyle = col; x.beginPath();
      x.moveTo(a + r, b);
      x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r);
      x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r);
      x.fill();
    };
    var T = function (t, a, b, n, col, weight) {
      x.fillStyle = col || '#fff';
      x.font = (weight || 700) + ' ' + n + 'px "Space Grotesk", system-ui, sans-serif';
      x.fillText(t, a, b);
    };
    draw(P, T);
    var t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    var m = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 4.9), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
    m.position.z = z; m.userData.z = z;
    phone.add(m);
    return m;
  }

  var L = [
    layer(0.17, function (P) { P(0, 0, 460, 980, 70, '#060b12'); }),
    layer(0.175, function (P, T) {
      P(160, 22, 140, 38, 19, '#000');
      T('Good evening', 36, 135, 42);
      T('Your smart assistant', 36, 175, 24, '#8b9aa5', 500);
      P(30, 215, 400, 250, 36, '#2cf2c2');
      T('Today', 60, 270, 28, '#04231d');
      T('87%', 60, 370, 90, '#04231d');
      T('tasks predicted', 60, 420, 26, '#0a3a31', 500);
    }),
    layer(0.18, function (P, T) {
      [0, 1, 2].forEach(function (i) {
        P(30, 495 + i * 115, 400, 95, 28, '#0e1620');
        P(52, 518 + i * 115, 50, 50, 25, i % 2 ? '#2cf2c2' : '#9df7e2');
        P(125, 522 + i * 115, 220, 14, 7, '#dcecef');
        P(125, 552 + i * 115, 150, 12, 6, '#4c5f6a');
      });
      P(30, 860, 400, 80, 40, '#2cf2c2');
      T('Ask AI anything', 108, 910, 28, '#04231d');
    })
  ];

  /* neural mesh */
  var N = 260, pts = [];
  for (var i = 0; i < N; i++) {
    var u = Math.random() * 2 - 1, a = Math.random() * 6.283, r = 1.5 + Math.random() * 0.35, q = Math.sqrt(1 - u * u);
    pts.push(new THREE.Vector3(r * q * Math.cos(a), r * u, r * q * Math.sin(a)));
  }
  var seg = [];
  pts.forEach(function (p, i2) {
    for (var j = i2 + 1; j < N; j++) if (p.distanceTo(pts[j]) < 0.62) seg.push(p, pts[j]);
  });
  var brain = new THREE.Group();
  var dots = new THREE.PointsMaterial({ color: ACC, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, size: 0.07 });
  var wires = new THREE.LineBasicMaterial({ color: ACC2, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  brain.add(
    new THREE.Points(new THREE.BufferGeometry().setFromPoints(pts), dots),
    new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seg), wires)
  );
  sc.add(brain);

  var dust = [];
  for (var d = 0; d < 460; d++) dust.push(new THREE.Vector3((Math.random() - 0.5) * 24, (Math.random() - 0.5) * 16, (Math.random() - 0.5) * 16));
  var D = new THREE.Points(new THREE.BufferGeometry().setFromPoints(dust),
    new THREE.PointsMaterial({ color: 0x6f8a92, size: 0.03, transparent: true, opacity: 0.7 }));
  sc.add(D);

  var sky = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float t;varying vec3 p;void main(){' +
      'float a=sin(p.x*5.+t*.4+sin(p.y*4.+t*.3)*2.);' +
      'float b=sin(p.y*6.-t*.3+sin(p.x*3.)*2.);' +
      'vec3 c=vec3(.002,.005,.006)+vec3(.006,.030,.026)*smoothstep(0.,1.,a)+vec3(.003,.014,.012)*smoothstep(.2,1.,b);' +
      'gl_FragColor=vec4(c,1.);}'
  });
  sc.add(new THREE.Mesh(new THREE.SphereGeometry(50, 48, 48), sky));

  var rings = [];
  for (var k = 0; k < 7; k++) {
    var rm = new THREE.Mesh(new THREE.RingGeometry(1, 1.015, 96),
      new THREE.MeshBasicMaterial({ color: k % 2 ? ACC : ACC2, transparent: true, side: 2, blending: THREE.AdditiveBlending, depthWrite: false }));
    rm.rotation.x = -Math.PI / 2; rm.position.y = -3.1;
    sc.add(rm); rings.push(rm);
  }

  var comp = null, bloom = null;
  if (THREE.EffectComposer && THREE.UnrealBloomPass) {
    comp = new THREE.EffectComposer(renderer);
    comp.addPass(new THREE.RenderPass(sc, cam));
    bloom = new THREE.UnrealBloomPass(new THREE.Vector2(512, 512), 0.6, 0.5, 0.82);
    comp.addPass(bloom);
  }

  var CAPS = [
    [0, '<span>Got an idea?</span>'],
    [3, '<span>I make it mobile.</span>'],
    [6, '<span>Then I make it think.</span>'],
    [9.2, '<span id="cineNm"></span><b>|</b><small>Android &amp; AI Engineer</small>']
  ];
  var NAME = 'Moaz Ragab';
  var lastCap = -1;

  function size() {
    var w = host.clientWidth || window.innerWidth;
    var h = host.clientHeight || window.innerHeight;
    renderer.setSize(w, h);
    if (comp) comp.setSize(w, h);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  }
  size();
  window.addEventListener('resize', size);

  function ease(t, a, b) { var k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); }

  function frame(t) {
    var i = 0;
    CAPS.forEach(function (c, idx) { if (t >= c[0]) i = idx; });
    if (i !== lastCap) { lastCap = i; cap.innerHTML = CAPS[i][1]; }
    cap.style.opacity = i === 3 ? ease(t, 9.2, 9.8) : ease(t - CAPS[i][0], 0, 0.5);

    var far = Math.max(1, 0.8 / cam.aspect);
    cam.position.set(Math.sin(t * 0.25) * 0.6, 1.6 * (1 - ease(t, 0, 4)), (3 + 8 * ease(t, 0, 4) + 1.5 * ease(t, 6, 8)) * far);
    cam.lookAt(0, -0.5 * ease(t, 8.5, 10), 0);

    phone.rotation.set(
      -0.5 * (1 - ease(t, 0, 4)),
      -2.4 * (1 - ease(t, 0.3, 4)) - 0.55 * ease(t, 4.5, 6) + 0.55 * ease(t, 8.5, 10) + Math.sin(t * 0.6) * 0.08,
      0
    );

    var x = ease(t, 5, 6.5) - ease(t, 8.5, 10);
    L.forEach(function (m, idx) { m.position.z = m.userData.z + x * idx * 0.8; });

    brain.rotation.y = t * 0.2;
    brain.scale.setScalar(0.3 + 1.1 * ease(t, 6, 8));
    dots.opacity = ease(t, 6, 7);
    wires.opacity = 0.22 * ease(t, 6.5, 8);

    D.rotation.y = t * 0.02;
    sky.uniforms.t.value = t;
    rings.forEach(function (m, idx) {
      var q = (t * 0.18 + idx / 7) % 1;
      m.scale.setScalar(0.5 + q * 7);
      m.material.opacity = (1 - q) * 0.7;
    });

    if (i === 3) {
      var nm = document.getElementById('cineNm');
      if (nm) {
        var n = Math.min(NAME.length, Math.floor(Math.max(0, t - 9.5) / 0.085));
        var v = NAME.slice(0, n);
        if (nm.textContent !== v) nm.textContent = v;
      }
    }

    if (comp) {
      bloom.strength = 0.32 + 0.45 * ease(t, 6, 8) - 0.32 * ease(t, 9, 10.5);
      comp.render();
    } else {
      renderer.render(sc, cam);
    }
  }

  var done = false;
  function finish() {
    if (done) return;
    done = true;
    window.__cineDone = true;
    try { sessionStorage.setItem('mr-cine-played', '1'); } catch (e) {}
    host.classList.add('gone');
    document.body.classList.remove('intro-lock');
    try { window.dispatchEvent(new Event('cine:done')); } catch (e) {}
    setTimeout(function () { host.remove(); }, 1000);
  }

  if (skip) skip.addEventListener('click', finish);

  window.__cine = { frame: frame, ready: true, finish: finish, DUR: DUR };

  if (still) {
    frame(10.6);
    setTimeout(finish, 1200);
    return;
  }

  if (location.search.indexOf('cine=manual') >= 0) { frame(0); return; }

  document.body.classList.add('intro-lock');
  var t0 = performance.now(), raf = null;
  function loop() {
    if (done) return;
    var t = (performance.now() - t0) / 1000;
    frame(t);
    if (t >= DUR) { finish(); return; }
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);
  }
  requestAnimationFrame(function () { setTimeout(boot, 0); });
})();
