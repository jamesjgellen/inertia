/* The logo at the top of every screen. At rest it is always the plain logo; it watches the ball and your finger, and has a short list of moods. */
function makeEye(app, still) {
  const U = 52, R0 = 27, OFF = 14, REST = { x: 1, y: 1, p: 1, u: 0, l: 0, t: 0, sx: 1, sy: 1, dx: 0, dy: 0, v: 0 };
  const b = document.createElement('button'); b.id = 'eye'; b.dataset.act = 'home'; b.setAttribute('aria-label', 'Cortelo. Go to the home screen');
  b.innerHTML = `<svg viewBox="-70 -70 140 140" aria-hidden="true"><defs><clipPath id="lids"><path/></clipPath><clipPath id="white"><circle r="${U}"/></clipPath></defs><g class="all"><g clip-path="url(#lids)"><circle class="w" r="${U}"/><g clip-path="url(#white)"><g class="b"><circle r="${R0 + .5}"/><path class="w" d="${CORTELO.seams}"/></g></g></g></g></svg>`;
  /* phone on its side: iPhones can't be locked upright, so the eye asks for it back (style.css decides when it shows) */
  const side = document.createElement('div'); side.id = 'side'; side.setAttribute('role', 'alert');
  side.innerHTML = `<svg viewBox="-56 -56 112 112" aria-hidden="true"><circle r="${U}" fill="#f6f1e5"/><g transform="translate(${OFF} ${OFF})"><circle r="${R0 + .5}" fill="#1b41ad"/><path fill="#f6f1e5" d="${CORTELO.seams}"/></g></svg><div><h1>Wrong grip.</h1><p>Turn your phone upright.</p></div>`; document.body.append(side);
  app.append(b); const lids = b.querySelector('#lids path'), all = b.querySelector('.all'), ball = b.querySelector('.b');
  /* x, y: where it looks. p: how big the ball is. u, l: top and bottom lid. t: tilt of the top lid. sx, sy, dx, dy: stretch, shake and hop. v: a frown, the top lid dipping in the middle. Each line is when (ms) and what changes from the plain logo. */
  const MOOD = {
    blink: [[0, { u: 1, l: .5 }], [110, {}], [260]],
    shock: [[0, { x: 0, y: 0, p: .8, sx: .9, sy: .82 }], [110, { x: 0, y: 0, p: .55, sx: 1.2, sy: 1.28, dy: -4 }], [1000, { x: 0, y: 0, p: .7, sx: 1.08, sy: 1.08 }], [1300, { u: 1, l: .5 }], [1400, {}], [1650]],
    happy: [[0, { x: 0, y: .3, sx: 1.14, sy: .82 }], [130, { x: 0, y: -.7, l: .62, sx: .94, sy: 1.1, dy: -13 }], [330, { x: 0, y: -.6, l: .66, sx: 1.1, sy: .9 }], [460, { x: 0, y: -.7, l: .62, dy: -9 }], [640, { x: 0, y: -.6, l: .66 }], [1700, {}], [1950]],
    sad: [[0, { x: 0, y: 1.1 }], [250, { x: -.2, y: 1.25, u: .5, t: .5, sy: .95, dy: 3 }], [1900, { u: 1, l: .5 }], [2010, {}], [2250]],
    side: [[0, { x: -1.3, y: .3, u: .42 }], [800, { x: 1.35, y: .5, u: .46 }], [1700, { x: -1.3, y: .3, u: .46 }], [2300, {}], [2550]],
    doubt: [[0, { x: -1.2, y: .2, u: .4, l: .38 }], [700, { x: 1.2, y: .2, u: .4, l: .38 }], [1500, { x: 0, y: .2, u: .46, l: .42 }], [2300, {}], [2550]],
    roll: [[0, { x: 1.4, y: 0, u: .2 }], [130, { x: 1, y: -1, u: .12 }], [240, { x: 0, y: -1.45, u: .1 }], [520, { x: -1, y: -1, u: .12 }], [630, { x: -1.4, y: 0, u: .25 }], [740, { x: -1, y: 1, u: .35 }], [850, { x: 0, y: 1.2, u: .45 }], [1150, {}], [1400]],
    /* poked too often: first a glare, then a proper temper, then it wants nothing to do with you */
    cross: [[0, { x: 0, y: .55, v: .72 }], [1500, { u: 1, l: .5 }], [1610, {}], [1850]],
    angry: [[0, { x: 0, y: .6, p: .85, v: 1.1, sx: 1.12, sy: .92 }], ...Array.from({ length: 10 }, (_, i) => [120 + i * 65, { x: 0, y: .6, p: .74, v: 1.15, sx: 1.16, sy: 1.08, dx: i % 2 ? 9 : -9 }]), [800, { x: 0, y: .6, p: .8, v: 1.1, sx: 1.08 }], [2200, { u: 1, l: .5 }], [2310, {}], [2550]],
    /* your rival's page: narrows, looks them up and down, stares */
    glare: [[0, { x: 0, y: .6, v: 1, l: .1 }], [900, { x: -.9, y: .7, v: 1, l: .2 }], [1400, { x: .9, y: .7, v: 1, l: .2 }], [1900, { x: 0, y: .6, p: .84, v: 1.1, l: .24, sx: 1.06 }], [3100, { u: 1, l: .5 }], [3210, {}], [3450]],
    /* you beat them: can't believe it, then bounces about */
    gloat: [[0, { x: 0, y: 0, p: .6, sx: 1.2, sy: 1.25 }], [420, { x: 0, y: -.6, l: .66, sx: 1.18, sy: .8 }], ...[0, 1, 2, 3].flatMap(i => [[540 + i * 330, { x: i % 2 ? .7 : -.7, y: -.8, l: .62, sx: .94, sy: 1.12, dy: -15, dx: i % 2 ? 7 : -7 }], [710 + i * 330, { x: 0, y: -.6, l: .66, sx: 1.14, sy: .86 }]]), [2900, {}], [3150]],
    sulk: [[0, { u: 1, l: .5, dy: 3 }], [1700, { x: -1.4, y: .5, v: .6 }], [2700, { u: 1, l: .5, dy: 3 }], [3600, {}], [3850]],
    weigh: [[0, { x: -1.35, y: .4 }], [330, { x: 1.35, y: .4 }], [660, { x: -1.35, y: .4 }], [960, { x: 1.35, y: .4 }], [1230, { x: 0, y: 0, l: .5 }], [1900, {}], [2100]],
    /* waiting for you to decide about a score */
    wait: [[0, { x: -1.2, y: .5, u: .4, l: .34 }], [800, { x: 1.2, y: .5, u: .4, l: .34 }], [1600, { x: 0, y: 1.2, u: .44, l: .3 }], [2700, { x: 0, y: 1.2, u: 1, l: .5 }], [2810, { x: 0, y: 1.2, u: .44, l: .3 }], [9e8]],
    swing: [[0, { x: -1.4, y: .5 }], [450, { x: 1.4, y: -.4, sx: 1.08 }], [800, { x: -1.4, y: .5 }], [1250, { x: 1.4, y: -.4, sx: 1.08 }], [1600, {}], [1850]],
    shut: [[0, { u: 1, l: .5 }], [1900, { x: 1, y: .4, u: .62, l: .2 }], [2350, { u: 1, l: .5 }], [3500, {}], [3750]],
    doze: [[0, { x: 0, y: 1, u: .42, t: .1 }], [1500, { x: 0, y: 1.2, u: .63, l: .16, dy: 3 }], [3e3, { u: 1, l: .5, dy: 4 }], [9e8]],
    wake: [[0, { u: .2, sy: 1.12, dy: -3 }], [160, { u: 1, l: .5 }], [260, {}], [420, { u: 1, l: .5 }], [520, {}], [760]],
    burst: [[0, { sx: 1.1, sy: 1.1 }], [160, {}], [900]]
  };
  let now = { ...REST }, vel = Object.fromEntries(Object.keys(REST).map(k => [k, 0])), run = null, t0 = 0, next = null, eyeing = null, seen = -1e9, id = 0, last = 0, shown = false, idle = 0;
  const f = v => v.toFixed(2), spot = () => { const r = b.getBoundingClientRect(), a = app.getBoundingClientRect(); return [r.left - a.left + r.width / 2, r.top - a.top + r.height / 2]; };
  const paint = () => {
    /* two lids, each a curve: [height at the sides, height of the bend]. As it shuts they slide into one thin, sleepy curve and the ball goes out of sight. */
    const top = -56 + now.u * 72, bot = 56 - now.l * 64, k = now.t * 26, bow = 22 * Math.min(1, Math.max(0, now.u * 2)), up = 34 * Math.min(1, Math.max(0, now.l * 2)), c = Math.min(1, Math.max(0, (now.u - .66) / .3)), m = (a, z) => a + (z - a) * c;
    const T = [m(top, -4), m(top - bow, 40)], B = [m(bot + up / 4, 8), m(bot - up, 58)];
    /* the top lid in two halves that meet in the middle, so a frown can pull them into a sharp V */
    const v = Math.max(0, now.v) * (1 - c), e = T[0] + (-60 - T[0]) * v, h = (T[0] + T[1]) / 2, y = h + (-17 - h) * v, n = h + ((e + y) / 2 - h) * v;
    lids.setAttribute('d', `M-75 ${f(e - k)}Q-37.5 ${f(n - k / 2)} 0 ${f(y)}Q37.5 ${f(n + k / 2)} 75 ${f(e + k)}V${f(B[0])}Q0 ${f(B[1])} -75 ${f(B[0])}Z`); ball.style.opacity = f(1 - Math.min(1, c * 1.6));
    all.setAttribute('transform', `translate(${f(now.dx)} ${f(now.dy)}) scale(${f(now.sx)} ${f(now.sy)})`); ball.setAttribute('transform', `translate(${f(now.x * OFF)} ${f(now.y * OFF)}) scale(${f(now.p)})`);
  };
  const tick = t => {
    const d = Math.min(40, Math.max(1, t - last)) / 1000; last = t; let to = REST, busy = false;
    if (run) { const q = t - t0; let i = 0; while (i < run.length - 1 && q >= run[i + 1][0]) i++; if (i === run.length - 1) { run = null; if (next) { const n = next; next = null; mood(n); } } else { to = { ...REST, ...run[i][1] }; busy = run[i + 1][0] < 1e8; } }
    if (t - seen < 260 && (!run || run === MOOD.burst)) { const [cx, cy] = spot(), x = eyeing[0] - cx, y = eyeing[1] - cy, l = Math.hypot(x, y) || 1, k = 1.45 * Math.min(1, l / 40); to = { ...to, x: x / l * k, y: y / l * k }; busy = true; }
    /* every part is on its own little spring, so moods run into each other without a jump */
    for (const k in now) { const lid = k === 'u' || k === 'l', w = lid ? 46 : k === 'x' || k === 'y' ? 26 : k === 'dx' ? 60 : k === 'v' ? 32 : 24, z = lid ? 1 : k === 'x' || k === 'y' || k === 'v' ? .85 : .5; for (let n = 0; n < 4; n++) { vel[k] += (w * w * (to[k] - now[k]) - 2 * z * w * vel[k]) * d / 4; now[k] += vel[k] * d / 4; } if (Math.abs(to[k] - now[k]) > .004 || Math.abs(vel[k]) > .02) busy = true; }
    if (!busy) { now = { ...to }; for (const k in vel) vel[k] = 0; } paint(); id = busy || run && !(run === MOOD.doze && t - t0 > 4e3) && !(run === MOOD.wait && t - t0 > 4e3) ? requestAnimationFrame(tick) : 0;
  };
  const go = () => { if (still || !shown) return; if (!id) { last = performance.now(); id = requestAnimationFrame(tick); } };
  /* later: wait for the one that is playing to finish */
  function mood(n, later) { if (still || !shown) return; if (later && run && run !== MOOD.doze && run !== MOOD.wait) { next = n; return; } run = MOOD[n]; next = null; t0 = performance.now(); go(); rest(); }
  /* an odd blink so it feels alive, and it nods off if nobody touches anything */
  function rest() { clearTimeout(idle); if (still || !shown) return; idle = setTimeout(() => { if (!run && !document.hidden) mood('blink'); else if (run !== MOOD.doze) rest(); }, 5000 + Math.random() * 5000); }
  let touched = performance.now(), dozing = 0; const awake = () => { touched = performance.now(); clearTimeout(dozing); if (run === MOOD.doze) mood('wake'); if (!still) dozing = setTimeout(() => { if (shown && !document.hidden) { mood('doze'); clearTimeout(idle); } }, 30000); };
  app.addEventListener('pointerdown', awake, true); app.addEventListener('pointermove', () => { if (performance.now() - touched > 1000) awake(); }, true); awake(); paint();
  let pokes = 0, poked = 0;
  return {
    mood, calm() { if (run && run !== MOOD.burst) { run = next = null; go(); } }, watch(x, y) { if (!shown || still) return; eyeing = [x, y]; seen = performance.now(); go(); },
    /* where it is and what colour: on a court it is white, on the white bar it takes the court's colour */
    show(on, col, solid, big) { b.style.setProperty('--ball', solid ? '#fff' : col); b.classList.toggle('solid', solid); b.classList.toggle('big', !!big); b.style.setProperty('--y', (big || 0) + 'px'); if (on === shown) return; shown = on; b.classList.toggle('on', on); if (on) { now = { ...REST, sx: .1, sy: .1 }; if (still) now = { ...REST }; paint(); mood('burst'); awake(); } else { run = next = null; cancelAnimationFrame(id); id = 0; clearTimeout(idle); } },
    /* tapped when already home: it blinks, then glares, then loses its temper, then sulks */
    poke() { const n = performance.now(); pokes = n - poked < 2500 ? pokes + 1 : 0; poked = n; mood(['wake', 'cross', 'angry', 'sulk'][Math.min(3, pokes)]); },
    state: () => ({ now: { ...now }, mood: Object.keys(MOOD).find(k => MOOD[k] === run) || '' })
  };
}
