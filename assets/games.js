// Small retro games in the site's own colours. Loaded the first time someone opens the menu.
let K = {};
// game screens keep the bright morning palette in both scenes, so every piece stands out
const colours = () => { const css = getComputedStyle(ui.querySelector('.retro')); for (const n of ['bar', 'pith', 'rind', 'flesh-1', 'flesh-2', 'leaf-2', 'sky-1', 'sky-2', 'sky-4', 'bloom-2', 'bloom-3', 'hill-far']) K[n] = css.getPropertyValue('--' + n).trim(); };
const box = (g, c, x, y, w, h) => { g.fillStyle = K[c]; g.fillRect(Math.round(x), Math.round(y), w, h); };
const art = (g, rows, x, y, map) => rows.forEach((row, j) => [...row].forEach((ch, i) => map[ch] && box(g, map[ch], Math.round(x) + i, Math.round(y) + j, 1, 1)));
const ORANGE = ['...gg...', '..ogoo..', '.oooollo', 'ooooollo', 'oooooooo', 'rooooooo', '.rrooor.', '..rrrr..'];
const BUG = [['.x....x.', '..xxxx..', '.x.xx.x.', 'xxxxxxxx', 'x.xxxx.x', '..x..x..'], ['.x....x.', 'x.xxxx.x', 'xx.xx.xx', '.xxxxxx.', '..xxxx..', '.x....x.']];
const sfx = name => window.sound?.(name);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = a => a[Math.random() * a.length | 0];

