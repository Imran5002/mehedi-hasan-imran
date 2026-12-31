'use client';
import { useEffect, useRef, useState } from 'react';
import { SIZES, TAU, makeNet, turn } from '../lib/net';

// The network of lib/net.js drawn as rings around the portrait. Data comes in from outside, the answer lands in the middle.
const PHOTO = .2, RING = [.47, .366, .28], DEPTH = [.1, .02, -.05], TILT = [.34, .27, .2], DOT = [3, 4.3, 5.6], MINT = '169,217,200', COPPER = '244,172,146', STEEL = '128,160,204', INK = [MINT, COPPER];
const STEPS_PER_SECOND = 13, WAVE = 1050, LEG = 720, TOP = [40, 24, 10];
const rand = (l, i, k) => { const x = Math.sin(l * 127.1 + i * 311.7 + k * 74.7) * 43758.5453; return x - Math.floor(x); };
const spark = (rgb) => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 64; const f = g.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, `rgba(${rgb},1)`); f.addColorStop(.22, `rgba(${rgb},.55)`); f.addColorStop(.55, `rgba(${rgb},.12)`); f.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = f; g.fillRect(0, 0, 64, 64); return c; };

export default function Network({ children }) {
  const cv = useRef(null), map = useRef(null), api = useRef(null), [score, setScore] = useState(50);
  useEffect(() => { api.current = start(cv.current, map.current, setScore); return () => api.current?.stop(); }, []);
  return <>
    <div className="net"><canvas ref={cv} aria-hidden="true" />{children}</div>
    <div className="learn"><canvas ref={map} role="img" aria-label="Map of two groups of points and the border the network has drawn between them" />
      <div><p><b>This neural network {score > 97 ? 'just learned' : 'is learning'} in your browser.</b> It sorts {score}% of the points into the right group.</p><button onClick={() => api.current?.next()}>Try new data</button></div></div>
  </>;
}

