// An orange grove painted one brush stroke at a time. The sun is a citrus slice, half peeled.
const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)');
const paint = document.getElementById('paint'), grass = document.getElementById('grass');
const sunny = document.getElementById('sun'), ground = document.getElementById('ground');
const P = paint.getContext('2d'), U = sunny.getContext('2d'), L = ground.getContext('2d'), G = grass.getContext('2d');
const TAU = Math.PI * 2, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
let W, H, S, queue = [], blades = [], frame = 0, done = 0, began = 0, pointer = -1e4, seed;
let trees = [], oranges = [], sprite, shade, floor, full, held = null, shaken = null, trail = [], last = 0, nextDrop = 0, shown = false;
let sun, land = 0, rising = 0, risen = false;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const css = (c, j = 0) => { const d = (rnd() - .5) * j; return `rgb(${c.map(v => Math.round(Math.max(0, Math.min(255, v + d)))).join()})`; };
const dab = (x, y, a, len, w, c, j = 18) => queue.push([x, y, Math.cos(a) * len / 2, Math.sin(a) * len / 2, w, css(c, j)]);

function compose() {
  seed = 7; queue = []; blades = []; trees = [];
  const C = {}; for (const k in S) C[k] = Array.isArray(S[k]) ? S[k].map(rgb) : rgb(S[k]);
  const phone = W < 700, hy = H * .72, r = phone ? Math.min(W * .24, H * .1) : Math.min(W * .14, H * .19);
  const sx = W * (phone ? .6 : .76), sy = H * (phone ? .53 : .29);
  const far = x => hy - H * (phone ? .55 : 1) * (.085 + .045 * Math.sin(x / W * 5 + 1) + .018 * Math.sin(x / W * 13));
  const near = x => hy - H * (.03 + .03 * Math.sin(x / W * 4 + 3.6));

  // sky, big strokes first, swirling round the sun
  for (const [gap, len, w] of [[30, 74, 36], [13, 32, 10]]) {
    const layer = [];
    for (let y = -10; y < hy + 10; y += gap * .8) for (let x = -20; x < W + 20; x += gap) {
      const px = x + (rnd() - .5) * gap, py = y + (rnd() - .5) * gap, dx = px - sx, dy = py - sy, d = Math.hypot(dx, dy);
      const t = Math.max(0, Math.min(2.999, py / hy * 3)), i = t | 0;
      let c = mix(C.sky[i], C.sky[i + 1], t - i);
      c = mix(c, C.glow, Math.pow(Math.max(0, 1 - d / (r * 3.1)), 1.4) * .95);
      const pull = Math.max(0, 1 - d / (r * 5)), round = Math.atan2(dx, -dy);
      layer.push([px, py, Math.cos(round) < 0 ? (round + Math.PI) * pull : round * pull, len * (.7 + rnd() * .6), w, c]);
    }
    for (let i = layer.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [layer[i], layer[j]] = [layer[j], layer[i]]; }
    layer.forEach(a => dab(...a, 20));
  }

  // the slice, painted around its own centre so it can move
  const from = queue.length, k = r / 91, rindDab = (x, y, a) => dab(x * k, y * k, a, 11 * k, 4.5 * k, mix(C.rind, C.flesh[1], rnd() * .45), 18);
  for (let i = 0; i < 2200; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * r * .93; dab(Math.cos(a) * d, Math.sin(a) * d, a + Math.PI / 2, r * .12, r * .06, C.pith, 12); }
  for (let s = 0; s < 8; s++) for (let i = 0; i < 260; i++) {
    const d = r * (.2 + .58 * Math.sqrt(rnd())), room = Math.PI / 8 - Math.asin(Math.min(.38, r * .062 / d));
    const a = s * Math.PI / 4 + .2 + (rnd() * 2 - 1) * room;
    dab(Math.cos(a) * d, Math.sin(a) * d, a, r * .1, r * .035, mix(C.flesh[0], C.flesh[1], rnd()), 16);
  }
  // rind that stays on
  for (let a = 100; a <= 360; a += 1.2) for (let n = 0; n < 4; n++) { const t = a * TAU / 360, d = 91 + (rnd() - .5) * 7; rindDab(Math.cos(t) * d, Math.sin(t) * d, t + Math.PI / 2); }
  const art = picture(queue.splice(from), -r * 1.15, -r * 1.15, r * 2.3, r * 2.3);
  // rind that peels: a chain of short links, each knowing its direction when wrapped and when curled
  const curl = [[91, 0]], links = [];
  for (const [a, b, c, d] of [[[91, 0], [91, 40], [128, 62], [124, 104]], [[124, 104], [121, 136], [78, 136], [80, 108]], [[80, 108], [81, 92], [102, 92], [102, 106]]])
    for (let t = .03; t <= 1; t += .03) { const u = 1 - t; curl.push([0, 1].map(i => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i])); }
  let turn = Math.PI / 2;
  for (let i = 1; i < curl.length; i++) {
    const dx = curl[i][0] - curl[i - 1][0], dy = curl[i][1] - curl[i - 1][1], t = i / (curl.length - 1), a = Math.atan2(dy, dx);
    turn = a + Math.round((turn - a) / TAU) * TAU;
    const mark = queue.length;
    for (let n = 0; n < 4; n++) rindDab((rnd() - .5) * 7, (rnd() - .5) * 7, 0);
    links.push({ t, on: Math.PI / 2 + t * 100 * TAU / 360, off: turn, onLen: 91 * 100 * TAU / 360 / (curl.length - 1), offLen: Math.hypot(dx, dy), dabs: queue.splice(mark) });
  }
  sun = { x: sx, y: sy, r, k, art, links, below: hy + r * 1.3 };
  land = queue.length;

  // hills
  for (const [edge, col, end] of [[far, C.far, hy], [near, C.near, hy + 8]])
    for (let x = -10; x < W + 10; x += 9) for (let y = edge(x); y < end + 6; y += 7)
      dab(x + rnd() * 9, y + rnd() * 5, Math.atan2(edge(x + 9) - edge(x), 9), 24, 9, mix(col, C.sky[3], .28 * (1 - (y - edge(x)) / (H * .12))), 20);
  // field, with an undercoat so no sky shows through
  for (let y = hy + 8; y < H + 20; y += 14) for (let x = 0; x < W + 20; x += 24) dab(x, y, 0, 40, 22, mix(C.field[0], C.field[1], (y - hy) / (H - hy) * 1.15), 10);
  for (let y = hy - 4; y < H + 20; y += 9) for (let x = -10; x < W + 10; x += 11) {
    const t = (y - hy) / (H - hy);
    dab(x + rnd() * 11, y + rnd() * 9, t < .12 ? 0 : -Math.PI / 2 + (rnd() - .5) * .6, 16 + t * 26, 8 + t * 5, mix(C.field[0], C.field[1], t * 1.15), 24);
  }
  // grove, far rows first
  const u = Math.min(W, H * 1.5);
  // plan from the front row back, putting each further tree where the nearer ones hide it least
  const plan = [];
  for (const [lane, row, count, size] of [[2, .115, 5, .066], [1, .05, 6, .036], [0, .015, 8, .021]]) {
    const n = phone ? Math.ceil(count * .55) : count;
    for (let i = 0; i < n; i++) {
      const q = u * size * (phone ? 1.5 : 1) * (.85 + rnd() * .3), base = hy + H * row;
      // how much of a tree standing at x would show, from 0 to 1
      const seen = x => { let n = 0; for (let k = 0; k < 40; k++) { const a = k * 2.4, d = Math.sqrt((k + .5) / 40) * q, px = x + Math.cos(a) * d, py = base - q * 1.25 + Math.sin(a) * d; n += px > 0 && px < W && !plan.some(p => Math.hypot((px - p.x) / p.q, (py - p.base + p.q * 1.25) / (p.q * .95)) < 1.05); } return n / 40; };
      let x = W * (i + .25 + rnd() * .5) / n;
      if (lane < 2) for (let a = 0; a < 60; a++) { const other = q + rnd() * (W - 2 * q); if (seen(other) > seen(x)) x = other; }
      if (lane < 2 && seen(x) < .35) continue; // no visible spot left, so leave it out
      plan.push({ lane, x, q, base });
    }
  }
  for (const { lane, x, q, base } of plan.reverse()) {
      const cy = base - q * 1.25, mark = queue.length;
      for (let j = 0; j < 14; j++) dab(x + (rnd() - .5) * q * .22, base - rnd() * q * .7, -Math.PI / 2, q * .4, q * .1, C.trunk, 24);
      for (let j = 0; j < 24; j++) { const a = rnd() * TAU, d = rnd() * .6; dab(x + Math.cos(a) * d * q, cy + Math.sin(a) * d * q * .8, a, q * .4, q * .4, C.leaf[0], 14); }
      for (let j = 0; j < 150; j++) {
        const a = rnd() * TAU, d = Math.sqrt(rnd()), ox = Math.cos(a) * d, oy = Math.sin(a) * d;
        dab(x + ox * q, cy + oy * q * .85, a + 1.2, q * .32, q * .15, mix(C.leaf[0], C.leaf[1], .5 - oy * .5 + ox * (x < sx ? .25 : -.25)), 22);
      }
      const spots = Array.from({ length: 13 }, () => { const a = rnd() * TAU, d = Math.sqrt(rnd()) * .85; return [x + Math.cos(a) * d * q, cy + Math.sin(a) * d * q * .85]; });
      trees.push({ lane, x, cy, base, q, s: 0, v: 0, spots, art: picture(queue.splice(mark), x - q * 1.5, cy - q * 1.4, q * 3, base - cy + q * 1.7) });
    }
  // oranges: thirteen hanging on each tree, a few already in the grass.
  // Lanes 0 and 1 are the trees further back, whose oranges stay small and land beside them. Lane 2 is the front.
  floor = hy + (H - hy) * .8;
  const R = Math.max(17, Math.min(25, Math.min(W, H) * .029)), big = () => R * (.88 + rnd() * .24);
  full = R;
  if (!oranges.length) {
    trees.forEach((t, tree) => t.spots.forEach(([hx, hy]) => oranges.push({ tree, lane: t.lane, hx, hy, x: hx, y: hy, vx: 0, vy: 0, a: rnd() - .5, w: 0, r: t.q * .1, R: t.lane === 2 ? big() : t.q * .115, floor: t.lane === 2 ? floor : t.base + t.q * (rnd() * .25) })));
    for (let i = 0, n = phone ? 3 : 6; i < n; i++) { const r = big(); oranges.push({ tree: -1, lane: 2, floor, x: W * (i + .2 + rnd() * .6) / n, y: floor - r, vx: 0, vy: 0, a: rnd() * TAU, w: 0, r, R: r }); }
  }
  const mark2 = queue.length;
  for (let i = 0; i < 170; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * 27; dab(Math.cos(a) * d, Math.sin(a) * d, a + 1.57, 15, 7, mix(C.fruit, C.flesh[1], rnd() * .55), 14); }
  dab(0, -23, 1.5, 5, 6, C.trunk, 0); dab(7, -25, .35, 12, 6, C.leaf[1], 0);
  sprite = picture(queue.splice(mark2), -34, -34, 68, 68);
  // grass that moves
  const n = Math.min(900, W * .62 | 0);
  for (let i = 0; i < n; i++) {
    const t = Math.pow((i + rnd()) / n, .8), c = mix(C.field[0], C.field[1], .25 + t * .7 + (rnd() - .5) * .35);
    blades.push({ x: rnd() * W, y: hy + (H - hy) * (.22 + t * .9), h: 14 + t * 62 * (.6 + rnd() * .6), w: 1.5 + t * 3.5, c: css(c, 26), lean: (rnd() - .5) * .5, p: rnd() * 2,
                  f: rnd() < .09 ? css(C.bloom[rnd() * 3 | 0], 14) : null });
  }
}

