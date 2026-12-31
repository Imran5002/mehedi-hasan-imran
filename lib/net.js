// A small neural network in plain JavaScript. It learns to tell two groups of points apart while the page is open.
export const TAU = Math.PI * 2, SIZES = [30, 18, 10, 1], REACH = [7, 5, 10];
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(TAU * Math.random());

// Three patterns of 240 points. Each point is [x, y, group], with x and y between -1 and 1.
const PATTERNS = [
  (i, n) => { const g = i % 2, r = .1 + .82 * Math.sqrt(i / n), a = r * 6.6 + g * Math.PI; return [r * Math.cos(a) + gauss() * .022, r * Math.sin(a) + gauss() * .022, g]; },
  (i) => { const g = i % 2, r = g ? .1 + Math.random() * .24 : .56 + Math.random() * .3, a = Math.random() * TAU; return [r * Math.cos(a), r * Math.sin(a), g]; },
  (i) => { const g = i % 2, a = Math.random() * Math.PI; return g ? [.62 * Math.cos(a) - .3, .74 * Math.sin(a) - .36, 1].map((v, k) => v + (k < 2 ? gauss() * .055 : 0)) : [.3 - .62 * Math.cos(a), .36 - .74 * Math.sin(a), 0].map((v, k) => v + (k < 2 ? gauss() * .055 : 0)); },
];
// Units sit on rings. Each unit is wired to the nearest units of the ring outside it.
export const turn = (l, i) => TAU * (i + (l % 2) * .5) / SIZES[l];

export function makeNet(kind = 0) {
  const links = SIZES.slice(1).map((n, l) => Array.from({ length: n }, (_, j) => Array.from({ length: SIZES[l] }, (_, i) => i).sort((a, b) => far(l, a, j) - far(l, b, j)).slice(0, REACH[l]).map((i) => ({ i, j, w: gauss() * .55, m: 0, v: 0, g: 0 }))));
  const bias = SIZES.slice(1).map((n) => Array.from({ length: n }, () => ({ w: 0, m: 0, v: 0, g: 0 }))), waves = Array.from({ length: SIZES[0] }, () => [gauss() * 3.4, gauss() * 3.4, Math.random() * TAU]);
  const points = Array.from({ length: 240 }, (_, i) => PATTERNS[kind](i, 240)), act = SIZES.map((n) => new Float32Array(n)), err = SIZES.map((n) => new Float32Array(n));
  const inputs = (x, y) => Float32Array.from(waves, ([a, b, c]) => 1.2 * Math.cos(a * x + b * y + c)), seen = points.map(([x, y]) => inputs(x, y));
  let t = 0;
  const run = (x) => { act[0].set(x); for (let l = 0; l < 3; l++) for (let j = 0; j < SIZES[l + 1]; j++) { let s = bias[l][j].w; for (const e of links[l][j]) s += e.w * act[l][e.i]; act[l + 1][j] = l < 2 ? Math.tanh(s) : 1 / (1 + Math.exp(-s)); } return act[3][0]; };
  const nudge = (p, size) => { const g = p.g / size + p.w * 2e-4; p.g = 0; p.m = .9 * p.m + .1 * g; p.v = .99 * p.v + .01 * g * g; p.w -= .006 * (p.m / (1 - .9 ** t)) / (Math.sqrt(p.v / (1 - .99 ** t)) + 1e-8); };
  function learn(size = 12) {
    for (let b = 0; b < size; b++) {
      const k = Math.floor(Math.random() * points.length); err[3][0] = run(seen[k]) - points[k][2];
      for (let l = 2; l >= 0; l--) { err[l].fill(0); for (let j = 0; j < SIZES[l + 1]; j++) { const d = err[l + 1][j]; bias[l][j].g += d; for (const e of links[l][j]) { e.g += d * act[l][e.i]; err[l][e.i] += d * e.w; } } if (l) for (let i = 0; i < SIZES[l]; i++) err[l][i] *= 1 - act[l][i] ** 2; }
    }
    t++; links.flat(2).forEach((e) => nudge(e, size)); bias.flat().forEach((e) => nudge(e, size));
  }
  return { points, seen, links, act, run, learn, inputs, score: () => points.reduce((s, p, k) => s + (run(seen[k]) > .5 === (p[2] === 1)), 0) / points.length, get steps() { return t; } };
}
function far(l, i, j) { if (l === 2) return i; const d = Math.abs(turn(l, i) - turn(l + 1, j)) % TAU; return Math.min(d, TAU - d); }
