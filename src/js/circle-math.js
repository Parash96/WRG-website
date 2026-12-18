// Pure layout maths for the contact ring (shared by circle.js at runtime and by the build-time
// markup generator, so the no-JS / reduced-motion picture is the same picture).
// Design space: the stage is 1000 units wide; one unit = stage width / 1000 (CSS var --u).
export const TAU = Math.PI * 2;
export const CFG = { N: 14, R: 392, tilt: 32 * Math.PI / 180, W0: 94, H0: 250, cy: 410, stageH: 640, handDrop: 58, shoulderY: .235, shoulderX: .30 };
// Fixed character of each figure: symbol, tone, height factor.
export const CAST = [
  ['a', 'gold', 1.00], ['k', 'deep', .96], ['t', 'ink', 1.08], ['d', 'champ', .92], ['c', 'gold', .70], ['a', 'ink', 1.04], ['s', 'deep', 1.00],
  ['t', 'gold', .98], ['k', 'ink', 1.06], ['d', 'gold', .94], ['c', 'deep', .72], ['a', 'champ', 1.02], ['s', 'ink', .97], ['t', 'deep', 1.04],
];
const lerp = (a, b, x) => a + (b - a) * x;

// pose of figure i at ring angle `a` (rad) and time t (s)
export function pose(i, a, t, cfg = CFG) {
  const c = Math.cos(a), x = 500 + Math.sin(a) * cfg.R;
  const d = (c + 1) / 2;                         // 0 back .. 1 front
  const h = CAST[i % CAST.length][2];
  const s = lerp(.66, 1.06, d) * h;
  const bob = t ? -1.6 * (.5 + .5 * Math.sin(t * 1.6 + i * 2.1)) : 0;
  return {
    x, y: cfg.cy + c * cfg.R * Math.sin(cfg.tilt) + bob, s, d, z: Math.round((c + 1) * 500),
    o: lerp(.42, 1, Math.pow(d, .8)), rot: t ? 1.4 * Math.sin(t * .9 + i * 1.7) : 0,
  };
}

// shoulder point of pose p, on the side `side` (+1 right, -1 left)
export const shoulder = (p, side, cfg = CFG) => ({ x: p.x + side * cfg.W0 * cfg.shoulderX * p.s, y: p.y - cfg.H0 * (1 - cfg.shoulderY) * p.s });

// the two arms and the clasp between figure poses p and q; lift raises the clasp (wave)
export function link(p, q, lift = 0, cfg = CFG) {
  const side = q.x >= p.x ? 1 : -1;
  const a = shoulder(p, side, cfg), b = shoulder(q, -side, cfg);
  const mx = (a.x + b.x) / 2, avg = (p.s + q.s) / 2;
  const my = (a.y + b.y) / 2 + cfg.handDrop * avg - lift * avg;
  const d = (p.d + q.d) / 2;
  return { a, b, m: { x: mx, y: my }, z: Math.round(d * 1000) + 1, o: Math.min(p.o, q.o), s: avg };
}
export const arm = (from, to) => { const dx = to.x - from.x, dy = to.y - from.y; return { x: from.x, y: from.y, len: Math.hypot(dx, dy), ang: Math.atan2(dy, dx) * 180 / Math.PI }; };
export const ARM_BASE = 100;   // design units: base width of an arm element before scaleX
export const wave = (i, t, N, period = 6) => { const v = Math.sin(TAU * (t / period - i / N)); return v > 0 ? Math.pow(v, 3) * 11 : 0; };