// Every game gets { keys, mouse, score(n), lives(n), over(text) } and gives back { update(dt), draw(g), press(key) }.
export const GAMES = {
  snake: { name: 'Snake', how: 'Arrow keys to turn. Eat the oranges, not yourself.', w: 160, h: 160, make(api) {
    let body = [[9, 10], [8, 10], [7, 10]], dir = [1, 0], turns = [], food, wait = 0, points = 0;
    const plant = () => { const free = []; for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) if (!body.some(b => b[0] === x && b[1] === y)) free.push([x, y]); food = pick(free); };
    plant();
    return {
      press(key) {
        const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[key], was = turns.at(-1) || dir;
        if (d && turns.length < 3 && d[0] !== -was[0] && d[1] !== -was[1]) turns.push(d);
      },
      update(dt) {
        wait += dt; if (wait < Math.max(.065, .14 - points * .0025)) return; wait = 0;
        dir = turns.shift() || dir;
        const head = [body[0][0] + dir[0], body[0][1] + dir[1]], eat = food && head[0] === food[0] && head[1] === food[1];
        if (!eat) body.pop();
        if (head[0] < 0 || head[1] < 0 || head[0] > 19 || head[1] > 19 || body.some(b => b[0] === head[0] && b[1] === head[1])) return api.over('Game over');
        body.unshift(head);
        if (eat) { api.score(++points); plant(); if (!food) api.over('You filled the grove!'); }
      },
      draw(g) {
        art(g, ORANGE, food[0] * 8, food[1] * 8, { o: 'flesh-1', l: 'flesh-2', r: 'rind', g: 'leaf-2' });
        body.forEach(([x, y], i) => { box(g, i ? 'leaf-2' : 'hill-far', x * 8, y * 8, 8, 8); if (i % 2) box(g, 'hill-far', x * 8 + 3, y * 8 + 3, 2, 2); });
        const [x, y] = body[0]; box(g, 'bar', x * 8 + 2, y * 8 + 2, 1, 2); box(g, 'bar', x * 8 + 5, y * 8 + 2, 1, 2);
      },
      state: () => ({ body, food, points, dir }),
    };
  } },

  breaker: { name: 'Brick Breaker', how: 'Mouse or arrow keys to move. Space to launch.', w: 160, h: 180, make(api) {
    let x = 80, ball, stuck = true, bricks = [], lives = 3, level = 0, points = 0;
    const ROWS = ['rind', 'flesh-1', 'flesh-2', 'leaf-2', 'sky-1'];
    const build = () => { level++; bricks = ROWS.flatMap((c, j) => Array.from({ length: 10 }, (_, i) => ({ x: i * 16, y: 18 + j * 8, c }))); };
    const serve = () => { stuck = true; ball = { x, y: 163, vx: 0, vy: 0 }; };
    build(); serve(); api.lives(lives);
    return {
      press(key) { if (key === ' ' && stuck) { stuck = false; const s = 95 + level * 12, a = (Math.random() - .5) * .9; ball.vx = Math.sin(a) * s; ball.vy = -Math.cos(a) * s; } },
      update(dt) {
        if (api.mouse.moved) x = api.mouse.x;
        x = clamp(x + ((api.keys.has('ArrowRight') ? 1 : 0) - (api.keys.has('ArrowLeft') ? 1 : 0)) * 170 * dt, 15, 145);
        if (stuck) { ball.x = x; return; }
        for (let n = 0; n < 4; n++) {
          const px = ball.x, py = ball.y; ball.x += ball.vx * dt / 4; ball.y += ball.vy * dt / 4;
          if (ball.x < 2) { ball.x = 2; ball.vx = Math.abs(ball.vx); } if (ball.x > 158) { ball.x = 158; ball.vx = -Math.abs(ball.vx); }
          if (ball.y < 2) { ball.y = 2; ball.vy = Math.abs(ball.vy); }
          if (ball.vy > 0 && ball.y > 164 && py <= 168 && Math.abs(ball.x - x) < 17) {
            const s = Math.min(210, Math.hypot(ball.vx, ball.vy) * 1.02), a = clamp((ball.x - x) / 16, -1, 1) * 1.05;
            sfx('hit'); ball.y = 164; ball.vx = Math.sin(a) * s; ball.vy = -Math.cos(a) * s;
          }
          const hit = bricks.findIndex(b => ball.x > b.x - 1.5 && ball.x < b.x + 17.5 && ball.y > b.y - 1.5 && ball.y < b.y + 9.5);
          if (hit >= 0) {
            const b = bricks[hit], side = px <= b.x - 1.5 || px >= b.x + 17.5;
            if (side) ball.vx *= -1; else ball.vy *= -1;
            ball.x = px; ball.y = py; bricks.splice(hit, 1); api.score(points += 10);
            if (!bricks.length) { build(); serve(); return; }
          }
          if (ball.y > 184) { api.lives(--lives); if (!lives) return api.over('Game over'); serve(); return; }
        }
      },
      draw(g) {
        for (const b of bricks) { box(g, b.c, b.x, b.y, 15, 7); }
        box(g, 'pith', x - 15, 167, 30, 4); box(g, 'flesh-1', x - 11, 167, 22, 4);
        box(g, 'flesh-1', ball.x - 2, ball.y - 1, 4, 2); box(g, 'flesh-2', ball.x - 1, ball.y - 2, 2, 4);
      },
      state: () => ({ x, ball, bricks, lives, level, points, stuck }),
    };
  } },

  blocks: { name: 'Falling Blocks', how: 'Left and right to move, up to turn, down to hurry, Space to drop.', w: 120, h: 160, make(api) {
    const SHAPES = [['....', 'xxxx', '....', '....'], ['xx', 'xx'], ['.x.', 'xxx', '...'], ['.xx', 'xx.', '...'], ['xx.', '.xx', '...'], ['x..', 'xxx', '...'], ['..x', 'xxx', '...']];
    const INKS = ['sky-1', 'flesh-2', 'bloom-3', 'leaf-2', 'rind', 'hill-far', 'flesh-1'];
    const grid = Array.from({ length: 20 }, () => Array(10).fill(null));
    let bag = [], now, next, wait = 0, lines = 0, points = 0, hold = 0;
    const draw1 = () => { if (!bag.length) { bag = [0, 1, 2, 3, 4, 5, 6]; for (let i = 6; i; i--) { const j = Math.random() * (i + 1) | 0; [bag[i], bag[j]] = [bag[j], bag[i]]; } } return bag.pop(); };
    const cells = (p, f) => p.m.forEach((r, j) => [...r].forEach((c, i) => c === 'x' && f(p.x + i, p.y + j)));
    const fits = p => { let ok = true; cells(p, (x, y) => { if (x < 0 || x > 9 || y > 19 || y >= 0 && grid[y][x]) ok = false; }); return ok; };
    const spawn = () => { const k = next ?? draw1(); next = draw1(); now = { k, m: SHAPES[k], x: k === 1 ? 4 : 3, y: k ? 0 : -1 }; if (!fits(now)) api.over('Game over'); };
    const go = (dx, dy) => { const p = { ...now, x: now.x + dx, y: now.y + dy }; if (!fits(p)) return false; now = p; return true; };
    const land = () => {
      cells(now, (x, y) => { if (y >= 0) grid[y][x] = INKS[now.k]; });
      let n = 0; for (let y = 19; y >= 0; y--) if (grid[y].every(Boolean)) { grid.splice(y, 1); grid.unshift(Array(10).fill(null)); n++; y++; }
      if (n) { lines += n; api.score(points += [0, 100, 300, 500, 800][n]); }
      sfx('hit'); wait = 0; spawn();
    };
    spawn();
    return {
      press(key) {
        if (key === 'ArrowLeft') { go(-1, 0); hold = -.18; } if (key === 'ArrowRight') { go(1, 0); hold = -.18; }
        if (key === 'ArrowUp') { const n = now.m.length, m = now.m.map((_, j) => now.m.map((_, i) => now.m[n - 1 - i][j]).join('')); for (const dx of [0, -1, 1, -2, 2]) { const p = { ...now, m, x: now.x + dx }; if (fits(p)) { now = p; break; } } }
        if (key === ' ') { while (go(0, 1)); land(); }
      },
      update(dt) {
        const side = (api.keys.has('ArrowRight') ? 1 : 0) - (api.keys.has('ArrowLeft') ? 1 : 0);
        if (side) { hold += dt; if (hold > .05) { hold = 0; go(side, 0); } }
        wait += dt; if (wait > (api.keys.has('ArrowDown') ? .04 : Math.max(.08, .7 - (lines / 10 | 0) * .07))) { wait = 0; if (!go(0, 1)) land(); }
      },
      draw(g) {
        box(g, 'hill-far', 80, 0, 1, 160);
        const cell = (c, x, y) => { box(g, c, x, y, 8, 8); box(g, 'bar', x + 7, y, 1, 8); box(g, 'bar', x, y + 7, 8, 1); };
        grid.forEach((r, y) => r.forEach((c, x) => c && cell(c, x * 8, y * 8)));
        cells(now, (x, y) => y >= 0 && cell(INKS[now.k], x * 8, y * 8));
        SHAPES[next].forEach((r, j) => [...r].forEach((c, i) => c === 'x' && cell(INKS[next], 85 + i * 8, 10 + j * 8)));
      },
      state: () => ({ grid, now, lines, points }),
    };
  } },

  tennis: { name: 'Table Tennis', how: 'Mouse, or up and down. First to 7 beats the computer.', w: 200, h: 140, make(api) {
    let me = 70, it = 70, mine = 0, theirs = 0, ball, pause;
    const serve = way => { const a = (Math.random() - .5) * .8; ball = { x: 100, y: 70, vx: Math.cos(a) * 105 * way, vy: Math.sin(a) * 105 }; pause = .8; };
    serve(1); api.text('0 : 0');
    const point = () => { api.text(`${mine} : ${theirs}`); if (mine === 7) api.over('You win!'); else if (theirs === 7) api.over('The computer wins'); };
    return {
      press() {},
      update(dt) {
        if (api.mouse.moved) me = api.mouse.y;
        me = clamp(me + ((api.keys.has('ArrowDown') ? 1 : 0) - (api.keys.has('ArrowUp') ? 1 : 0)) * 150 * dt, 13, 127);
        const aim = ball.vx > 0 ? ball.y : 70; it = clamp(it + clamp(aim - it, -88 * dt, 88 * dt), 13, 127);
        if ((pause -= dt) > 0) return;
        ball.x += ball.vx * dt; ball.y += ball.vy * dt;
        if (ball.y < 2) { ball.y = 2; ball.vy = Math.abs(ball.vy); } if (ball.y > 138) { ball.y = 138; ball.vy = -Math.abs(ball.vy); }
        const back = (edge, pad, way) => { sfx('hit'); const s = Math.min(260, Math.hypot(ball.vx, ball.vy) * 1.06), a = clamp((ball.y - pad) / 14, -1, 1) * .95; ball.x = edge; ball.vx = Math.cos(a) * s * way; ball.vy = Math.sin(a) * s; };
        if (ball.vx < 0 && ball.x < 13 && ball.x > 4 && Math.abs(ball.y - me) < 15) back(13, me, 1);
        if (ball.vx > 0 && ball.x > 187 && ball.x < 196 && Math.abs(ball.y - it) < 15) back(187, it, -1);
        if (ball.x < -4) { theirs++; serve(1); point(); } else if (ball.x > 204) { mine++; serve(-1); point(); }
      },
      draw(g) {
        for (let y = 2; y < 140; y += 8) box(g, 'hill-far', 99, y, 2, 4);
        box(g, 'flesh-1', 7, me - 13, 4, 26); box(g, 'leaf-2', 189, it - 13, 4, 26);
        box(g, 'flesh-2', ball.x - 2, ball.y - 1, 4, 2); box(g, 'flesh-2', ball.x - 1, ball.y - 2, 2, 4);
      },
      state: () => ({ me, it, mine, theirs, ball }),
    };
  } },

  invaders: { name: 'Orchard Invaders', how: 'Left and right to move, Space to throw oranges at the bugs.', w: 160, h: 170, make(api) {
    let x = 80, shots = [], bites = [], bugs, way, wait, flip = 0, lives = 3, wave = 0, points = 0, cool = 0, safe = 0;
    const swarm = () => { wave++; way = 1; wait = 0; bugs = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) bugs.push({ x: 12 + i * 14, y: 14 + j * 12 + Math.min(wave - 1, 4) * 6, j }); };
    swarm(); api.lives(lives);
    return {
      press() {},
      update(dt) {
        if (api.mouse.moved) x = api.mouse.x;
        x = clamp(x + ((api.keys.has('ArrowRight') ? 1 : 0) - (api.keys.has('ArrowLeft') ? 1 : 0)) * 110 * dt, 6, 154);
        cool -= dt; safe -= dt; if (api.keys.has(' ') && cool <= 0) { cool = .32; sfx('tick'); shots.push({ x, y: 152 }); }
        for (const s of shots) s.y -= 150 * dt; for (const b of bites) b.y += (55 + wave * 6) * dt;
        wait += dt;
        if (wait > Math.max(.06, .62 * bugs.length / 32)) {
          wait = 0; flip ^= 1;
          if (bugs.some(b => way > 0 ? b.x + 8 >= 156 : b.x <= 4)) { way *= -1; bugs.forEach(b => { b.y += 6; }); } else bugs.forEach(b => { b.x += 4 * way; });
          if (bugs.some(b => b.y > 142)) return api.over('The bugs got the grove');
          if (Math.random() < .3 + wave * .05) { const b = pick(bugs); bites.push({ x: b.x + 4, y: b.y + 7 }); }
        }
        shots = shots.filter(s => { const i = bugs.findIndex(b => s.x > b.x - 2 && s.x < b.x + 10 && s.y > b.y - 1 && s.y < b.y + 7); if (i >= 0) { api.score(points += (4 - bugs[i].j) * 10); bugs.splice(i, 1); } return i < 0 && s.y > -4; });
        if (!bugs.length) { shots = []; bites = []; swarm(); return; }
        let hurt = false; bites = bites.filter(b => { const h = safe <= 0 && Math.abs(b.x - x) < 7 && b.y > 152 && b.y < 164; hurt ||= h; return !h && b.y < 172; });
        if (hurt) { safe = 1.5; bites = []; api.lives(--lives); if (!lives) api.over('Game over'); }
      },
      draw(g) {
        for (const b of bugs) art(g, BUG[flip], b.x, b.y, { x: ['bloom-3', 'sky-4', 'bloom-2', 'hill-far'][b.j] });
        for (const s of shots) { box(g, 'flesh-1', s.x - 2, s.y - 1, 4, 2); box(g, 'flesh-2', s.x - 1, s.y - 2, 2, 4); }
        for (const b of bites) box(g, 'bloom-2', b.x, b.y, 1, 4);
        box(g, 'leaf-2', 0, 166, 160, 4);
        if (safe <= 0 || flip) { box(g, 'rind', x - 6, 160, 12, 5); box(g, 'flesh-1', x - 4, 157, 8, 3); box(g, 'pith', x - 1, 154, 2, 3); }
      },
      state: () => ({ x, bugs, bites, lives, wave, points }),
    };
  } },
};