function line(g, [x, y, dx, dy, w, c]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x - dx, y - dy); g.lineTo(x + dx, y + dy); g.stroke(); }

function stroke(n) {
  P.lineCap = 'round';
  L.lineCap = 'round';
  for (; done < Math.min(n, queue.length); done++) line(done < land ? P : L, queue[done]);
}

// Strokes painted onto their own small canvas, for things that move.
function picture(strokes, x, y, w, h) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), k = 2;
  c.width = w * k; c.height = h * k; g.scale(k, k); g.translate(-x, -y); g.lineCap = 'round';
  strokes.forEach(s => line(g, s));
  return { c, x, y, w, h };
}

// The big orange. rise: 0 is under the ground, 1 is in the sky. peel: 0 is fully wrapped, 1 is the finished curl.
function drawSun(rise, peel) {
  const back = (t, s) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2, up = back(rise, .9);
  U.clearRect(0, 0, W, H);
  U.save(); U.translate(sun.x, sun.below + (sun.y - sun.below) * up); U.rotate((rise - 1) * (1 - rise) * 4); U.lineCap = 'round';
  U.drawImage(sun.art.c, sun.art.x, sun.art.y, sun.art.w, sun.art.h);
  let x = 91, y = 0;
  for (const l of sun.links) {
    // it springs away from the fruit first, then the tip curls up
    const e = back(clamp(peel * 1.7 - l.t * .7, 0, 1), 1.3), a = l.on + (l.off - l.on) * e, len = l.onLen + (l.offLen - l.onLen) * e;
    x += Math.cos(a) * len; y += Math.sin(a) * len;
    U.save(); U.translate(x * sun.k, y * sun.k); U.rotate(a); l.dabs.forEach(d => line(U, d)); U.restore();
  }
  U.restore();
}

