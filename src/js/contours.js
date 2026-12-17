import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced } from './smooth.js';

gsap.registerPlugin(ScrollTrigger);

// Himalayan contour lines: closed, wobbly rings around a few "peaks", built once as inline SVG
// (about 30 paths on the whole page). They draw in once (stroke-dashoffset), then only translate.
const NS = 'http://www.w3.org/2000/svg';

function ring(cx, cy, r, k, i) {
  const n = 56, pts = [];
  for (let j = 0; j < n; j++) {
    const a = (j / n) * Math.PI * 2;
    const wob = 1 + 0.13 * Math.sin(2 * a + k.a + i * 0.09) + 0.08 * Math.sin(3 * a + k.b) + 0.045 * Math.sin(5 * a + k.c + i * 0.17);
    pts.push([cx + Math.cos(a) * r * wob * k.sx, cy + Math.sin(a) * r * wob]);
  }
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const f = v => v.toFixed(1);
  let d = `M${f(mid(pts[n - 1], pts[0])[0])} ${f(mid(pts[n - 1], pts[0])[1])}`;
  for (let j = 0; j < n; j++) {
    const m = mid(pts[j], pts[(j + 1) % n]);
    d += `Q${f(pts[j][0])} ${f(pts[j][1])} ${f(m[0])} ${f(m[1])}`;
  }
  return d + 'Z';
}

function build(host, peaks) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'contours-svg');
  svg.setAttribute('viewBox', '0 0 1440 900');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  svg.setAttribute('focusable', 'false');
  const paths = [];
  peaks.forEach(p => {
    for (let i = 0; i < p.n; i++) {
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('d', ring(p.x, p.y, p.r0 + i * p.dr, p.k, i));
      path.setAttribute('pathLength', '1');
      path.setAttribute('class', i % 4 === 3 ? 'is-index' : '');
      svg.appendChild(path);
      paths.push(path);
    }
  });
  host.appendChild(svg);
  return { svg, paths };
}

export function init() {
  const jobs = [
    ['.hero', [
      { x: 1180, y: 330, r0: 40, dr: 38, n: 11, k: { a: 0.4, b: 1.7, c: 3.1, sx: 1.25 } },
      { x: 180, y: 760, r0: 30, dr: 34, n: 7, k: { a: 2.2, b: 0.3, c: 5.0, sx: 1.35 } },
    ]],
    ['.contact', [
      { x: 330, y: 420, r0: 40, dr: 40, n: 8, k: { a: 1.4, b: 2.9, c: 0.6, sx: 1.3 } },
      { x: 1150, y: 640, r0: 36, dr: 36, n: 6, k: { a: 3.5, b: 1.1, c: 2.4, sx: 1.2 } },
    ]],
  ];
  jobs.forEach(([sel, peaks]) => {
    const section = document.querySelector(sel);
    if (!section) return;
    const host = document.createElement('div');
    host.className = 'contours';
    host.setAttribute('aria-hidden', 'true');
    section.prepend(host);
    const { svg, paths } = build(host, peaks);
    if (reduced) return;
    gsap.set(paths, { strokeDasharray: 1, strokeDashoffset: 1 });
    const draw = () => gsap.to(paths, { strokeDashoffset: 0, duration: 2.6, ease: 'power2.inOut', stagger: { each: 0.07, from: 'start' } });
    if (sel === '.hero') draw();
    else ScrollTrigger.create({ trigger: section, start: 'top 75%', once: true, onEnter: draw });
    // After the draw-in, only a slow translate with the scroll.
    gsap.fromTo(svg, { yPercent: 4 }, {
      yPercent: -8, ease: 'none',
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}