const best = (id, n) => { try { if (n > (+localStorage['best-' + id] || 0)) localStorage['best-' + id] = n; return +localStorage['best-' + id] || 0; } catch { return 0; } };

const ui = document.createElement('dialog');
ui.className = 'games'; ui.setAttribute('aria-labelledby', 'games-title');
ui.innerHTML = `
  <i class="retro" hidden></i>
  <div class="games-head"><h2 id="games-title">Games</h2><button type="button" data-do="back" hidden>All games</button><button type="button" data-do="close">Close</button></div>
  <ul class="games-list">${Object.entries(GAMES).map(([id, g]) => `<li><button type="button" data-game="${id}"><canvas width="${g.w}" height="${g.h}" aria-hidden="true"></canvas><span>${g.name}</span><small></small></button></li>`).join('')}</ul>
  <div class="games-play" hidden>
    <p class="games-info"><span data-s="score"></span><span data-s="lives"></span><span data-s="best"></span></p>
    <div class="games-screen"><canvas tabindex="0"></canvas><div class="games-note" role="status" hidden><strong></strong><button type="button" data-do="again">Play again</button></div></div>
    <p class="games-how"></p>
    <div class="games-pad">${[['ArrowLeft', '◀', 'Left'], ['ArrowUp', '▲', 'Up'], ['ArrowDown', '▼', 'Down'], ['ArrowRight', '▶', 'Right'], [' ', '●', 'Action']].map(([k, s, n]) => `<button type="button" data-key="${k}" aria-label="${n}">${s}</button>`).join('')}</div>
  </div>`;
