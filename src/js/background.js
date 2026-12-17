import { gsap } from 'gsap';
import { reduced } from './smooth.js';

// "Gilded aurora": soft radial-gradient blobs on one small canvas, drawn at a quarter of the viewport
// and scaled up by CSS, so there is no blur anywhere. Drifts slowly at 30fps, stops when the tab is
// hidden, and draws one still frame under reduced motion. Phones get two blobs instead of four.
const BLOBS = [
  { c: [200, 160, 90], a: 0.30, r: 0.46, fx: 0.00011, fy: 0.00008, px: 0.0, py: 1.3, x: 0.78, y: 0.16, ax: 0.10, ay: 0.08 },
  { c: [236, 218, 186], a: 0.55, r: 0.55, fx: 0.00007, fy: 0.00010, px: 2.1, py: 0.4, x: 0.15, y: 0.70, ax: 0.12, ay: 0.09 },
  { c: [222, 178, 150], a: 0.26, r: 0.40, fx: 0.00009, fy: 0.00007, px: 4.0, py: 2.7, x: 0.62, y: 0.88, ax: 0.09, ay: 0.07 },
  { c: [214, 176, 104], a: 0.20, r: 0.36, fx: 0.00012, fy: 0.00009, px: 1.0, py: 5.0, x: 0.28, y: 0.14, ax: 0.08, ay: 0.10 },
];

export function init() {
  const cv = document.querySelector('.bg-aurora');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  if (!ctx) return;
  const blobs = matchMedia('(max-width: 820px), (pointer: coarse)').matches ? BLOBS.slice(0, 2) : BLOBS;
  const SCALE = 0.25;
  let w = 0, h = 0;
  const size = () => {
    w = Math.max(160, Math.round(innerWidth * SCALE));
    h = Math.max(120, Math.round(innerHeight * SCALE));
    cv.width = w; cv.height = h;
  };
  const draw = t => {
    ctx.clearRect(0, 0, w, h);
    const m = Math.max(w, h);
    for (const b of blobs) {
      const x = (b.x + Math.sin(t * b.fx + b.px) * b.ax) * w;
      const y = (b.y + Math.cos(t * b.fy + b.py) * b.ay) * h;
      const r = b.r * m;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      const [R, G, B] = b.c;
      g.addColorStop(0, `rgba(${R},${G},${B},${b.a})`);
      g.addColorStop(0.5, `rgba(${R},${G},${B},${b.a * 0.4})`);
      g.addColorStop(1, `rgba(${R},${G},${B},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  };
  size();
  draw(0);
  cv.classList.add('is-on');
  if (reduced) { addEventListener('resize', () => { size(); draw(0); }); return; }

  // One gsap.ticker callback (shared with Lenis and the other systems), ~30fps. It returns early when the
  // canvas is off-screen or the tab is hidden.
  let on = true, last = 0;
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(cv);
  gsap.ticker.add(() => {
    if (!on || document.hidden) return;
    const now = performance.now();
    if (now - last < 33) return;
    last = now;
    draw(now);
  });
  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { size(); draw(performance.now()); }, 150); });
}