function drawOrange(o, x = o.x, y = o.y) {
  const k = o.r / 30;
  G.save(); G.translate(x, y); G.scale(k, k);
  G.save(); G.rotate(o.a); G.drawImage(sprite.c, sprite.x, sprite.y, sprite.w, sprite.h); G.restore();
  G.fillStyle = shade; G.beginPath(); G.arc(0, 0, 30, 0, TAU); G.fill();
  G.restore();
}

function wind(time) {
  G.clearRect(0, 0, W, H); G.lineCap = 'round';
  const fade = done >= queue.length ? 1 : clamp((done / queue.length - .8) * 5, 0, 1);
  if (fade === 1) shown = true;
  G.globalAlpha = fade;
  for (let lane = 0; lane < 3; lane++) {
    trees.forEach((t, i) => {
      if (t.lane !== lane) return;
      t.lean = t.s + (still.matches ? 0 : Math.sin(time / 1500 + i * 1.7) * .008);
      G.save(); G.transform(1, 0, -t.lean, 1, t.lean * t.base, 0); G.drawImage(t.art.c, t.art.x, t.art.y, t.art.w, t.art.h); G.restore();
    });
    for (const o of oranges) if (o.lane === lane) {
      if (o.tree >= 0) { o.x = o.hx + trees[o.tree].lean * (trees[o.tree].base - o.hy); o.y = o.hy; drawOrange(o); }
      else if (lane < 2) drawOrange(o);
    }
  }
  G.globalAlpha = 1;
  let fruit = false;
  const loose = () => {
    fruit = true; G.globalAlpha = shown ? 1 : fade;
    const free = oranges.filter(o => o.tree < 0 && o.lane === 2);
    for (const o of free) {
      const up = Math.max(0, 1 - (floor - o.r - o.y) / (H * .5));
      G.fillStyle = `rgba(10, 14, 8, ${.4 * up * up})`; G.beginPath(); G.ellipse(o.x, floor, o.r * (1.5 - up * .45), o.r * .28, 0, 0, TAU); G.fill();
    }
    free.forEach(o => drawOrange(o)); G.globalAlpha = 1;
  };
  for (const b of blades) {
    if (!fruit && b.y > floor + 8) loose();
    const near = (b.x - pointer) / 130, push = Math.exp(-near * near) * Math.sign(near) * .7;
    const tip = (b.lean + Math.sin(time / 1100 + b.x / 170 + b.p) * .2 + push) * b.h, tx = b.x + tip, ty = b.y - b.h;
    G.strokeStyle = b.c; G.lineWidth = b.w; G.beginPath(); G.moveTo(b.x, b.y); G.quadraticCurveTo(b.x, b.y - b.h * .55, tx, ty); G.stroke();
    if (b.f) { G.strokeStyle = b.f; G.lineWidth = b.w * 1.6; G.beginPath(); G.moveTo(tx, ty); G.lineTo(tx + tip * .1, ty - b.h * .16); G.stroke(); }
  }
  if (!fruit) loose();
}

