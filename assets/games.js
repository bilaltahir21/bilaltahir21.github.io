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

// Every game gets { keys, mouse, score(n, soft), lives(n), text(t), over(text) } and gives back { update(dt), draw(g), press(key) }, plus tap(x, y, second) if it is played by clicking.
export const GAMES = {
  snake: { name: 'Snake', swipe: true, pad: ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'], touch: 'Swipe or use the arrows. Eat the oranges, not yourself.', how: 'Arrow keys to turn. Eat the oranges, not yourself.', w: 160, h: 160, make(api) {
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

  breaker: { name: 'Brick Breaker', drag: true, touch: 'Slide your finger to move. Touch to launch.', tap: ' ', how: 'Mouse or arrow keys to move. Space to launch.', w: 160, h: 180, make(api) {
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

  blocks: { name: 'Falling Blocks', swipe: 'blocks', pad: ['ArrowLeft', 'ArrowUp', 'ArrowRight', ' '], touch: 'Slide to move, tap to turn, flick down to drop.', how: 'Left and right to move, up to turn, down to hurry, Space to drop.', w: 120, h: 160, make(api) {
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

  tennis: { name: 'Table Tennis', drag: true, touch: 'Slide your finger up and down. First to 7 beats the computer.', how: 'Mouse, or up and down. First to 7 beats the computer.', w: 200, h: 140, make(api) {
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

  invaders: { name: 'Orchard Invaders', drag: true, fire: true, touch: 'Slide to move. Oranges fly while you touch.', how: 'Left and right to move, Space to throw oranges at the bugs.', w: 160, h: 170, make(api) {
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

  maze: { name: 'Maze Muncher', swipe: true, pad: ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'], touch: 'Swipe or use the arrows. Big seeds let you eat the bugs.', how: 'Arrow keys to steer. Eat every seed. Big ones let you eat the bugs.', w: 152, h: 176, make(api) {
    const HALF = ['##########', '#........#', '#.##.###.#', '#o##.###.#', '#.........', '#.##.#.###', '#....#...#', '####.###.#', '####.#....', '####.#.##-', '.......#  ', '####.#.###', '####.#....', '####.#.###', '#........#', '#.##.###.#', '#o.#......', '##.#.#.###', '#....#...#', '#.######.#', '#.........', '##########'];
    const MAP = HALF.map(r => r + [...r.slice(0, 9)].reverse().join('')), DIRS = [[0, -1], [-1, 0], [0, 1], [1, 0]], CORNERS = [[17, 1], [1, 1], [17, 20], [1, 20]];
    const at = (x, y) => MAP[y]?.[(x + 19) % 19] ?? '#', open = (x, y, home) => { const c = at(x, y); return c !== '#' && (home || c !== '-'); };
    const inside = b => b.y > 8 && b.y < 11 && b.x > 7 && b.x < 11;
    let food, me, bugs, want, lives = 3, points = 0, level = 1, fear = 0, clock, chain = 0, ready;
    const fill = () => { food = new Map(); MAP.forEach((r, y) => [...r].forEach((c, x) => { if (c === '.' || c === 'o') food.set(y * 19 + x, c); })); food.delete(16 * 19 + 9); };
    const place = () => { me = { x: 9, y: 16, d: [0, 0], p: 0, face: [1, 0] }; want = null; fear = 0; clock = 0; ready = 1.2; bugs = [[9, 8], [9, 10], [8, 10], [10, 10]].map(([x, y], i) => ({ x, y, i, d: [0, 0], p: 0, wait: i * 2.5, scared: false })); };
    const where = e => [e.x + e.d[0] * e.p, e.y + e.d[1] * e.p];
    fill(); place(); api.lives(lives);
    const steer = b => {
      const home = inside(b), ways = DIRS.filter(d => open(b.x + d[0], b.y + d[1], home) && (home || !(b.d[0] === -d[0] && b.d[1] === -d[1] && (d[0] || d[1]))));
      const list = ways.length ? ways : DIRS.filter(d => open(b.x + d[0], b.y + d[1], home));
      let goal = [me.x, me.y];
      if (home) goal = [9, 8]; else if (b.scared) return pick(list); else if (clock % 27 < 6) goal = CORNERS[b.i];
      else if (b.i === 1) goal = [me.x + me.face[0] * 4, me.y + me.face[1] * 4]; else if (b.i === 2 && Math.random() < .3) return pick(list); else if (b.i === 3 && Math.hypot(b.x - me.x, b.y - me.y) < 6) goal = CORNERS[3];
      return list.reduce((a, d) => Math.hypot(b.x + d[0] - goal[0], b.y + d[1] - goal[1]) < Math.hypot(b.x + a[0] - goal[0], b.y + a[1] - goal[1]) ? d : a);
    };
    const move = (e, speed, next) => { if (e.d[0] || e.d[1]) { e.p += speed; if (e.p < 1) return; e.x = (e.x + e.d[0] + 19) % 19; e.y += e.d[1]; e.p -= 1; } else e.p = 0; next(e); if (!e.d[0] && !e.d[1]) e.p = 0; };
    return {
      press(key) {
        want = { ArrowUp: DIRS[0], ArrowLeft: DIRS[1], ArrowDown: DIRS[2], ArrowRight: DIRS[3] }[key] || want;
        if (want && (me.d[0] || me.d[1]) && want[0] === -me.d[0] && want[1] === -me.d[1]) { me.x = (me.x + me.d[0] + 19) % 19; me.y += me.d[1]; me.d = me.face = want; me.p = 1 - me.p; }
      },
      update(dt) {
        if ((ready -= dt) > 0) return;
        clock += dt; if (fear > 0 && (fear -= dt) <= 0) bugs.forEach(b => { b.scared = false; });
        move(me, dt * 7.5, () => {
          if (want && open(me.x + want[0], me.y + want[1])) me.d = me.face = want; else if (!open(me.x + me.d[0], me.y + me.d[1])) me.d = [0, 0];
          const k = me.y * 19 + me.x, got = food.get(k); if (!got) return;
          food.delete(k); api.score(points += got === 'o' ? 50 : 10, got !== 'o');
          if (got === 'o') { fear = Math.max(3, 7 - level * .6); chain = 0; bugs.forEach(b => { b.scared = true; }); }
        });
        if (!food.size) { level++; fill(); place(); return; }
        const [mx, my] = where(me);
        for (const b of bugs) {
          if ((b.wait -= dt) > 0) continue;
          move(b, dt * (b.scared ? 4 : Math.min(7.2, 5.4 + level * .4)), () => { b.d = steer(b); });
          const [x, y] = where(b); if (Math.hypot(x - mx, y - my) > .75) continue;
          if (b.scared) { api.score(points += 200 * 2 ** chain++); Object.assign(b, { x: 9, y: 10, d: [0, 0], p: 0, wait: 2, scared: false }); }
          else { api.lives(--lives); if (!lives) return api.over('Game over'); place(); return; }
        }
      },
      draw(g) {
        MAP.forEach((r, y) => [...r].forEach((c, x) => {
          if (c === '-') box(g, 'sky-4', x * 8, y * 8 + 3, 8, 2);
          if (c !== '#') return;
          box(g, 'leaf-2', x * 8, y * 8, 8, 8); const l = at(x - 1, y) === '#' && x, t = at(x, y - 1) === '#', rr = at(x + 1, y) === '#' && x < 18, d = at(x, y + 1) === '#' && y < 21;
          box(g, 'bar', x * 8 + (l ? 0 : 1), y * 8 + (t ? 0 : 1), 8 - (l ? 0 : 1) - (rr ? 0 : 1), 8 - (t ? 0 : 1) - (d ? 0 : 1));
        }));
        food.forEach((c, k) => { const x = k % 19 * 8, y = (k / 19 | 0) * 8; c === 'o' ? box(g, 'flesh-2', x + 2, y + 2, 4, 4) : box(g, 'pith', x + 3, y + 3, 2, 2); });
        const [x, y] = where(me), mouth = ready <= 0 && (clock * 8 | 0) % 2;
        for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const a = i - 3.5, b = j - 3.5, f = a * me.face[0] + b * me.face[1], s = Math.abs(a * me.face[1] + b * me.face[0]); if (Math.hypot(a, b) < 4.1 && !(mouth && f > 0 && s < f)) box(g, 'flesh-1', Math.round(x * 8) + i, Math.round(y * 8) + j, 1, 1); }
        for (const b of bugs) { const [bx, by] = where(b); art(g, BUG[(clock * 6 | 0) % 2], bx * 8, by * 8 + 1, { x: b.scared ? (fear < 1.5 && (clock * 8 | 0) % 2 ? 'pith' : 'sky-1') : ['rind', 'bloom-2', 'sky-2', 'bloom-3'][b.i] }); }
      },
      state: () => ({ MAP, food, me, bugs, lives, points, level, fear, ready, open }),
    };
  } },

  rocks: { name: 'Space Rocks', pad: ['ArrowLeft', 'ArrowRight', 'ArrowUp', ' '], touch: 'Turn with the arrows, fly with up, shoot with the dot.', how: 'Left and right to turn, up to fly, Space to shoot.', w: 200, h: 160, make(api) {
    let ship, rocks = [], shots = [], lives = 3, points = 0, wave = 0, cool = 0, safe = 0;
    const wrap = o => { o.x = (o.x + 200) % 200; o.y = (o.y + 160) % 160; }, rock = (x, y, r) => { const a = Math.random() * 6.3, s = (8 + Math.random() * 14) * (18 / r) ** .5; return { x, y, r, vx: Math.cos(a) * s, vy: Math.sin(a) * s, a: 0, w: Math.random() * 2 - 1, edge: Array.from({ length: 9 }, () => .75 + Math.random() * .3) }; };
    const reset = () => { ship = { x: 100, y: 80, vx: 0, vy: 0, a: -Math.PI / 2 }; safe = 2; };
    const next = () => { wave++; for (let i = 0; i < Math.min(8, 2 + wave); i++) { const a = Math.random() * 6.3; rocks.push(rock(100 + Math.cos(a) * 85, 80 + Math.sin(a) * 70, 16)); } };
    reset(); next(); api.lives(lives);
    return {
      press() {},
      update(dt) {
        const k = api.keys; ship.a += ((k.has('ArrowRight') ? 1 : 0) - (k.has('ArrowLeft') ? 1 : 0)) * 4.2 * dt; ship.on = k.has('ArrowUp');
        if (ship.on) { ship.vx += Math.cos(ship.a) * 110 * dt; ship.vy += Math.sin(ship.a) * 110 * dt; }
        const drag = Math.exp(-.5 * dt); ship.vx *= drag; ship.vy *= drag; ship.x += ship.vx * dt; ship.y += ship.vy * dt; wrap(ship);
        cool -= dt; safe -= dt;
        if (k.has(' ') && cool <= 0) { cool = .22; sfx('tick'); shots.push({ x: ship.x + Math.cos(ship.a) * 6, y: ship.y + Math.sin(ship.a) * 6, vx: Math.cos(ship.a) * 170 + ship.vx, vy: Math.sin(ship.a) * 170 + ship.vy, t: .8 }); }
        for (const s of shots) { s.x += s.vx * dt; s.y += s.vy * dt; s.t -= dt; wrap(s); } for (const r of rocks) { r.x += r.vx * dt; r.y += r.vy * dt; r.a += r.w * dt; wrap(r); }
        for (const s of shots) { const i = rocks.findIndex(r => Math.hypot(r.x - s.x, r.y - s.y) < r.r); if (i < 0 || s.t <= 0) continue; const [r] = rocks.splice(i, 1); s.t = 0; api.score(points += r.r > 12 ? 20 : r.r > 6 ? 50 : 100); if (r.r > 6) rocks.push(rock(r.x, r.y, r.r / 2 + .5), rock(r.x, r.y, r.r / 2 + .5)); }
        shots = shots.filter(s => s.t > 0);
        if (safe <= 0 && rocks.some(r => Math.hypot(r.x - ship.x, r.y - ship.y) < r.r + 3)) { api.lives(--lives); if (!lives) return api.over('Game over'); reset(); }
        if (!rocks.length) { next(); safe = 1.5; }
      },
      draw(g) {
        const poly = (c, pts) => { g.strokeStyle = K[c]; g.lineWidth = 1; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.stroke(); };
        for (let i = 0; i < 24; i++) box(g, 'leaf-2', i * 83 % 200, i * 47 % 160, 1, 1);
        for (const r of rocks) poly('flesh-1', r.edge.map((e, i) => [r.x + Math.cos(r.a + i * .698) * r.r * e, r.y + Math.sin(r.a + i * .698) * r.r * e]));
        for (const s of shots) box(g, 'bloom-2', s.x - 1, s.y - 1, 2, 2);
        if (safe > 0 && (safe * 8 | 0) % 2) return;
        const p = (a, d) => [ship.x + Math.cos(ship.a + a) * d, ship.y + Math.sin(ship.a + a) * d]; poly('pith', [p(0, 6), p(2.5, 5), p(3.14, 2), p(-2.5, 5)]); if (ship.on) poly('rind', [p(2.8, 4), p(3.14, 8), p(-2.8, 4)]);
      },
      state: () => ({ ship, rocks, shots, lives, points, wave, safe }),
    };
  } },

  hopper: { name: 'Road Hopper', swipe: 'once', pad: ['ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight'], touch: 'Tap to hop forward, swipe to go another way.', how: 'Arrow keys to hop. Dodge the carts, ride the logs, reach the hedge.', w: 156, h: 156, make(api) {
    const LANES = [[1, 'log', 16, 36, 78], [2, 'log', -22, 28, 52], [3, 'log', 28, 44, 78], [4, 'log', -15, 30, 52], [5, 'log', 20, 38, 78], [7, 'cart', -34, 20, 78], [8, 'cart', 44, 12, 52], [9, 'cart', -26, 12, 39], [10, 'cart', 30, 20, 78], [11, 'cart', -20, 12, 52]].map(([row, kind, speed, len, gap]) => ({ row, kind, speed, len, gap }));
    let x, row, high, t = 0, lives = 3, points = 0, home = 0, pace = 1;
    const reset = () => { x = 72; row = 12; high = 12; };
    const things = l => { const n = 156 / l.gap + 1, span = n * l.gap; return Array.from({ length: n }, (_, i) => ((i * l.gap + t * l.speed) % span + span) % span - l.len); };
    const on = l => things(l).some(a => l.kind === 'log' ? x + 6 > a && x + 6 < a + l.len : x + 10 > a + 1 && x + 2 < a + l.len - 1);
    const hurt = () => { api.lives(--lives); if (!lives) api.over('Game over'); else reset(); };
    reset(); api.lives(lives);
    return {
      press(key) {
        if (key === 'ArrowLeft') x = Math.max(0, x - 12); if (key === 'ArrowRight') x = Math.min(144, x + 12); if (key === 'ArrowDown') row = Math.min(12, row + 1);
        if (key === 'ArrowUp') { row--; if (row < high) { high = row; api.score(points += 10, true); } }
        if (row === 0) { home++; if (home % 4 === 0) pace += .2; api.score(points += 50); reset(); }
      },
      update(dt) {
        t += dt * pace; const l = LANES.find(l => l.row === row); if (!l) return;
        if (l.kind === 'log') { x += l.speed * pace * dt; if (!on(l) || x < -6 || x > 150) hurt(); } else if (on(l)) hurt();
      },
      draw(g) {
        box(g, 'leaf-2', 0, 0, 156, 12); for (let i = 0; i < 13; i++) box(g, 'flesh-1', i * 12 + 4, 4, 3, 3);
        box(g, 'sky-1', 0, 12, 156, 60); box(g, 'hill-far', 0, 72, 156, 12); box(g, 'hill-far', 0, 144, 156, 12); for (let i = 0; i < 4; i++) for (let j = 0; j < 13; j++) box(g, 'leaf-2', j * 12 + 3, 95 + i * 12, 5, 1);
        for (const l of LANES) for (const a of things(l)) { const y = l.row * 12; if (l.kind === 'log') { box(g, 'rind', a, y + 2, l.len, 8); box(g, 'bar', a + 3, y + 5, l.len - 8, 1); } else { box(g, l.len > 12 ? 'bloom-2' : 'bloom-3', a, y + 2, l.len, 7); box(g, 'pith', l.speed > 0 ? a + l.len - 4 : a + 1, y + 3, 3, 4); box(g, 'sky-2', a + 2, y + 9, 2, 1); box(g, 'sky-2', a + l.len - 4, y + 9, 2, 1); } }
        box(g, 'bar', x + 1, row * 12 + 1, 10, 10); art(g, ORANGE, x + 2, row * 12 + 2, { o: 'flesh-1', l: 'flesh-2', r: 'rind', g: 'leaf-2' });
      },
      state: () => ({ x, row, lives, points, home, LANES, things, get t() { return t; } }),
    };
  } },

  worms: { name: 'Worm Field', touch: 'Tap to dig. Hold to plant a flag.', how: 'Click to dig, right-click or hold to flag. Or arrows, Space to dig and F to flag.', w: 160, h: 160, make(api) {
    const N = 10, WORMS = 14, DIGITS = ['', '.x.xx..x..x.xxx', 'xx...x.x.x..xxx', 'xx...x.x...xxx.', 'x.xx.xxxx..x..x', 'xxxx..xx...xxx.', '.xxx..xxxx.xxxx', 'xxx..x.x..x..x.', 'xxxx.xxxxx.xxxx'];
    const cells = Array.from({ length: N * N }, () => ({ worm: false, n: 0, open: false, flag: false })); let laid = false, cx = 5, cy = 5, keyed = false, lost = false, count = 0;
    const near = i => { const x = i % N, y = i / N | 0, a = []; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) if ((u || v) && x + u >= 0 && x + u < N && y + v >= 0 && y + v < N) a.push((y + v) * N + x + u); return a; };
    const lay = first => { laid = true; const ok = cells.map((_, i) => i).filter(i => i !== first && !near(first).includes(i)); for (let k = 0; k < WORMS; k++) cells[ok.splice(Math.random() * ok.length | 0, 1)[0]].worm = true; cells.forEach((c, i) => { c.n = near(i).filter(j => cells[j].worm).length; }); };
    const dig = i => {
      if (!laid) lay(i); const c = cells[i]; if (c.open || c.flag) return;
      if (c.worm) { lost = true; c.open = true; return api.over('You found a worm'); }
      const todo = [i]; while (todo.length) { const j = todo.pop(), d = cells[j]; if (d.open || d.flag) continue; d.open = true; count++; if (!d.n) todo.push(...near(j)); }
      api.score(count); if (count === N * N - WORMS) api.over('You cleared the field!');
    };
    const flag = i => { if (!cells[i].open) { cells[i].flag = !cells[i].flag; sfx('tick'); } };
    return {
      extra: ['f'],
      press(key) { const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[key]; keyed = true; if (d) { cx = clamp(cx + d[0], 0, 9); cy = clamp(cy + d[1], 0, 9); } else if (key === ' ') dig(cy * N + cx); else if (key === 'f') flag(cy * N + cx); },
      tap(x, y, second) { keyed = false; const i = clamp(y / 16 | 0, 0, 9) * N + clamp(x / 16 | 0, 0, 9); second ? flag(i) : dig(i); },
      update() {},
      draw(g) {
        cells.forEach((c, i) => {
          const x = i % N * 16, y = (i / N | 0) * 16;
          if (c.open && !c.worm) { box(g, 'sky-2', x, y, 15, 15); if (c.n) art(g, DIGITS[c.n].match(/.../g).flatMap(r => { const w = [...r].map(q => q + q).join(''); return [w, w]; }), x + 5, y + 3, { x: 'bar' }); }
          else { box(g, c.open ? 'rind' : 'leaf-2', x, y, 15, 15); if (!c.open) box(g, 'hill-far', x, y, 15, 2); if (c.flag) { box(g, 'pith', x + 6, y + 4, 1, 9); box(g, 'flesh-1', x + 7, y + 4, 5, 4); } else if (c.worm && lost) art(g, ['.xx.....', 'x..x..xx', 'x...xx..'], x + 4, y + 6, { x: 'pith' }); }
        });
        if (keyed) { g.strokeStyle = K['flesh-2']; g.lineWidth = 2; g.strokeRect(cx * 16 + 1, cy * 16 + 1, 13, 13); }
      },
      state: () => ({ cells, count, near, WORMS, dig, flag }),
    };
  } },

  flyer: { name: 'Flying Orange', touch: 'Tap to flap. Fly between the trunks.', how: 'Space, up or click to flap. Fly between the trunks.', tap: ' ', w: 160, h: 180, make(api) {
    let y = 80, v = 0, gone = false, trunks = [], dist = 0, points = 0, flap = 0;
    return {
      press(key) { if (key === ' ' || key === 'ArrowUp') { gone = true; v = -118; flap = .15; sfx('tick'); } },
      update(dt) {
        flap -= dt; if (!gone) { dist += 40 * dt; y = 80 + Math.sin(dist / 12) * 3; return; }
        const speed = Math.min(95, 58 + points * 1.2); v += 360 * dt; y += v * dt; dist += speed * dt;
        if (!trunks.length || trunks.at(-1).x < 92) trunks.push({ x: 164, top: 24 + Math.random() * 74, gap: Math.max(44, 58 - points * .5), done: false });
        for (const t of trunks) { t.x -= speed * dt; if (!t.done && t.x + 16 < 40) { t.done = true; api.score(++points); } }
        trunks = trunks.filter(t => t.x > -20); if (y < 4) { y = 4; v = 0; }
        if (y > 166 || trunks.some(t => t.x < 46 && t.x + 16 > 36 && (y - 3 < t.top || y + 3 > t.top + t.gap))) api.over('Game over');
      },
      draw(g) {
        for (let i = 0; i < 5; i++) { const x = ((i * 45 - dist * .3) % 220 + 220) % 220 - 30; box(g, 'hill-far', x, 158, 26, 12); box(g, 'hill-far', x + 6, 152, 14, 6); }
        for (const t of trunks) { box(g, 'rind', t.x + 2, 0, 12, t.top); box(g, 'leaf-2', t.x - 2, t.top - 8, 20, 8); box(g, 'rind', t.x + 2, t.top + t.gap, 12, 170 - t.top - t.gap); box(g, 'leaf-2', t.x - 2, t.top + t.gap, 20, 8); }
        box(g, 'leaf-2', 0, 170, 160, 10); for (let i = 0; i < 21; i++) box(g, 'hill-far', ((i * 8 - dist) % 168 + 168) % 168 - 8, 170, 4, 2);
        art(g, ORANGE, 37, y - 4, { o: 'flesh-1', l: 'flesh-2', r: 'rind', g: 'leaf-2' }); box(g, 'pith', 33, flap > 0 ? y + 1 : y - 3, 5, 3);
      },
      state: () => ({ y, v, trunks, points, gone }),
    };
  } },
};

const best = (id, n) => { try { if (n > (+localStorage['best-' + id] || 0)) localStorage['best-' + id] = n; return +localStorage['best-' + id] || 0; } catch { return 0; } };

const ui = document.createElement('dialog');
ui.className = 'games'; ui.setAttribute('aria-labelledby', 'games-title');
ui.innerHTML = `
  <i class="retro" hidden></i>
  <div class="games-head"><h2 id="games-title">Games</h2><button type="button" data-do="pause" hidden>Pause</button><button type="button" data-do="back" hidden>Menu</button><button type="button" data-do="close">Close</button></div>
  <ul class="games-list">${Object.entries(GAMES).map(([id, g]) => `<li><button type="button" data-game="${id}"><canvas width="${g.w}" height="${g.h}" aria-hidden="true"></canvas><span>${g.name}</span><small></small></button></li>`).join('')}</ul>
  <div class="games-play" hidden>
    <p class="games-info"><span data-s="score"></span><span data-s="lives"></span><span data-s="best"></span></p>
    <div class="games-screen"><canvas tabindex="0"></canvas><div class="games-note" role="status" hidden><strong></strong><button type="button" data-do="again">Play again</button></div></div>
    <p class="games-how"></p>
    <div class="games-pad" hidden></div>
  </div>`;
document.body.append(ui);
const byTouch = matchMedia('(pointer: coarse)');
const $ = s => ui.querySelector(s), stage = ui.querySelector('.games-play'), view = $('.games-screen canvas'), note = $('.games-note'), show = (k, t) => { $(`[data-s=${k}]`).textContent = t; };
let id = null, game = null, api = null, state = 'menu', last = 0, loop = 0;

function paintScreen(canvas, g) { const c = canvas.getContext('2d'); box(c, 'bar', 0, 0, canvas.width, canvas.height); g.draw(c); }
const quiet = { keys: new Set(), mouse: {}, score() {}, lives() {}, text() {}, over() {} };

function menu() {
  cancelAnimationFrame(loop); state = 'menu'; game = null; colours();
  $('.games-list').hidden = false; $('.games-play').hidden = true; $('[data-do=back]').hidden = $('[data-do=pause]').hidden = true; $('#games-title').textContent = 'Games';
  ui.querySelectorAll('[data-game]').forEach(b => { const n = best(b.dataset.game, 0); b.querySelector('small').textContent = n ? `Best ${n}` : 'Not played yet'; paintScreen(b.querySelector('canvas'), GAMES[b.dataset.game].make(quiet)); });
}

function play(which) {
  cancelAnimationFrame(loop); id = which; const G = GAMES[id]; colours();
  let points = 0, left = 0;
  api = { keys: new Set(), mouse: { x: G.w / 2, y: G.h / 2, moved: false },
    score(n, soft) { points = n; sfx(soft ? 'tick' : 'score'); show('score', `Score ${n}`); }, lives(n) { if (n < left) sfx('lose'); left = n; show('lives', `Lives ${n}`); }, text(t) { if (state === 'playing') sfx('score'); show('score', t); },
    over(text) { state = 'over'; sfx(text.startsWith('You') ? 'win' : 'over'); show('best', best(id, points) ? `Best ${best(id, points)}` : ''); say(text, 'Play again'); } };
  $('.games-list').hidden = true; $('.games-play').hidden = false; $('[data-do=back]').hidden = $('[data-do=pause]').hidden = false; ui.scrollTop = 0; $('#games-title').textContent = G.name; $('.games-how').textContent = byTouch.matches ? G.touch : G.how + ' P to pause.';
  pad(G.pad);
  view.width = G.w; view.height = G.h; view.style.aspectRatio = `${G.w} / ${G.h}`; view.style.setProperty('--ratio', G.w / G.h);
  show('score', 'Score 0'); show('lives', ''); show('best', best(id, 0) ? `Best ${best(id, 0)}` : '');
  note.hidden = true; state = 'ready'; game = G.make(api); state = 'playing'; view.focus(); last = performance.now(); loop = requestAnimationFrame(frame);
}

function say(text, button) { note.querySelector('strong').textContent = text; note.querySelector('button').textContent = button; note.hidden = false; }
function pause(on) { if (on && state === 'playing') { state = 'paused'; api.keys.clear(); touch = null; say('Paused', 'Carry on'); } else if (!on && state === 'paused') { state = 'playing'; note.hidden = true; last = performance.now(); view.focus(); } }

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
  else if (b.dataset.do === 'close') ui.close(); else if (b.dataset.do === 'back') menu(); else if (b.dataset.do === 'again') again(); else if (b.dataset.do === 'pause') pause(state === 'playing');
});
ui.addEventListener('keydown', e => {
  if (state === 'menu' || e.metaKey || e.ctrlKey || e.altKey) return;
  const onButton = e.target.closest('button') && !e.target.closest('.games-pad');
  if (e.key.toLowerCase() === 'p' && !e.repeat) return pause(state === 'playing');
  const extra = game?.extra?.includes(e.key.toLowerCase());
  if (!extra && ![' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) || onButton && e.key === ' ') return;
  e.preventDefault(); if (e.repeat) return;
  if (state === 'playing') { api.keys.add(e.key); game.press(extra ? e.key.toLowerCase() : e.key); } else if (e.key === ' ') again();
});
ui.addEventListener('keyup', e => api?.keys.delete(e.key));

// --- buttons under the screen, only on touch devices ---
const ARROW = { ArrowUp: 0, ArrowRight: 90, ArrowDown: 180, ArrowLeft: 270 }, NAMES = { ArrowUp: 'Up', ArrowRight: 'Right', ArrowDown: 'Down', ArrowLeft: 'Left', ' ': 'Action' };
function pad(keys = []) {
  const box = $('.games-pad'); box.hidden = !keys.length; box.style.setProperty('--n', keys.length);
  box.innerHTML = keys.map(k => `<button type="button" data-key="${k}" aria-label="${NAMES[k]}"><svg viewBox="-12 -12 24 24" width="28" height="28" aria-hidden="true">${k === ' ' ? '<circle r="7"/>' : `<path d="M0-8 8 6H-8z" transform="rotate(${ARROW[k]})"/>`}</svg></button>`).join('');
  box.querySelectorAll('button').forEach(b => {
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); if (state === 'playing') { api.keys.add(b.dataset.key); game.press(b.dataset.key); } });
    for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, () => api?.keys.delete(b.dataset.key));
  });
}

// --- mouse and fingers on the game itself ---
// A mouse points at a place. A finger can start anywhere below the title and moves things by how far it slides, so it never hides the action.
const point = e => { const r = view.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * view.width, (e.clientY - r.top) / r.height * view.height]; };
let touch = null, holding = 0;
const key = k => game.press(k);
stage.addEventListener('pointerdown', e => {
  if (state !== 'playing' || e.target.closest('button') || e.pointerType === 'mouse' && e.target !== view) return;
  const G = GAMES[id], finger = e.pointerType !== 'mouse';
  if (game.tap) {
    if (e.target !== view) return;
    const at = point(e), now = game; if (e.button === 2) return now.tap(...at, true);
    clearTimeout(holding); holding = setTimeout(() => { holding = 0; if (game === now && state === 'playing') { now.tap(...at, true); navigator.vibrate?.(20); } }, 380);
    touch = { id: e.pointerId, x: e.clientX, y: e.clientY }; return;
  }
  if (G.tap && (!finger || !touch)) key(G.tap);
  if (!finger || touch) return;
  touch = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.timeStamp, moved: false };
  try { stage.setPointerCapture(e.pointerId); } catch {}
  if (G.fire) api.keys.add(' ');
});
stage.addEventListener('pointermove', e => {
  if (!api || !game) return;
  if (e.pointerType === 'mouse') { if (e.target === view) { const [x, y] = point(e); Object.assign(api.mouse, { x, y, moved: true }); } return; }
  if (!touch || touch.id !== e.pointerId || state !== 'playing') return;
  const G = GAMES[id], dx = e.clientX - touch.x, dy = e.clientY - touch.y, scale = view.width / view.getBoundingClientRect().width;
  if (game.tap) { if (Math.hypot(dx, dy) > 14) { clearTimeout(holding); holding = 0; } return; }
  if (G.drag) { Object.assign(api.mouse, { x: clamp(api.mouse.x + dx * scale * 1.25, 0, G.w), y: clamp(api.mouse.y + dy * scale * 1.25, 0, G.h), moved: true }); touch.x = e.clientX; touch.y = e.clientY; return; }
  if (!G.swipe) return;
  if (G.swipe === 'blocks') {
    const cell = Math.max(16, 8 / scale); let n = Math.trunc(dx / cell);
    if (n) { touch.moved = true; touch.x += n * cell; for (; n; n -= Math.sign(n)) key(n > 0 ? 'ArrowRight' : 'ArrowLeft'); }
    if (e.clientY - touch.y0 > 36) { touch.moved = true; if (e.timeStamp - touch.t > 260) api.keys.add('ArrowDown'); }
    return;
  }
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 20 || G.swipe === 'once' && touch.moved) return;
  touch.moved = true; touch.x = e.clientX; touch.y = e.clientY;
  key(Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'ArrowRight' : 'ArrowLeft' : dy > 0 ? 'ArrowDown' : 'ArrowUp');
});
function lift(e) {
  if (holding) { clearTimeout(holding); holding = 0; if (e.type === 'pointerup' && game?.tap && state === 'playing') game.tap(...point(e), false); }
  if (!touch || touch.id !== e.pointerId) return;
  const G = GAMES[id], was = touch; touch = null;
  if (!api || e.pointerType === 'mouse') return;
  api.keys.delete(' '); api.keys.delete('ArrowDown');
  if (e.type !== 'pointerup' || state !== 'playing') return;
  if (G.swipe === 'blocks' && e.clientY - was.y0 > 48 && e.timeStamp - was.t < 260 && Math.abs(e.clientX - was.x0) < e.clientY - was.y0) key(' ');
  else if ((G.swipe === 'blocks' || G.swipe === 'once') && !was.moved && e.timeStamp - was.t < 350) key('ArrowUp');
}
for (const t of ['pointerup', 'pointercancel']) stage.addEventListener(t, lift);
stage.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });
addEventListener('blur', () => pause(true));
