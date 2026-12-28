/* The 3D court behind the app. One canvas; screens move its camera. */
function makeScene(app, canvas, still) {
  const T = THREE, R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .98; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(40, .46, .05, 220); let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, PI = Math.PI;
  const tex = (w, h, f, srgb = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb) t.encoding = T.sRGBEncoding; t.anisotropy = 8; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  { const t = tex(512, 256, (g, w, h) => { let l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#5f8fd8'); l.addColorStop(.48, '#e9e4da'); l.addColorStop(.52, '#8d9099'); l.addColorStop(1, '#3a4a66'); g.fillStyle = l; g.fillRect(0, 0, w, h); l = g.createRadialGradient(130, 80, 4, 130, 80, 90); l.addColorStop(0, '#fff'); l.addColorStop(.2, 'rgba(255,238,205,.9)'); l.addColorStop(1, 'rgba(255,230,190,0)'); g.fillStyle = l; g.fillRect(0, 0, w, h); }); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.mapping = T.EquirectangularReflectionMapping; S.environment = new T.PMREMGenerator(R).fromEquirectangular(t).texture; }
  const sun = new T.DirectionalLight('#ffe7c4', 3.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); S.add(sun, sun.target, new T.AmbientLight('#9fbcff', .25));
  const lit = (x, z, r) => { sun.target.position.set(x, 0, z); sun.position.set(x - r * 3.1, r * 2.1, z - r * 1.7); const c = sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = .01; c.far = r * 9; c.updateProjectionMatrix(); sun.shadow.radius = r < 2 ? 5 : 2; sun.shadow.normalBias = r < 2 ? .002 : .03; R.shadowMap.needsUpdate = true; };
  const std = o => new T.MeshStandardMaterial(o), shiny = o => new T.MeshPhysicalMaterial({ roughness: .32, clearcoat: .7, clearcoatRoughness: .18, envMapIntensity: .55, ...o });
  const put = (g, geo, m, x = 0, y = 0, z = 0, cs = true, rs = true) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cs; o.receiveShadow = rs; g.add(o); return o; };

  /* ---- playing surfaces ---- */
  const strokes = (base, cols, n, len, sand) => (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.globalAlpha = .5; for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h, a = rnd() * 6.3, l = len * (.6 + rnd()); g.strokeStyle = cols[rnd() * cols.length | 0]; g.lineWidth = 1 + rnd() * 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } g.globalAlpha = .55; g.fillStyle = '#e2d3b4'; for (let i = 0; i < sand; i++) g.fillRect(rnd() * w, rnd() * h, 1.6, 1.6); g.globalAlpha = 1; };
  const boards = (g, w, h) => { const n = 12, bw = w / n; for (let i = 0; i < n; i++) { let y = -rnd() * h; while (y < h) { const l = h * (.5 + rnd() * .5), t = 58 + rnd() * 9; g.fillStyle = `hsl(${30 + rnd() * 5} 52% ${t}%)`; g.fillRect(i * bw, y, bw, l); g.globalAlpha = .13; g.strokeStyle = '#6b3d14'; for (let j = 0; j < 9; j++) { const x = i * bw + rnd() * bw; g.lineWidth = .6 + rnd() * 1.6; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + rnd() * 6 - 3, y + l * .3, x + rnd() * 6 - 3, y + l * .6, x, y + l); g.stroke(); } g.globalAlpha = .55; g.fillStyle = '#5d3412'; g.fillRect(i * bw, y, 1.4, l); g.fillRect(i * bw, y, bw, 1.4); g.globalAlpha = 1; y += l; } } };
  const KIT = {
    padel: { W: 10, L: 20, rep: .7, skin: strokes('#1c55bd', ['#123f96', '#2a6bdc', '#1a50b4', '#3b7be6', '#0f3683'], 32000, 9, 2400), line: '#e9ecef', lw: .05, ground: '#0e2a63', sky: '#2c5bb0', at: [-1.985, 6.985], run: 0 },
    tennis: { W: 10.97, L: 23.77, rep: .6, skin: strokes('#b9502c', ['#a8431f', '#c96238', '#b34a26', '#d57a4e', '#93371a'], 34000, 2.6, 1500), line: '#efe9e0', lw: .05, ground: '#5a2110', sky: '#a34a2b', at: [-1.985, 6.435], run: 3 },
    squash: { W: 6.4, L: 9.75, rep: 1, skin: boards, line: '#8a0f0b', lw: .05, ground: '#33200f', sky: '#7d5a36', at: [-.7, .6, ], run: 0 },
    badminton: { W: 6.1, L: 13.4, rep: .4, skin: strokes('#11704a', ['#0f6642', '#157a52', '#126e49', '#1a835a'], 15000, 2, 0), line: '#eef2ee', lw: .04, ground: '#06301f', sky: '#1d6b4b', at: [-1.4, 2.015], run: 1.6 }
  };
  const LINES = { // x, z, width, depth
    padel: [[0, 6.95, 10, .05], [0, -6.95, 10, .05], [0, 0, .05, 14.3]],
    tennis: [[0, 11.86, 10.97, .1], [0, -11.86, 10.97, .1], [-5.46, 0, .05, 23.77], [5.46, 0, .05, 23.77], [-4.09, 0, .05, 23.77], [4.09, 0, .05, 23.77], [0, 6.4, 8.23, .05], [0, -6.4, 8.23, .05], [0, 0, .05, 12.8]],
    squash: [[0, .565, 6.4, .05], [0, 2.72, .05, 4.31], [-1.6, 1.365, .05, 1.6], [1.6, 1.365, .05, 1.6], [-2.4, 2.165, 1.6, .05], [2.4, 2.165, 1.6, .05]],
    badminton: [[0, 6.68, 6.1, .04], [0, -6.68, 6.1, .04], [-3.03, 0, .04, 13.4], [3.03, 0, .04, 13.4], [-2.57, 0, .04, 13.4], [2.57, 0, .04, 13.4], [0, 1.98, 6.1, .04], [0, -1.98, 6.1, .04], [0, 5.92, 6.1, .04], [0, -5.92, 6.1, .04], [0, 4.33, .04, 4.7], [0, -4.33, .04, 4.7]]
  };
  const skins = {}, skin = k => skins[k] || (skins[k] = tex(k === 'squash' ? 1024 : 768, k === 'squash' ? 1024 : 768, KIT[k].skin)), chalk = tex(256, 256, strokes('#e6e6e6', ['#fff', '#cfcfcf', '#f3f3f3', '#c2c2c2'], 3000, 4, 0));
  const flat = (g, w, d, x, z, y, t, rep, color, rough = 1) => { const geo = new T.PlaneGeometry(w, d), u = geo.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / rep, u.getY(i) * d / rep); const m = put(g, geo, std({ map: t, bumpMap: t, bumpScale: rough < 1 ? .0004 : .0025, roughness: rough, envMapIntensity: rough < 1 ? .35 : .08, color: color || '#fff' }), x, y, z, false); m.rotation.x = -PI / 2; return m; };
  const steel = std({ color: '#0f141c', metalness: .2, roughness: .5, envMapIntensity: .5 }), glass = std({ color: '#dff0f4', transparent: true, opacity: .14, roughness: .03, envMapIntensity: 1.5, side: T.DoubleSide, depthWrite: false }), white = std({ color: '#f2f0ea', roughness: .85, envMapIntensity: .4 });
  const netT = tex(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#0d1117'; g.lineWidth = 5; g.strokeRect(0, 0, w, h); });
  const courts = {};
  function court(k) {
    if (courts[k]) return courts[k]; const K = KIT[k], g = new T.Group(), cage = new T.Group(); g.add(cage); g.userData.cage = cage; const box = (p, w, h, d, x, y, z, m = steel) => put(p, new T.BoxGeometry(w, h, d), m, x, y, z, m !== steel);
    const gr = put(g, new T.PlaneGeometry(700, 700), new T.MeshLambertMaterial({ color: K.ground }), 0, -.02, 0, false); gr.rotation.x = -PI / 2;
    flat(g, K.W + K.run * 2, K.L + K.run * 2, 0, 0, 0, skin(k), K.rep, k === 'squash' ? '#a68a6e' : null, k === 'squash' ? .5 : k === 'badminton' ? .7 : 1); LINES[k].forEach(([x, z, w, d]) => flat(g, w, d, x, z, .002, chalk, .5, K.line));
    if (k !== 'squash') { const h = { padel: .88, tennis: .95, badminton: 1.55 }[k], b = k === 'badminton' ? .76 : h, w = K.W + (k === 'tennis' ? 1.8 : 0), t = netT.clone(); t.needsUpdate = true; t.repeat.set(w * 20, b * 20); put(g, new T.PlaneGeometry(w, b), std({ map: t, transparent: true, side: T.DoubleSide, roughness: 1 }), 0, h - b / 2, 0, false, false); put(g, new T.BoxGeometry(w, .06, .02), white, 0, h, 0, false, false); for (const e of [-1, 1]) box(g, .08, h + .06, .08, e * w / 2, h / 2, 0); }
    if (k === 'padel') { for (let i = 0; i <= 5; i++) box(cage, .07, 4, .07, -5 + i * 2, 2, -10.05); box(cage, 10.1, .06, .06, 0, 3, -10.05); box(cage, 10.1, .06, .06, 0, 4, -10.05); put(cage, new T.PlaneGeometry(10, 3), glass, 0, 1.5, -10.03, false, false); for (let j = -5; j <= 5; j++) if (j) box(cage, .07, Math.abs(j) == 5 ? 4 : 3, .07, -5.05, Math.abs(j) == 5 ? 2 : 1.5, j * 2); for (const q of [-1, 1]) { box(cage, .06, .06, 8, -5.05, 3, q * 6); put(cage, new T.PlaneGeometry(4, 3), glass, -5.03, 1.5, q * 8, false, false).rotation.y = PI / 2; } }
    if (k === 'squash') { put(cage, new T.PlaneGeometry(6.4, 4.57), white, 0, 2.285, -4.875, false); const l = put(cage, new T.PlaneGeometry(9.75, 4.57), white, -3.2, 2.285, 0, false); l.rotation.y = PI / 2; const red = new T.MeshBasicMaterial({ color: '#b3261e' }); [.48, 1.78, 4.57].forEach(y => put(cage, new T.PlaneGeometry(6.4, .05), red, 0, y, -4.87, false, false)); }
    g.visible = false; S.add(g); return courts[k] = g;
  }

  /* ---- rackets: drawn standing up, about .47 tall, then laid on the court ---- */
  const gripT = tex(64, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#000'; g.lineWidth = 5; for (let i = -3; i < 20; i++) { g.beginPath(); g.moveTo(0, i * 18); g.lineTo(w, i * 18 + 22); g.stroke(); } }, 0);
  const grip = (g, top, r, color = '#0b0d11') => put(g, new T.CapsuleGeometry(r, top + .302 - 2 * r, 8, 24), std({ color, envMapIntensity: .3, roughness: .85, bumpScale: .002, bumpMap: gripT }), 0, (top - .302) / 2, .02);
  const word = (g, y, w, color, z) => { const l = put(g, new T.PlaneGeometry(w, w / 4), std({ transparent: true, roughness: .4, map: tex(512, 128, (c, W) => { c.fillStyle = color; c.font = '600 104px Inter,-apple-system,Arial'; c.textAlign = 'center'; c.fillText('Inertia', W / 2, 98); }) }), 0, y, z, false); return l; };
  const tube = (g, pts, r, m, closed = false, n = 90) => put(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), closed), n, r, 14, closed), m);
  function padelRacket(g) {
    const out = k => { const s = new T.Shape(); s.moveTo(.026 * k, -.15); s.bezierCurveTo(.045 * k, -.085, .13 * k, -.07, .13 * k, .03 * k); s.bezierCurveTo(.13 * k, .105 * k, .075 * k, .15 * k, 0, .15 * k); s.bezierCurveTo(-.075 * k, .15 * k, -.13 * k, .105 * k, -.13 * k, .03 * k); s.bezierCurveTo(-.13 * k, -.07, -.045 * k, -.085, -.026 * k, -.15); s.closePath(); return s; };
    const p = new T.Path(); p.moveTo(0, -.128); p.quadraticCurveTo(.012, -.09, .034, -.072); p.quadraticCurveTo(0, -.052, -.034, -.072); p.quadraticCurveTo(-.012, -.09, 0, -.128); const holes = [p]; for (let r = -2; r <= 3; r++) for (let c = -3; c <= 3; c++) { const x = c * .026 + (r & 1 ? .013 : 0), y = .045 + r * .024; if (Math.hypot(x / .092, (y - .045) / .078) < 1) { const q = new T.Path(); q.absellipse(x, y, .0062, .0062, 0, PI * 2); holes.push(q); } }
    const ex = (s, d, m, z) => { s.holes = holes; put(g, new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .0025, bevelThickness: .0035, bevelSegments: 4, curveSegments: 36 }), m, 0, 0, z); };
    ex(out(1), .026, shiny({ color: '#e03413', envMapIntensity: .4 }), .006); ex(out(.965), .031, shiny({ color: '#f3f1ea', envMapIntensity: .7, roughness: .36 }), .0055); grip(g, -.14, .0165); word(g, -.036, .092, '#1c2430', .0406);
  }
  function strung(g, o) {
    const m = shiny({ color: o.color, envMapIntensity: .22, clearcoat: .35 }), m2 = shiny({ color: o.trim, envMapIntensity: .3, clearcoat: .35 }), pt = (t, k = 1) => [o.a * k * Math.sin(t) * (1 + o.egg * Math.cos(t)), o.cy + o.b * k * Math.cos(t), .02], ring = n => Array.from({ length: n }, (_, i) => pt(i / n * PI * 2));
    tube(g, ring(44), o.r, m, true, 160); const arc = (a, b) => Array.from({ length: 14 }, (_, i) => { const p = pt(a + (b - a) * i / 13); p[2] += .0012; return p; }); tube(g, arc(-.75, .75), o.r * 1.03, m2, false, 50);
    const s = new T.Shape(ring(60).map(p => new T.Vector2(p[0], p[1]))), t = tex(128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = o.string; c.lineWidth = o.sw; c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke(); }); t.repeat.set(1 / o.gap, 1 / o.gap); put(g, new T.ShapeGeometry(s, 30), std({ map: t, transparent: true, alphaTest: .22, side: T.DoubleSide, roughness: .6, envMapIntensity: .6 }), 0, 0, .02);
    if (o.throat) for (const e of [-1, 1]) tube(g, [[e * o.a * .62, o.cy - o.b * .8, .02], [e * o.a * .36, o.cy - o.b * 1.12, .02], [e * .009, -.145, .02], [e * .005, -.175, .02]], o.r * .92, m); else tube(g, [[0, o.cy - o.b, .02], [0, -.1, .02], [0, o.top - .02, .02]], o.shaft, m);
    if (!o.throat) put(g, new T.CylinderGeometry(o.shaft * 1.3, o.gr * 1.02, .022, 24), m2, 0, o.top + .006, .02); grip(g, o.top, o.gr, o.grip);
  }
  const MODEL = { padel: padelRacket,
    tennis: g => strung(g, { a: .093, b: .116, cy: .05, egg: .05, r: .0078, color: '#0b2450', trim: '#f4f1ea', string: '#f7f4e6', sw: 13, gap: .0125, throat: 1, top: -.15, gr: .0125, grip: '#f0ede4' }),
    squash: g => strung(g, { a: .072, b: .118, cy: .048, egg: .2, r: .0056, color: '#0c0e12', trim: '#e02c0c', string: '#ffffff', sw: 11, gap: .0098, shaft: .0058, top: -.165, gr: .0115, grip: '#14161b' }),
    badminton: g => strung(g, { a: .068, b: .084, cy: .08, egg: .03, r: .0036, color: '#f5f3ec', trim: '#ffc629', string: '#ffffff', sw: 9, gap: .0078, shaft: .0027, top: -.2, gr: .0092, grip: '#1b2b6b' }) };
  const felt = (a, b, c) => tex(1024, 512, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); for (let i = 0; i < 16000; i++) { g.strokeStyle = rnd() > .5 ? b : c; g.globalAlpha = .45; const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 8 - 4, y + rnd() * 8 - 4); g.stroke(); } g.globalAlpha = 1; g.strokeStyle = '#f6f8ee'; g.lineWidth = 13; g.beginPath(); for (let x = 0; x <= w; x += 4) { const y = h / 2 + Math.sin(x / w * PI * 4) * h * .27; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); });
  const RAD = { padel: .0335, tennis: .026, squash: .019, badminton: .019 };
  function makeBall(k) {
    const g = new T.Group(), r = RAD[k];
    if (k === 'badminton') { put(g, new T.SphereGeometry(r * .62, 28, 20), std({ color: '#efe6d2', roughness: .7 }), 0, -r * .5, 0); const band = put(g, new T.CylinderGeometry(r * .64, r * .64, r * .22, 28), std({ color: '#1f7a4f' }), 0, -r * .12, 0), ft = tex(64, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#fbfaf5'; c.beginPath(); c.moveTo(w * .42, h); c.lineTo(w * .08, h * .42); c.quadraticCurveTo(w * .1, 0, w / 2, 0); c.quadraticCurveTo(w * .9, 0, w * .92, h * .42); c.lineTo(w * .58, h); c.fill(); c.strokeStyle = '#cfcab9'; c.lineWidth = 3; c.beginPath(); c.moveTo(w / 2, 6); c.lineTo(w / 2, h); c.stroke(); }), fm = std({ map: ft, alphaTest: .4, side: T.DoubleSide, roughness: .8 }); for (let i = 0; i < 16; i++) { const f = new T.Group(); f.rotation.y = i / 16 * PI * 2; const p = put(f, new T.PlaneGeometry(r * .78, r * 2.7), fm, 0, r * 1.2, r * .98); p.rotation.x = .3; g.add(f); } }
    else { put(g, new T.SphereGeometry(r, 48, 32), k === 'squash' ? std({ color: '#08090a', roughness: .6, envMapIntensity: .35 }) : std({ roughness: .95, envMapIntensity: .6, map: k === 'padel' ? felt('#d3ea2c', '#e9f76a', '#b5cb1c') : felt('#e2e53a', '#f3f47a', '#c4c524') })); if (k === 'squash') for (const e of [-1, 1]) { const d = put(g, new T.CircleGeometry(r * .17, 20), new T.MeshBasicMaterial({ color: '#ffd400' }), e * r * .26, r * .985, 0, false, false); d.rotation.x = -PI / 2; d.rotation.y = e * .26; } }
    return g;
  }
  const puck = r => { const g = new T.Group(); put(g, new T.CylinderGeometry(r * 1.28, r * 1.28, .017, 32), shiny({ color: '#11151b', roughness: .3 })); put(g, new T.TorusGeometry(r * 1.29, .0011, 8, 40), new T.MeshBasicMaterial({ color: '#5df08f', toneMapped: false }), 0, 0, 0, false).rotation.x = PI / 2; return g; }, GR = { padel: .0165, tennis: .0125, squash: .0115, badminton: .0092 };
  const lays = {};
  function lay(k) { // racket, ball and tracker resting on that sport's court
    if (lays[k]) return lays[k]; const [x, z] = KIT[k].at, g = new T.Group(), r = new T.Group(), b = makeBall(k), p = puck(GR[k]); MODEL[k](r); r.add(p); p.position.set(0, -.309, .02); r.rotation.set(-PI / 2, 0, .5); r.position.set(-.045, .004, -.185); b.position.set(.1, RAD[k], -.045); k === 'badminton' ? b.rotation.set(1.05, .5, 0) : k === 'squash' ? b.rotation.set(.35, .2, -.3) : b.rotation.set(.9, .5, .4); g.add(r, b); g.position.set(x, 0, z); g.visible = false; S.add(g); return lays[k] = { g, r, b, p, home: b.rotation.clone() };
  }

  /* ---- what the tracker saw, one drawing per sport ---- */
  const shots = {}, Y = new T.MeshBasicMaterial({ color: '#e4f53d', toneMapped: false }), Wm = new T.MeshBasicMaterial({ color: '#fff', toneMapped: false }), Wt = new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .7, toneMapped: false });
  const spread = (x, z, w, d, n, gap) => { const p = []; let t = 0; while (p.length < n && t++ < 9000) { const q = [x + rnd() * w, z + rnd() * d]; if (p.every(o => Math.hypot(o[0] - q[0], o[1] - q[1]) > gap)) p.push(q); } return p; };
  function seen(k) {
    if (shots[k]) return shots[k]; const g = new T.Group(); seed = 7; const dot = (x, z, r, m) => { put(g, new T.CircleGeometry(r, 24), m, x, .012, z, false, false).rotation.x = -PI / 2; }, fly = (a, b, h, m, r) => put(g, new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 28 }, (_, i) => { const q = i / 27; return new T.Vector3(a[0] + (b[0] - a[0]) * q, a[2] * (1 - q) + 4 * h * q * (1 - q) + .03, a[1] + (b[1] - a[1]) * q); })), 70, r, 8), m, 0, 0, 0, false, false);
    if (k === 'padel') { const p = spread(2.05, 7.35, 2.6, 2.3, 28, .4), L = p.map((q, i) => [q[0], i]).sort((a, b) => a[0] - b[0]).filter((_, i) => [3, 14, 24].includes(i)).map(q => q[1]), to = [[-3.4, -7.9], [.2, -8.7], [3.3, -8.2]]; p.forEach(([x, z], i) => { const j = L.indexOf(i); dot(x, z, j < 0 ? .1 : .17, j < 0 ? Wm : Y); if (j >= 0) { fly([x, z, .6], to[j], 6.2, Y, .075); dot(...to[j], .17, Y); } else if (i % 6 === 0) fly([x, z, .6], [x - .8, -2.6], .7, Wt, .035); }); }
    if (k === 'tennis') { const a = [.7, 11.9, 2.6], f = [...spread(-3.9, -6.1, 3.6, 5, 13, .5), ...spread(-3.9, -8.9, 3.8, 2.3, 14, .45)], s = [...spread(-3.9, -6.1, 3.6, 4.6, 19, .5), ...spread(-3.6, -7.9, 3.4, 1.3, 8, .4)]; f.forEach(([x, z], i) => { dot(x, z, .12, Wm); if (i % 7 === 2) fly(a, [x, z], .35, Wt, .035); }); s.forEach(([x, z], i) => { dot(x, z, .15, Y); if ([2, 8, 15].includes(i)) fly(a, [x, z], 1.3, Y, .075); }); }
    if (k === 'squash') { const t = new T.Mesh(new T.RingGeometry(.52, .6, 60), Y); t.rotation.x = -PI / 2; t.position.set(0, .012, .565); g.add(t); spread(-2.3, 1.3, 4.6, 2.9, 26, .4).forEach(([x, z], i) => { dot(x, z, .075, Wm); if (i % 4 === 1) { const d = Math.hypot(x, z - .565), q = .62 / d; fly([x, z, .02], [x * q, .565 + (z - .565) * q], .02, Y, .018); } }); }
    g.visible = false; S.add(g); return shots[k] = g;
  }
  const people = new T.Group(); people.visible = false; S.add(people); { const limb = (g, a, b, q) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), o = put(g, new T.CapsuleGeometry(q, A.distanceTo(B), 6, 16), white); o.position.copy(A).lerp(B, .5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); }; for (const [x, z, ry] of [[1.9, -2.5, 0], [-1.9, -2.8, 0], [3.5, 8.5, PI]]) { const g = new T.Group(); limb(g, [-.13, .08, .1], [-.1, .88, 0], .075); limb(g, [.2, .08, -.08], [.1, .88, 0], .075); limb(g, [0, .95, 0], [0, 1.38, .05], .165); limb(g, [.2, 1.42, .05], [.4, 1.2, .3], .05); limb(g, [.4, 1.2, .3], [.3, 1.42, .52], .045); limb(g, [-.2, 1.42, .05], [-.3, 1.12, .28], .05); put(g, new T.SphereGeometry(.125, 24, 16), white, 0, 1.7, .07); put(g, new T.CylinderGeometry(.13, .13, .035, 28), white, .3, 1.72, .55).rotation.x = PI / 2; g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(1.12); people.add(g); } }

  /* ---- cameras ---- */
  /* Fit the whole court between the heading and the white panel, seen from angle e */
  const fit = (k, e, room) => {
    const w = app.clientWidth, h = app.clientHeight, hero = app.querySelector('.hero'), txt = hero && hero.querySelector('p') || hero && hero.querySelector('h1'), K = KIT[k], sn = Math.sin(e), cs = Math.cos(e), f = h / 2 / Math.tan(cam.fov * PI / 360);
    let a = (txt ? txt.offsetTop + txt.offsetHeight : 120) + room, b = (hero ? hero.offsetHeight : h * .6) - 16, d, t; const u = y => { const m = (y - h / 2) / f; return m / (sn + m * cs); };
    for (let i = 0; i < 60; i++) { d = K.L / (u(b) - u(a)); t = K.L / 2 - u(b) * d; if (f * (K.W / 2 + .3) / (d * (1 - u(b) * cs)) < w / 2 - 12) break; a += 4; b -= 2; }
    return { p: [0, d * sn, t + d * cs], t: [0, 0, t], l: [0, 0, K.L * .7], far: 1 }; };
  /* Home: the whole racket, tip to butt, between the score and the white panel */
  const rest = k => {
    const [x, z] = KIT[k].at, h = app.clientHeight, hero = app.querySelector('.hero'), txt = hero && hero.querySelector('p'), top = txt ? txt.offsetTop + txt.offsetHeight + 16 : 150, bot = (hero ? hero.offsetHeight : h * .6) - 14, c = cam.clone(); let m = 1, q = 0;
    const y = (px, pz) => (1 - new T.Vector3(px, .01, pz).project(c).y) / 2 * h, set = () => { c.position.set(x + .265 * m, 1.5 * m, z + .515 * m + q); c.lookAt(x, 0, z + q); c.updateMatrixWorld(); };
    for (let i = 0; i < 50; i++) { for (let j = 0; j < 4; j++) { set(); q += (y(x + .111, z + .1) - bot) * m * .0013; } set(); if (y(x - .126, z - .334) >= top) break; m += .03; }
    return { p: [x + .265 * m, 1.5 * m, z + .515 * m + q], t: [x, 0, z + q], l: [x, z - .135, .62] }; };
  const VIEW = (k, v) => { const [x, z] = KIT[k].at, L = KIT[k].L;
    if (v === 'map') return fit(k, .84, k === 'padel' ? 58 : 18);
    if (v === 'side') return { p: [24, 10.5, 31], t: [.5, -.9, -.2], l: [0, 0, 14], far: 1 };
    if (v === 'over') return fit(k, 1.15, 18);
    if (v === 'track') return { p: [x + .22, .62, z + .5], t: [x + .07, 0, z + .11], l: [x, z - .13, .62] };
    if (v === 'left') return { p: [x + .62, 1.5, z + .92], t: [x + .88, 0, z + .3], l: [x + .88, z, .8] };
    if (v === 'right') return { p: [x + 1.16, 1.5, z + .94], t: [x + .9, 0, z + .33], l: [x + .9, z, .8] };
    return rest(k); };
  let sport = null, view = null, P = new T.Vector3(), Q = new T.Vector3(), an = 0, tracked = false; const acts = new Map(); let running = false;
  const draw = () => { cam.position.copy(P); cam.lookAt(Q); R.render(S, cam); };
  /* On slower phones, draw a little softer while things move and sharpen again at rest */
  const full = R.getPixelRatio(); let soft = 0, last = 0, slow = 0; const sharp = r => { if (R.getPixelRatio() !== r) R.setPixelRatio(r); };
  const pace = n => { if (last && n - last < 200) { slow = slow * .85 + (n - last) * .15; if (slow > 24 && soft < 2) { soft++; slow = 16; } } last = n; sharp(Math.max(1, full * [1, .72, .52][soft])); };
  const tick = n => { pace(n); acts.forEach((a, id) => { const q = Math.min(1, Math.max(0, (n - a.t0) / a.d)); a.f(q); if (a.shadow) R.shadowMap.needsUpdate = true; if (q >= 1) { acts.delete(id); if (a.end) a.end(); } }); if (!acts.size) { sharp(full); last = 0; } draw(); if (acts.size) requestAnimationFrame(tick); else running = false; };
  const act = (id, d, f, shadow, end) => { acts.set(id, { t0: performance.now(), d: still ? 1 : d, f, shadow, end }); if (!running) { running = true; requestAnimationFrame(tick); } };
  const bounce = q => { const n = 7.5625, d = 2.75; return q < 1 / d ? n * q * q : q < 2 / d ? n * (q -= 1.5 / d) * q + .75 : q < 2.5 / d ? n * (q -= 2.25 / d) * q + .9375 : n * (q -= 2.625 / d) * q + .984375; };
  const show = (k, v) => { const far = !!VIEW(k, v).far, l = lay(k); Object.entries(courts).forEach(([n, g]) => g.visible = n === k); Object.entries(lays).forEach(([n, o]) => o.g.visible = n === k && !far); Object.entries(shots).forEach(([n, g]) => g.visible = n === k && (v === 'map' || v === 'side')); if (v === 'map' || v === 'side') seen(k).visible = true; courts[k].userData.cage.visible = v === 'side'; people.visible = v === 'side'; l.p.visible = tracked || v === 'track'; if (v === 'track' && !tracked) l.p.position.set(0, -.375, .02); else l.p.position.set(0, -.309, .02); l.b.visible = v !== 'track'; const c = new T.Color(KIT[k].sky); S.background = c; const V = VIEW(k, v), D = Math.hypot(V.p[0] - V.t[0], V.p[1], V.p[2] - V.t[2]); S.fog = new T.Fog(c, Math.max(46, D * 1.25), Math.max(150, D * 3.4)); lit(...V.l); };
  const size = () => { const w = app.clientWidth, h = app.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = (h < 760 ? 46 : 40) * Math.max(1, .462 / cam.aspect); cam.updateProjectionMatrix(); if (sport) draw(); };
  const api = {
    go(k, v, on) {
      const V = VIEW(k, v), c = new T.Vector3(...V.p), d = new T.Vector3(...V.t); court(k); lay(k); const changed = k !== sport, from = view, same = !changed && from === v && on === tracked; tracked = on; if (same) return; sport = k; view = v;
      if (changed || !from || still) { acts.delete('cam'); P.copy(c); Q.copy(d); show(k, v); draw(); if (changed && from && !V.far) api.drop(); return; }
      if (from === v) { show(k, v); draw(); return; }
      const a = P.clone(), b = Q.clone(), side = v === 'side' || from === 'side', orbit = side && (VIEW(k, from).far && V.far), rise = !!VIEW(k, from).far !== !!V.far; let sw = !1; const sph = o => new T.Spherical().setFromVector3(o), A = sph(a), C = sph(c); if (rise === false && !orbit) { show(k, v); sw = true; }
      act('cam', rise ? 1500 : orbit ? 1250 : 800, q => { const e = q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2; if (orbit) { P.setFromSpherical(new T.Spherical(A.radius + (C.radius - A.radius) * e, A.phi + (C.phi - A.phi) * e, A.theta + (C.theta - A.theta) * e)); Q.lerpVectors(b, d, e); } else if (rise) { const h = Math.exp(Math.log(a.y) + (Math.log(c.y) - Math.log(a.y)) * e), z = (h - a.y) / (c.y - a.y || 1); P.lerpVectors(a, c, z); Q.lerpVectors(b, d, z); } else { P.lerpVectors(a, c, e); Q.lerpVectors(b, d, e); } if (!sw && q > .35) { sw = true; show(k, v); } });
    },
    drop() { const l = lay(sport); act('drop', 900, q => { const e = bounce(q); l.r.position.y = .004 + (1 - e) * .5; l.r.rotation.z = .5 + (1 - Math.min(1, q * 1.5)) * 2.2; }, true); api.ballBack(.7); },
    /* swing the racket and send the ball away; ballBack returns it */
    swing() { const l = lay(sport); act('drop', 520, q => { l.r.rotation.z = .5 + (q < .35 ? -q / .35 * .5 : q < .6 ? -.5 + (q - .35) / .25 * 1.0 : .5 * (1 - (q - .6) / .4)); l.r.position.y = .004 + Math.sin(q * PI) * .05; }, true); },
    ballAt() { const l = lay(sport), p = l.b.getWorldPosition(new T.Vector3()).project(cam); return [(p.x + 1) / 2 * app.clientWidth, (1 - p.y) / 2 * app.clientHeight]; },
    ballAway() { lay(sport).b.visible = false; acts.delete('ball'); R.shadowMap.needsUpdate = true; draw(); },
    ballBack(h = .45) { const l = lay(sport); if (view !== 'home') return; l.b.visible = true; act('ball', 1150, q => { const e = bounce(q); l.b.position.y = RAD[sport] + (1 - e) * h; if (sport !== 'badminton') l.b.rotation.x = l.home.x + (1 - q) * (1 - q) * 6; }, true); },
    clip() { const l = lay(sport); act('clip', 650, q => { const z = q - 1; l.p.position.y = -.375 + .066 * (1 + 2.9 * z * z * z + 1.9 * z * z); }, true); },
    project(k, v, pts) { const V = VIEW(k, v), c = cam.clone(); c.position.set(...V.p); c.lookAt(...V.t); c.updateMatrixWorld(); return pts.map(([x, z]) => { const p = new T.Vector3(x, 0, z).project(c); return [(p.x + 1) / 2 * app.clientWidth, (1 - p.y) / 2 * app.clientHeight]; }); },
    size, state: () => ({ sport, view, acts: acts.size, tris: R.info.render.triangles })
  };
  /* Cut-out pictures of each racket and ball, for the picker and the flying ball */
  api.pictures = () => { const out = { racket: {}, ball: {}, floor: {} }, TS = new T.Scene(); TS.environment = S.environment; const l = new T.DirectionalLight('#fff0d8', 2.4); l.position.set(-1.2, 1.6, 2.2); TS.add(l, new T.AmbientLight('#cfe0ff', .35)); const pr = R.getPixelRatio(); R.setPixelRatio(1); const shot = (o, w, h, x, y0, y1) => { const c = new T.OrthographicCamera(-x, x, y1, y0, .01, 5); c.position.z = 2; TS.add(o); R.setSize(w, h, false); R.setClearColor(0, 0); R.render(TS, c); TS.remove(o); const k = document.createElement('canvas'); k.width = w; k.height = h; k.getContext('2d').drawImage(canvas, 0, 0); return k.toDataURL(); };
    for (const k in KIT) { const g = new T.Group(); MODEL[k](g); out.racket[k] = shot(g, 336, 576, .14, -.31, .17); const b = makeBall(k), r = RAD[k] * (k === 'badminton' ? 1.9 : 1.04); k === 'badminton' ? (b.rotation.set(.25, 0, 2.6), b.position.set(.008, .014, 0)) : k === 'squash' ? b.rotation.set(1.2, 0, .3) : b.rotation.set(.3, .5, .4); out.ball[k] = shot(b, 112, 112, r, -r, r); out.floor[k] = skin(k).image.toDataURL('image/jpeg', .82); }
    R.setPixelRatio(pr); return out; };
  new ResizeObserver(size).observe(app); size(); return api;
}