// --- physics, in pixels and seconds ---
const play = (name, v) => window.sound?.(name, v);
const GRAVITY = 2200, TOP_SPEED = 3800;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function drop(o) {
  const t = trees[o.tree];
  o.vx = t.v * (t.base - o.hy) * .6; o.vy = 0; o.w = (Math.random() - .5) * 4; o.tree = -1; play('knock', .1);
}

function step(dt) {
  for (const t of trees) {
    const pull = shaken && shaken.tree === t, goal = pull ? clamp((shaken.x - shaken.from) / (t.base - t.cy), -.4, .4) : 0;
    const was = t.v;
    t.v += ((goal - t.s) * (pull ? 700 : 210) - t.v * (pull ? 34 : 4.5)) * dt; t.s += t.v * dt;
    if (was * t.v < 0 && Math.abs(t.s) > .05) play('rustle', Math.abs(t.s) * 2.5 * t.q / trees.at(-1).q);
    const rate = (Math.abs(t.v) - 1.1) * .7;
    if (rate > 0) for (const o of oranges) if (trees[o.tree] === t && Math.random() < rate * dt) drop(o);
  }
  const free = oranges.filter(o => o.tree < 0);
  for (const o of free) {
    o.r += (o.R - o.r) * Math.min(1, dt * 5);
    if (o === held) {
      const k = 1 - Math.exp(-dt * 45), x = o.x, y = o.y;
      o.x = clamp(x + (o.tx - x) * k, o.r, W - o.r); o.y = clamp(y + (o.ty - y) * k, o.r, o.floor - o.r);
      o.vx = clamp((o.x - x) / dt, -TOP_SPEED, TOP_SPEED); o.vy = clamp((o.y - y) / dt, -TOP_SPEED, TOP_SPEED); o.w *= .95;
      continue;
    }
    o.vy += GRAVITY * Math.max(.3, o.R / full) * dt; o.vx *= 1 - .12 * dt; o.vy *= 1 - .12 * dt;
    o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.w * dt;
    const size = o.R / full, side = (o.x < o.r || o.x > W - o.r) && Math.abs(o.vx) > 120;
    if (side) play('wall', Math.abs(o.vx) / 2600 * size);
    if (o.y > o.floor - o.r && o.vy > 170) play('thud', o.vy / 1900 * size);
    if (o.x < o.r) { o.x = o.r; o.vx = Math.abs(o.vx) * .72; o.w *= -.5; }
    if (o.x > W - o.r) { o.x = W - o.r; o.vx = -Math.abs(o.vx) * .72; o.w *= -.5; }
    if (o.y < o.r) { o.y = o.r; o.vy = Math.abs(o.vy) * .6; }
    if (o.y > o.floor - o.r) {
      o.y = o.floor - o.r; o.vy = o.vy > 90 ? -o.vy * .48 : 0;
      o.vx *= Math.exp(-1.5 * dt); if (Math.abs(o.vx) < 4) o.vx = 0;
      o.w += (o.vx / o.r - o.w) * Math.min(1, dt * 25);
    }
  }
  for (let i = 0; i < free.length; i++) for (let j = i + 1; j < free.length; j++) {
    const a = free[i], b = free[j];
    if (a.lane !== b.lane) continue;
    const dx = b.x - a.x, dy = b.y - a.y, gap = a.r + b.r, d2 = dx * dx + dy * dy;
    if (d2 >= gap * gap || !d2) continue;
    const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ma = a === held ? 0 : 1 / (a.r * a.r), mb = b === held ? 0 : 1 / (b.r * b.r), m = ma + mb;
    const fix = Math.max(0, gap - d - .3) * .7 / m;
    a.x -= nx * fix * ma; a.y -= ny * fix * ma; b.x += nx * fix * mb; b.y += ny * fix * mb;
    const hit = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (hit < -160) play('knock', -hit / 1800 * a.R / full);
    if (hit < 0) { const k = -hit * (hit < -90 ? 1.5 : 1) / m; a.vx -= nx * k * ma; a.vy -= ny * k * ma; b.vx += nx * k * mb; b.vy += ny * k * mb; }
  }
  // a pile must not push anyone through the ground or the sides
  for (const o of free) { o.x = clamp(o.x, o.r, W - o.r); o.y = clamp(o.y, o.r, o.floor - o.r); }
}