document.body.append(ui);
const $ = s => ui.querySelector(s), view = $('.games-screen canvas'), note = $('.games-note'), show = (k, t) => { $(`[data-s=${k}]`).textContent = t; };
let id = null, game = null, api = null, state = 'menu', last = 0, loop = 0;

function paintScreen(canvas, g) { const c = canvas.getContext('2d'); box(c, 'bar', 0, 0, canvas.width, canvas.height); g.draw(c); }
const quiet = { keys: new Set(), mouse: {}, score() {}, lives() {}, text() {}, over() {} };

function menu() {
  cancelAnimationFrame(loop); state = 'menu'; game = null; colours();
  $('.games-list').hidden = false; $('.games-play').hidden = true; $('[data-do=back]').hidden = true; $('#games-title').textContent = 'Games';
  ui.querySelectorAll('[data-game]').forEach(b => { const n = best(b.dataset.game, 0); b.querySelector('small').textContent = n ? `Best ${n}` : 'Not played yet'; paintScreen(b.querySelector('canvas'), GAMES[b.dataset.game].make(quiet)); });
}

function play(which) {
  cancelAnimationFrame(loop); id = which; const G = GAMES[id]; colours();
  let points = 0, left = 0;
  api = { keys: new Set(), mouse: { x: 0, y: 0, moved: false },
    score(n) { points = n; sfx('score'); show('score', `Score ${n}`); }, lives(n) { if (n < left) sfx('lose'); left = n; show('lives', `Lives ${n}`); }, text(t) { if (state === 'playing') sfx('score'); show('score', t); },
    over(text) { state = 'over'; sfx(text.startsWith('You') ? 'win' : 'over'); show('best', best(id, points) ? `Best ${best(id, points)}` : ''); say(text, 'Play again'); } };
  $('.games-list').hidden = true; $('.games-play').hidden = false; $('[data-do=back]').hidden = false; $('#games-title').textContent = G.name; $('.games-how').textContent = G.how + ' P to pause.';
  view.width = G.w; view.height = G.h; view.style.aspectRatio = `${G.w} / ${G.h}`; view.style.setProperty('--ratio', G.w / G.h);
  show('score', 'Score 0'); show('lives', ''); show('best', best(id, 0) ? `Best ${best(id, 0)}` : '');
  note.hidden = true; state = 'ready'; game = G.make(api); state = 'playing'; view.focus(); last = performance.now(); loop = requestAnimationFrame(frame);
}

