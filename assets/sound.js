// Every sound is made in the browser, so there are no audio files. Browsers only allow sound after the first click or key press.
(() => {
  let air, out, noise, off = false; const last = {};
  try { off = localStorage.sound === 'off'; } catch {}

  function wake() {
    if (off) return;
    if (!air) {
      air = new AudioContext(); out = air.createDynamicsCompressor(); const level = air.createGain(); level.gain.value = 1.6; out.connect(level).connect(air.destination);
      noise = air.createBuffer(1, air.sampleRate, air.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (air.state === 'suspended') air.resume();
  }
  function shape(vol, time, at) { const g = air.createGain(), t = air.currentTime + at; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, vol), t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + time); g.connect(out); return g; }
  function tone(from, to, time, vol, type = 'sine', at = 0) { const o = air.createOscillator(), t = air.currentTime + at; o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + time); o.connect(shape(type === 'square' ? vol * 2 : vol, time, at)); o.start(t); o.stop(t + time + .02); }
  function hiss(from, to, time, vol, q = 1) { const s = air.createBufferSource(), f = air.createBiquadFilter(), t = air.currentTime; s.buffer = noise; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + time); s.connect(f).connect(shape(vol * 1.8, time, 0)); s.start(t, Math.random() * .5); s.stop(t + time + .02); }

  // v is how hard, from 0 to 1
  const SOUNDS = {
    pluck: () => { hiss(2400, 900, .07, .35); tone(420, 760, .09, .3, 'triangle'); },
    throw: v => hiss(500, 1700, .22, .1 + v * .3, 1.5),
    thud: v => { tone(150, 55, .14, .1 + v * .7); hiss(500, 200, .08, v * .3); },
    wall: v => { tone(230, 90, .1, .1 + v * .5); hiss(1200, 500, .05, v * .25); },
    squish: () => { hiss(1400, 350, .16, .45, .7); tone(170, 340, .12, .3); },
    bleat: v => { const f = 300 + Math.random() * 90; for (let i = 0; i < 5; i++) tone(f * (i % 2 ? 1.06 : 1), f * (i % 2 ? .98 : 1.04), .09, .05 + v * .09, 'sawtooth', i * .07); },
    moo: v => { tone(118, 150, .35, .06 + v * .12, 'sawtooth'); tone(150, 96, .55, .06 + v * .12, 'sawtooth', .3); },
    munch: v => hiss(2600, 1500, .05, v * .12, 1.2),
    chirp: v => { const f = 2300 + Math.random() * 700; for (let i = 0; i < 3; i++) tone(f, f * 1.35, .06, v * .07, 'sine', i * .1); },
    drip: v => { const f = 500 + Math.random() * 700; tone(f, f * 1.7, .05, .03 + v * .12); },
    splash: v => { hiss(900, 400, .25, .12 + v * .4, .7); tone(260, 120, .15, v * .2); },
    knock: v => tone(300, 170, .06, .06 + v * .35, 'triangle'),
    rustle: v => hiss(3200 + Math.random() * 1500, 2200, .2, .08 + v * .25, .8),
    morning: () => [523, 659, 784].forEach((f, i) => tone(f, f, .35, .1, 'triangle', i * .07)),
    dusk: () => [587, 440, 349].forEach((f, i) => tone(f, f, .45, .1, 'triangle', i * .09)),
    open: () => [392, 523, 659, 784].forEach((f, i) => tone(f, f, .07, .08, 'square', i * .06)),
    tick: () => tone(220, 220, .03, .05, 'square'),
    hit: () => tone(440, 440, .05, .07, 'square'),
    score: () => { tone(660, 660, .06, .07, 'square'); tone(990, 990, .09, .07, 'square', .06); },
    lose: () => tone(330, 110, .3, .1, 'square'),
    over: () => [392, 330, 262, 196].forEach((f, i) => tone(f, f, .15, .08, 'square', i * .14)),
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .14, .08, 'square', i * .11)),
  };
  window.sound = (name, v = .5) => {
    if (off || !air || air.state !== 'running') return;
    const now = air.currentTime; if (now - (last[name] ?? -1) < .045) return; last[name] = now;
    SOUNDS[name](Math.max(0, Math.min(1, v)));
  };

  const button = document.querySelector('.mute');
  const label = () => button.setAttribute('aria-pressed', !off);
  window.toggleSound = () => { off = !off; try { localStorage.sound = off ? 'off' : 'on'; } catch {} label(); if (!off) { wake(); setTimeout(() => window.sound('pluck'), 60); } };
  button.addEventListener('click', window.toggleSound); label();
  for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, wake, { capture: true, passive: true });
})();