const moving = () => held || shaken || trees.some(t => Math.abs(t.v) + Math.abs(t.s) > .004) || oranges.some(o => o.tree < 0 && (Math.abs(o.vx) + Math.abs(o.vy) > 5 || o.y < o.floor - o.r - 1 && !o.vy));

function tick(time) {
  began ||= time;
  if (done < queue.length) stroke(Math.ceil(queue.length * (time - began) / (risen ? 1600 : 1100)));
  else if (!risen) {
    rising ||= time;
    const t = time - rising; risen = t > 3100;
    drawSun(clamp(t / 1500, 0, 1), clamp((t - 1350) / 1700, 0, 1));
  }
  if (scrollY < H && !document.querySelector('dialog[open]')) {
    const dt = Math.min(.05, (time - last) / 1000 || 0), n = Math.ceil(dt * 120);
    for (let i = 0; i < n; i++) step(dt / n);
    // ripe ones let go by themselves, until there are enough in the grass
    if (shown && !still.matches && time > nextDrop) {
      const hanging = oranges.filter(o => o.tree >= 0);
      if (nextDrop && hanging.length && oranges.length - hanging.length < (W < 700 ? 10 : 20)) drop(hanging[Math.random() * hanging.length | 0]);
      nextDrop = time + (nextDrop ? 1500 + Math.random() * 4500 : 500);
    }
    wind(still.matches ? 0 : time);
  }
  last = time;
  // with reduced motion, only run while the visitor is playing
  frame = still.matches && !moving() ? 0 : requestAnimationFrame(tick);
}