function start(cv, map, setScore) {
  const box = cv.closest('.hero'), still = matchMedia('(prefers-reduced-motion:reduce)').matches, g = cv.getContext('2d'), mg = map.getContext('2d'); if (!g || !mg) return null;
  const glow = { [MINT]: spark(MINT), [COPPER]: spark(COPPER), [STEEL]: spark(STEEL) }, heat = SIZES.map((n) => new Float32Array(n)), tint = SIZES.map((n) => new Float32Array(n)), at = SIZES.map((n) => Array.from({ length: n }, () => [0, 0, 1]));
  const G = 44, small = document.createElement('canvas'), sg = small.getContext('2d'); small.width = small.height = G; const img = sg.createImageData(G, G);
  let net, grid, kind = 0, waves = [], S = 0, W = 0, dpr = 1, px = 0, py = 0, sx = 0, sy = 0, last = 0, raf = 0, on = false, born = 0, due = 0, lastWave = 0, row = 0, tick = 0, shown = -1, acc = .5, arc = .5, flash = 0, flashOf = MINT, late = 0, seen = 0, q = 1;
  const begin = () => { net = makeNet(kind); grid = Array.from({ length: G * G }, (_, i) => net.inputs((i % G + .5) / G * 2.2 - 1.1, (Math.floor(i / G) + .5) / G * 2.2 - 1.1)); waves = []; due = 0; born = performance.now(); if (still) for (let i = 0; i < 500; i++) net.learn(); paint(G); mark(); };
  const mark = () => { acc = net.score(); const n = Math.round(acc * 100); if (n !== shown) { shown = n; setScore(n); } };

  // The small map: colour shows which group the network expects at each place.
  function paint(rows) {
    for (let k = 0; k < rows; k++, row = (row + 1) % G) for (let x = 0; x < G; x++) { const i = row * G + x, p = net.run(grid[i]), e = 1 - Math.abs(p - .5) * 2; img.data.set([mix(34, 116, p), mix(92, 66, p), mix(96, 62, p)].map((v) => v * (1 - e * .55)).concat(255), i * 4); }
    sg.putImageData(img, 0, 0); const w = map.width, z = (v) => (v / 2.2 + .5) * w; mg.imageSmoothingEnabled = true; mg.drawImage(small, 0, 0, w, w);
    for (const [x, y, c] of net.points) { mg.fillStyle = `rgb(${INK[c]})`; mg.beginPath(); mg.arc(z(x), z(y), w * .0125, 0, TAU); mg.fill(); }
  }
  const mix = (a, b, t) => a + (b - a) * t;

  // Where every unit is right now: rings that tilt by themselves and towards the pointer.
  function place(t) {
    for (let l = 0; l < 3; l++) {
      const a = TILT[l] * .62 * Math.sin(t * .42 + l * 1.15) + sy * .3, b = TILT[l] * .62 * Math.cos(t * .33 + l * .9) + sx * .34, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      for (let i = 0; i < SIZES[l]; i++) {
        const f = turn(l, i) + t * .035 - Math.PI / 2, r = RING[l] * (1 + (rand(l, i, 1) - .5) * .09), x = r * Math.cos(f), y = r * Math.sin(f), z = DEPTH[l] + (rand(l, i, 2) - .5) * .07;
        const y1 = y * ca - z * sa, z1 = y * sa + z * ca, x1 = x * cb + z1 * sb, z2 = z1 * cb - x * sb, k = 2.3 / (2.3 - z2); at[l][i] = [x1 * k * S, y1 * k * S, k];
      }
    }
    at[3][0] = [0, 0, 1];
  }
  const ends = (l, e) => { const p = at[l][e.i]; if (l < 2) return [p, at[l + 1][e.j]]; const d = Math.hypot(p[0], p[1]) || 1, r = (PHOTO + .012) * S / d; return [p, [p[0] * r, p[1] * r]]; };
  const bend = (p, r) => [(p[0] + r[0]) / 2 - (r[1] - p[1]) * .16, (p[1] + r[1]) / 2 + (r[0] - p[0]) * .16];
  const along = (p, c, r, t) => { const u = 1 - t; return [u * u * p[0] + 2 * u * t * c[0] + t * t * r[0], u * u * p[1] + 2 * u * t * c[1] + t * t * r[1]]; };
  const dab = (rgb, x, y, r, a) => { g.globalAlpha = Math.min(1, a); g.drawImage(glow[rgb], x - r, y - r, r * 2, r * 2); };

  // One data point on its way through the network.
  function send(now) {
    const k = Math.floor(Math.random() * net.points.length), out = net.run(net.seen[k]), act = net.act.map((a) => a.slice());
    const runs = net.links.map((to, l) => to.flat().map((e) => ({ e, s: Math.abs(e.w * act[l][e.i]), d: Math.random() * 260 })).sort((a, b) => b.s - a.s).slice(0, Math.round(TOP[l] * q)));
    const come = Array.from({ length: Math.round(18 * q) }, () => { const i = Math.floor(Math.random() * SIZES[0]); return { i, a: turn(0, i) + (Math.random() - .5) * .7, r: .64 + Math.random() * .1, d: Math.random() * 300 }; });
    waves.push({ t0: now, rgb: INK[net.points[k][2]], says: INK[out > .5 ? 1 : 0], act, runs, come, hit: [] });
  }
  const ease = (x) => x * x * (3 - 2 * x);

  function draw(now) {
    const t = now / 1000; place(t); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, W); g.translate(W / 2, W / 2); g.lineCap = 'round'; g.globalAlpha = 1;
    // connections: stronger ones are brighter
    const pens = new Map(), fit = Math.max(.75, S / 640);
    net.links.forEach((to, l) => to.forEach((list) => list.forEach((e) => { const n = Math.min(5, 1 + Math.floor(Math.abs(e.w) * 2.6)), key = `${e.w < 0 ? COPPER : STEEL}|${n}`, [p, r] = ends(l, e), c = bend(p, r); let path = pens.get(key); if (!path) pens.set(key, path = new Path2D()); path.moveTo(p[0], p[1]); path.quadraticCurveTo(c[0], c[1], r[0], r[1]); })));
    pens.forEach((path, key) => { const [rgb, n] = key.split('|'); g.strokeStyle = `rgba(${rgb},${(rgb === COPPER ? .09 : .12) + n * (rgb === COPPER ? .085 : .1)})`; g.lineWidth = (.55 + n * .17) * fit; g.stroke(path); });
    g.globalCompositeOperation = 'lighter';
    for (const w of waves) {
      const a = now - w.t0;
      if (a < LEG + 320) for (const c of w.come) { const u = Math.min(1, Math.max(0, (a - c.d) / LEG)); if (u <= 0 || u >= 1) continue; const f = c.a + t * .035 - Math.PI / 2, p = at[0][c.i], v = ease(u), x = mix(Math.cos(f) * c.r * S, p[0], v), y = mix(Math.sin(f) * c.r * S, p[1], v); dab(w.rgb, x, y, 9 * fit, Math.sin(u * Math.PI) * .9); }
      w.runs.forEach((list, l) => {
        const from = LEG * (.86 + l * .86); if (a < from || a > from + LEG + 320) return;
        for (const s of list) {
          const u = (a - from - s.d) / LEG; if (u <= 0) continue; if (u >= 1) { if (!s.done) { s.done = 1; heat[l + 1][s.e.j] = Math.min(1, heat[l + 1][s.e.j] + .3 + Math.abs(w.act[l + 1][s.e.j]) * .4); tint[l + 1][s.e.j] = w.rgb === MINT ? 0 : 1; if (l === 2) { flash = 1; flashOf = w.says; } } continue; }
          const [p, r] = ends(l, s.e), c = bend(p, r), h = ease(u); let o = along(p, c, r, Math.max(0, h - .3));
          g.strokeStyle = `rgb(${w.rgb})`; for (let k = 1; k <= 4; k++) { const n = along(p, c, r, Math.max(0, h - .3 + k * .075)); g.globalAlpha = k * k * .055; g.lineWidth = (.7 + k * .42) * fit; g.beginPath(); g.moveTo(o[0], o[1]); g.lineTo(n[0], n[1]); g.stroke(); o = n; }
          dab(w.rgb, o[0], o[1], 10 * fit, 1);
        }
      });
      if (a > LEG && !w.in) { w.in = 1; for (const c of w.come) { heat[0][c.i] = Math.min(1, heat[0][c.i] + .7); tint[0][c.i] = w.rgb === MINT ? 0 : 1; } }
    }
    for (let l = 0; l < 3; l++) for (let i = 0; i < SIZES[l]; i++) { const [x, y, k] = at[l][i], h = heat[l][i], r = DOT[l] * fit * k; dab(STEEL, x, y, r * 4.2, .3); if (h > .02) dab(INK[tint[l][i]], x, y, r * (4 + h * 4.5), h * .85); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    for (let l = 0; l < 3; l++) for (let i = 0; i < SIZES[l]; i++) { const [x, y, k] = at[l][i], h = heat[l][i], r = DOT[l] * fit * k * (1 + h * .3); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = '#0f1d33'; g.fill(); g.fillStyle = `rgba(${STEEL},${.72 - h * .4})`; g.fill(); if (h > .02) { g.fillStyle = `rgba(${INK[tint[l][i]]},${h})`; g.fill(); } }
    // the ring around the portrait closes as the network gets more points right
    const R = (PHOTO + .012) * S; g.globalCompositeOperation = 'lighter'; if (flash > .02) { g.strokeStyle = `rgba(${flashOf},${flash * .2})`; g.lineWidth = 15 * fit; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke(); } g.globalCompositeOperation = 'source-over';
    g.strokeStyle = `rgba(${STEEL},.3)`; g.lineWidth = 2.5 * fit; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke(); g.strokeStyle = `rgb(${MINT})`; g.lineWidth = 3 * fit; g.beginPath(); g.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + TAU * arc); g.stroke();
  }
  function frame(now) {
    const gap = now - last, dt = Math.min(60, gap); last = now;
    if (++seen > 5 && gap > 48 && ++late > 20 && q === 1) { q = .5; size(); } // slower device: fewer lights, fewer pixels
    sx += (px - sx) * .05; sy += (py - sy) * .05; for (const h of heat) for (let i = 0; i < h.length; i++) h[i] *= Math.exp(-dt / 420); flash *= Math.exp(-dt / 380); arc += (acc - arc) * .06;
    if (now - born > 900) { due += dt / 1000 * STEPS_PER_SECOND; while (due >= 1) { if (net.steps < 700) net.learn(); due--; } }
    if (++tick % 8 === 0 && net.steps < 700) mark(); if (net.steps < 700) paint(4);
    if (now - lastWave > WAVE) { lastWave = now; send(now); } waves = waves.filter((w) => now - w.t0 < LEG * 4.4);
    draw(now); if (on) raf = requestAnimationFrame(frame);
  }
  const size = () => { W = cv.clientWidth; S = cv.parentElement.clientWidth; if (!W) return; dpr = Math.min(devicePixelRatio || 1, q < 1 ? 1 : 2); cv.width = cv.height = Math.round(W * dpr); map.width = map.height = Math.round(map.clientWidth * Math.min(devicePixelRatio || 1, 2)); paint(G); draw(still ? 2600 : performance.now()); };
  const move = (e) => { if (e.pointerType !== 'mouse') return; const r = box.getBoundingClientRect(); px = (e.clientX - r.left) / r.width * 2 - 1; py = (e.clientY - r.top) / r.height * 2 - 1; }, out = () => { px = py = 0; };
  begin(); arc = still ? acc : .5; box.addEventListener('pointermove', move); box.addEventListener('pointerleave', out);
  const ro = new ResizeObserver(size); ro.observe(cv);
  const io = new IntersectionObserver((e) => { cancelAnimationFrame(raf); on = e.at(-1).isIntersecting && !still; last = performance.now(); seen = 0; if (on) raf = requestAnimationFrame(frame); }); io.observe(cv);
  return { next: () => { kind = (kind + 1) % 3; begin(); if (still) { arc = acc; draw(2600); } }, stop: () => { on = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); box.removeEventListener('pointermove', move); box.removeEventListener('pointerleave', out); } };
}
