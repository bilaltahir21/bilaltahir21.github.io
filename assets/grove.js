// An orange grove painted one brush stroke at a time. The sun is a citrus slice, half peeled.
const SCENES = {
  morning: { sky: ['#78afc4', '#b5d0c4', '#f9dca6', '#ffc27d'], glow: '#fff3d2', far: '#a3ac83', near: '#7d9450', field: ['#8a9c45', '#2c4721'],
             leaf: ['#274a24', '#6f9438'], trunk: '#5b3d26', fruit: '#f5821f', pith: '#fff6e0', flesh: ['#ff9a2b', '#ffbf56'], rind: '#e96d12', bloom: ['#fff6e6', '#ffd257', '#f5903a'] },
  dusk:    { sky: ['#15133a', '#3d2456', '#95404f', '#e57a45'], glow: '#ffb46a', far: '#4b2f4f', near: '#2c2b3c', field: ['#34452b', '#0c160e'],
             leaf: ['#101f19', '#33502f'], trunk: '#21151a', fruit: '#e5701c', pith: '#ffe6bf', flesh: ['#f68a20', '#ffb145'], rind: '#dd5f0e', bloom: ['#d9c9ea', '#e0a23e', '#b3567a'] }
};
const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)');
const paint = document.getElementById('paint'), grass = document.getElementById('grass');
const P = paint.getContext('2d'), G = grass.getContext('2d');
const TAU = Math.PI * 2, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
let W, H, S, queue = [], blades = [], frame = 0, done = 0, began = 0, pointer = -1e4, seed;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const css = (c, j = 0) => { const d = (rnd() - .5) * j; return `rgb(${c.map(v => Math.round(Math.max(0, Math.min(255, v + d)))).join()})`; };
const dab = (x, y, a, len, w, c, j = 18) => queue.push([x, y, Math.cos(a) * len / 2, Math.sin(a) * len / 2, w, css(c, j)]);

function compose() {
  seed = 7; queue = []; blades = [];
  const C = {}; for (const k in S) C[k] = Array.isArray(S[k]) ? S[k].map(rgb) : rgb(S[k]);
  const phone = W < 700, hy = H * .72, r = phone ? Math.min(W * .24, H * .1) : Math.min(W * .14, H * .19);
  const sx = W * (phone ? .6 : .76), sy = H * (phone ? .51 : .29);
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

  // the slice
  for (let i = 0; i < 2200; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * r * .93; dab(sx + Math.cos(a) * d, sy + Math.sin(a) * d, a + Math.PI / 2, r * .12, r * .06, C.pith, 12); }
  for (let s = 0; s < 8; s++) for (let i = 0; i < 260; i++) {
    const d = r * (.2 + .58 * Math.sqrt(rnd())), room = Math.PI / 8 - Math.asin(Math.min(.38, r * .062 / d));
    const a = s * Math.PI / 4 + .2 + (rnd() * 2 - 1) * room;
    dab(sx + Math.cos(a) * d, sy + Math.sin(a) * d, a, r * .1, r * .035, mix(C.flesh[0], C.flesh[1], rnd()), 16);
  }
  // rind still on the slice, then the strip that is coming away
  const k = r / 91, strip = [];
  for (let a = 100; a <= 360; a += 1.2) strip.push([91 * Math.cos(a * TAU / 360), 91 * Math.sin(a * TAU / 360)]);
  for (const [a, b, c, d] of [[[91, 0], [91, 40], [128, 62], [124, 104]], [[124, 104], [121, 136], [78, 136], [80, 108]], [[80, 108], [81, 92], [102, 92], [102, 106]]])
    for (let t = .03; t <= 1; t += .03) { const u = 1 - t; strip.push([0, 1].map(i => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i])); }
  for (let i = 1; i < strip.length; i++) for (let n = 0; n < 4; n++) {
    const [x, y] = strip[i], [u, v] = strip[i - 1];
    dab(sx + (x + (rnd() - .5) * 7) * k, sy + (y + (rnd() - .5) * 7) * k, Math.atan2(y - v, x - u), 11 * k, 4.5 * k, mix(C.rind, C.flesh[1], rnd() * .45), 18);
  }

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
  for (const [row, count, size] of [[.015, 15, .021], [.05, 9, .036], [.115, 5, .066]])
    for (let i = 0; i < (phone ? Math.ceil(count * .55) : count); i++) {
      const n = phone ? Math.ceil(count * .55) : count, q = u * size * (phone ? 1.5 : 1) * (.85 + rnd() * .3);
      const x = W * (i + .25 + rnd() * .5) / n, base = hy + H * row, cy = base - q * 1.25;
      for (let j = 0; j < 14; j++) dab(x + (rnd() - .5) * q * .22, base - rnd() * q * .7, -Math.PI / 2, q * .4, q * .1, C.trunk, 24);
      for (let j = 0; j < 24; j++) { const a = rnd() * TAU, d = rnd() * .6; dab(x + Math.cos(a) * d * q, cy + Math.sin(a) * d * q * .8, a, q * .4, q * .4, C.leaf[0], 14); }
      for (let j = 0; j < 150; j++) {
        const a = rnd() * TAU, d = Math.sqrt(rnd()), ox = Math.cos(a) * d, oy = Math.sin(a) * d;
        dab(x + ox * q, cy + oy * q * .85, a + 1.2, q * .32, q * .15, mix(C.leaf[0], C.leaf[1], .5 - oy * .5 + ox * (x < sx ? .25 : -.25)), 22);
      }
      for (let j = 0; j < 13; j++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * .85; dab(x + Math.cos(a) * d * q, cy + Math.sin(a) * d * q * .85, 0, .5, q * .17, C.fruit, 30); }
    }
  // windfalls
  for (let i = 0; i < (phone ? 4 : 8); i++) {
    const x = W * (i + rnd()) / (phone ? 4 : 8), t = .45 + rnd() * .4, y = hy + (H - hy) * t, q = 9 + t * 15;
    for (let j = 0; j < 40; j++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * q; dab(x + Math.cos(a) * d, y + Math.sin(a) * d, a + 1.57, q * .7, q * .3, mix(C.rind, C.flesh[1], .5 - Math.sin(a) * d / q * .5), 16); }
  }
  // grass that moves
  const n = Math.min(900, W * .62 | 0);
  for (let i = 0; i < n; i++) {
    const t = Math.pow((i + rnd()) / n, .8), c = mix(C.field[0], C.field[1], .25 + t * .7 + (rnd() - .5) * .35);
    blades.push({ x: rnd() * W, y: hy + (H - hy) * (.22 + t * .9), h: 14 + t * 62 * (.6 + rnd() * .6), w: 1.5 + t * 3.5, c: css(c, 26), lean: (rnd() - .5) * .5, p: rnd() * 2,
                  f: rnd() < .09 ? css(C.bloom[rnd() * 3 | 0], 14) : null });
  }
}