function start(animate) {
  cancelAnimationFrame(frame);
  compose(); done = began = 0;
  if (!animate || still.matches) { stroke(queue.length); risen = true; }
  if (risen) drawSun(1, 1);
  frame = 0; still.matches ? wind(0) : frame = requestAnimationFrame(tick);
}

function size() {
  const box = paint.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.5);
  W = box.width; H = box.height; oranges = []; held = shaken = null;
  for (const c of [paint, sunny, ground, grass]) { c.width = W * dpr; c.height = H * dpr; c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); }
}

// Colours come from the palette in site.css, so the painting always matches the pages.
function scene() {
  const css = getComputedStyle(root), c = n => css.getPropertyValue('--' + n).trim(), all = (n, k) => Array.from({ length: k }, (_, i) => c(`${n}-${i + 1}`));
  S = { sky: all('sky', 4), glow: c('glow'), far: c('hill-far'), near: c('hill-near'), field: all('field', 2), leaf: all('leaf', 2), trunk: c('trunk'),
        fruit: c('fruit'), pith: c('pith'), flesh: all('flesh', 2), rind: c('rind'), bloom: all('bloom', 3) };
  shade = G.createRadialGradient(9, -11, 4, 0, 0, 31);
  shade.addColorStop(0, 'rgba(255, 245, 215, .38)'); shade.addColorStop(.45, 'rgba(255, 245, 215, 0)'); shade.addColorStop(1, 'rgba(90, 25, 0, .3)');
  lettering('ink', c('ink'), c('link'), .5);
  lettering('name', c('link'), c('flesh-1'), .55);
  start(true);
}