function say(text, button) { note.querySelector('strong').textContent = text; note.querySelector('button').textContent = button; note.hidden = false; }
function pause(on) { if (on && state === 'playing') { state = 'paused'; api.keys.clear(); say('Paused', 'Carry on'); } else if (!on && state === 'paused') { state = 'playing'; note.hidden = true; last = performance.now(); view.focus(); } }

function frame(time) {
  const dt = Math.min(.05, Math.max(0, time - last) / 1000); last = time;
  if (state === 'playing') { game.update(dt); api.mouse.moved = false; }
  paintScreen(view, game);
  loop = requestAnimationFrame(frame);
}

const again = () => state === 'paused' ? pause(false) : play(id);
export function toggle() { if (ui.open) ui.close(); else { sfx('open'); ui.showModal(); menu(); $('[data-game]').focus(); } }

ui.addEventListener('close', () => { cancelAnimationFrame(loop); state = 'menu'; game = null; });
ui.addEventListener('cancel', e => { if (state !== 'menu') { e.preventDefault(); menu(); } });
ui.addEventListener('click', e => {
  const b = e.target.closest('button'); if (e.target === ui) return ui.close(); if (!b) return;
  if (b.dataset.game) play(b.dataset.game);
  else if (b.dataset.do === 'close') ui.close(); else if (b.dataset.do === 'back') menu(); else if (b.dataset.do === 'again') again();
});
ui.addEventListener('keydown', e => {
  if (state === 'menu' || e.metaKey || e.ctrlKey || e.altKey) return;
  const onButton = e.target.closest('button') && !e.target.closest('.games-pad');
  if (e.key.toLowerCase() === 'p' && !e.repeat) return pause(state === 'playing');
  if (![' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) || onButton && e.key === ' ') return;
  e.preventDefault(); if (e.repeat) return;
  if (state === 'playing') { api.keys.add(e.key); game.press(e.key); } else if (e.key === ' ') again();
});
ui.addEventListener('keyup', e => api?.keys.delete(e.key));
view.addEventListener('pointermove', e => { const r = view.getBoundingClientRect(); if (api) Object.assign(api.mouse, { x: (e.clientX - r.left) / r.width * view.width, y: (e.clientY - r.top) / r.height * view.height, moved: true }); });
view.addEventListener('pointerdown', () => { if (state === 'playing') game.press(' '.repeat(id === 'breaker' ? 1 : 0)); });
ui.querySelectorAll('[data-key]').forEach(b => {
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); if (state === 'playing') { api.keys.add(b.dataset.key); game.press(b.dataset.key); } });
  for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, () => api?.keys.delete(b.dataset.key));
});
addEventListener('blur', () => pause(true));