function stroke(n) {
  P.lineCap = 'round';
  for (; done < Math.min(n, queue.length); done++) { const [x, y, dx, dy, w, c] = queue[done]; P.strokeStyle = c; P.lineWidth = w; P.beginPath(); P.moveTo(x - dx, y - dy); P.lineTo(x + dx, y + dy); P.stroke(); }
}

function wind(time) {
  G.clearRect(0, 0, W, H); G.lineCap = 'round';
  for (const b of blades) {
    const near = (b.x - pointer) / 130, push = Math.exp(-near * near) * Math.sign(near) * .7;
    const tip = (b.lean + Math.sin(time / 1100 + b.x / 170 + b.p) * .2 + push) * b.h, tx = b.x + tip, ty = b.y - b.h;
    G.strokeStyle = b.c; G.lineWidth = b.w; G.beginPath(); G.moveTo(b.x, b.y); G.quadraticCurveTo(b.x, b.y - b.h * .55, tx, ty); G.stroke();
    if (b.f) { G.strokeStyle = b.f; G.lineWidth = b.w * 1.6; G.beginPath(); G.moveTo(tx, ty); G.lineTo(tx + tip * .1, ty - b.h * .16); G.stroke(); }
  }
}

function tick(time) {
  began ||= time;
  if (done < queue.length) stroke(Math.ceil(queue.length * (time - began) / 1600));
  if (scrollY < H) wind(time);
  frame = requestAnimationFrame(tick);
}

function start(animate) {
  cancelAnimationFrame(frame);
  compose(); done = began = 0;
  if (!animate || still.matches) stroke(queue.length);
  still.matches ? wind(0) : frame = requestAnimationFrame(tick);
}

function size() {
  const box = paint.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.5);
  W = box.width; H = box.height;
  for (const c of [paint, grass]) { c.width = W * dpr; c.height = H * dpr; c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); }
}

function scene() { S = SCENES[root.dataset.scene]; start(true); }

addEventListener('pointermove', e => { pointer = e.clientX; });
document.addEventListener('pointerleave', () => { pointer = -1e4; });
still.addEventListener('change', () => start(false));
let later; addEventListener('resize', () => { clearTimeout(later); later = setTimeout(() => {
  const box = paint.getBoundingClientRect(); if (box.width === W && box.height === H) return;
  size(); start(false); }, 150); });
size();
scene();
addEventListener('scenechange', scene);