// The headline is filled with strokes too. `most` is how far a stroke may drift towards the second colour.
function lettering(part, base, accent, most) {
  const title = document.querySelector('.hello h1'), from = rgb(base), to = rgb(accent), mark = queue.length;
  seed = part.length;
  for (let y = -4; y < 216; y += 7) for (let x = -10; x < 430; x += 17) dab(x + rnd() * 17, y + rnd() * 7, -.35 + rnd() * .3, 40, 10, mix(from, to, rnd() ** 2 * most), 12);
  title.children[part === 'ink' ? 0 : 1].style.backgroundImage = `url(${picture(queue.splice(mark), 0, 0, 420, 210).c.toDataURL()})`;
  title.classList.add('painted');
}

// --- picking, throwing and shaking ---
const hero = paint.parentElement;
const spot = e => { const b = paint.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
function orangeAt([x, y], extra) {
  let best = null, near = Infinity;
  const cover = treeAt([x, y])?.lane ?? -1;
  for (const o of oranges) {
    if (o.lane < cover) continue;
    const d = Math.hypot(o.x - x, o.y - y) - o.r - extra; if (d < 0 && d < near) { near = d; best = o; } }
  return best;
}
const treeAt = ([x, y]) => trees.findLast(t => Math.hypot((x - t.x) / t.q, (y - t.cy) / (t.q * .95)) < 1.05 || Math.abs(x - t.x) < t.q * .25 && y > t.cy && y < t.base);
const busy = e => e.target.closest('a, button');

hero.addEventListener('pointerdown', e => {
  if (e.button || busy(e) || held || shaken) return;
  const p = spot(e), o = orangeAt(p, e.pointerType === 'touch' ? 16 : 5), t = !o && treeAt(p);
  if (!o && !t) return;
  if (o) { if (o.lane < 2) { o.lane = 2; o.floor = floor; o.R = full * (.88 + Math.random() * .24); } o.tree = -1; o.tx = p[0]; o.ty = p[1]; held = o; play('pluck'); } else { shaken = { tree: t, from: p[0], x: p[0] }; t.v += 2.6; play('rustle', .5); }
  hero.classList.add('played');
  trail = [[e.timeStamp, ...p]];
  hero.setPointerCapture(e.pointerId); hero.classList.add('holding');
  if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
});
hero.addEventListener('pointermove', e => {
  const p = spot(e);
  if (held) { [held.tx, held.ty] = p; trail.push([e.timeStamp, ...p]); trail = trail.filter(s => e.timeStamp - s[0] < 90); }
  else if (shaken) shaken.x = p[0];
  else hero.style.cursor = !busy(e) && (orangeAt(p, 5) || treeAt(p)) ? 'grab' : '';
});
function release(e) {
  if (held) {
    const a = trail[0], b = trail.at(-1), t = (b[0] - a[0]) / 1000, fresh = e.timeStamp - b[0] < 70 && t > .004;
    held.vx = fresh ? clamp((b[1] - a[1]) / t, -TOP_SPEED, TOP_SPEED) : 0; held.vy = fresh ? clamp((b[2] - a[2]) / t, -TOP_SPEED, TOP_SPEED) : 0;
    held.w = held.vx / held.r * .5;
    const speed = Math.hypot(held.vx, held.vy); if (speed > 500) play('throw', speed / TOP_SPEED);
  }
  held = shaken = null; hero.classList.remove('holding');
}
hero.addEventListener('pointerup', release);
hero.addEventListener('pointercancel', release);
// on phones, holding an orange should not scroll the page
hero.addEventListener('touchstart', e => { if (!busy(e) && orangeAt(spot(e.touches[0]), 16)) e.preventDefault(); }, { passive: false });

addEventListener('pointermove', e => { pointer = e.clientX; });
document.addEventListener('pointerleave', () => { pointer = -1e4; });
still.addEventListener('change', () => start(false));
let later; addEventListener('resize', () => { clearTimeout(later); later = setTimeout(() => {
  const box = paint.getBoundingClientRect(); if (box.width === W && box.height === H) return;
  size(); start(false); }, 150); });
size();
scene();
addEventListener('scenechange', scene);
