import { gsap } from 'gsap';
import { reduced } from './smooth.js';

// Ambient section backgrounds. Most of the motion is CSS (transform/opacity keyframes in ambient.css);
// this module adds the two things CSS cannot do: gold dust on a canvas (Values) and scroll + pointer parallax
// on the photo fragments (Partnerships), both from ONE gsap.ticker callback.
// - Every section gets an IntersectionObserver: off-screen it gets .amb-paused (CSS animations pause, the
//   ticker skips it). document.hidden also skips everything.
// - Layers are built lazily, as their section comes within a screen of the viewport.
// - Canvas DPR is capped at 1.5 and drawn at ~30fps. No layout reads per frame: section metrics are cached
//   on resize, scroll comes from window.scrollY, the pointer from a pointermove handler.
const DUST_COUNT = 22;
const layers = [];
let pointerX = 0, pointerY = 0, px = 0, py = 0;

function dust(host, section) {
  const canvas = document.createElement('canvas');
  host.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  let w = 0, h = 0;
  const size = () => { w = section.clientWidth; h = section.clientHeight; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); };
  size();
  if ('ResizeObserver' in window) new ResizeObserver(() => { size(); draw(0); }).observe(section);
  const ps = Array.from({ length: DUST_COUNT }, () => ({
    x: Math.random(), y: Math.random(), r: 1.2 + Math.random() * 2, a: 0.4 + Math.random() * 0.45,
    s: 0.006 + Math.random() * 0.012, ph: Math.random() * 6.28, sw: 0.004 + Math.random() * 0.01,
  }));
  function draw(t) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#C8A05A';
    for (const p of ps) {
      const x = (p.x + Math.sin(t * 0.25 + p.ph) * p.sw) * w;
      const y = p.y * h;
      ctx.globalAlpha = p.a * (0.7 + 0.3 * Math.sin(t * 0.8 + p.ph));
      ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  let acc = 0;
  const layer = {
    section, visible: false,
    update(t, dt) {
      acc += dt; if (acc < 0.033) return; acc = 0;
      for (const p of ps) { p.y -= p.s * 0.033; if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); } }
      draw(t);
    },
    resize: size,
  };
  draw(0);
  return layer;
}

function fragments(host, section) {
  const frags = [...host.querySelectorAll('.amb-frag')].map(el => ({ el, depth: +el.dataset.depth || 1, x: 0, y: 0 }));
  let top = 0, h = 0, vh = innerHeight;
  const measure = () => { const r = section.getBoundingClientRect(); top = r.top + scrollY; h = r.height; vh = innerHeight; };
  measure();
  return {
    section, visible: false, resize: measure,
    update() {
      const mid = scrollY + vh / 2 - (top + h / 2);       // 0 when the section is centred in the viewport
      for (const f of frags) {
        const ty = -mid * 0.12 * f.depth + py * 10 * f.depth;
        const tx = px * 16 * f.depth;
        if (Math.abs(ty - f.y) < 0.15 && Math.abs(tx - f.x) < 0.15) continue;
        f.x = tx; f.y = ty;
        f.el.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0)`;
      }
    },
  };
}

export function init() {
  const sections = [...document.querySelectorAll('.values, .sectors-section, .partnerships, .contact, .footer')];
  if (!sections.length) return;

  // Reduced motion: layers stay as static pictures (CSS stops every animation); dust is drawn once.
  const motion = !reduced;

  const build = section => {
    if (section.dataset.ambBuilt) return;
    section.dataset.ambBuilt = '1';
    let layer = null;
    if (section.classList.contains('values')) {
      const host = section.querySelector('.amb-dust');
      if (host) layer = dust(host, section);
    } else if (section.classList.contains('partnerships')) {
      const host = section.querySelector('.amb-partners');
      if (host && motion) layer = fragments(host, section);
    }
    if (!layer) return;
    layer.visible = section.__ambVisible || false;
    layers.push(layer);
    if (!motion && layer.update) { /* static single frame already drawn */ }
  };

  const vis = new IntersectionObserver(entries => {
    entries.forEach(en => {
      const s = en.target;
      s.__ambVisible = en.isIntersecting;
      s.classList.toggle('amb-paused', !en.isIntersecting);
      layers.forEach(l => { if (l.section === s) l.visible = en.isIntersecting; });
    });
  }, { rootMargin: '40% 0px 40% 0px' });
  sections.forEach(s => { s.classList.add('amb-paused'); vis.observe(s); });

  const near = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { near.unobserve(en.target); build(en.target); } });
  }, { rootMargin: '100% 0px 100% 0px' });
  sections.forEach(s => near.observe(s));

  if (!motion) return;

  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    pointerX = e.clientX / innerWidth - 0.5; pointerY = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  let resizeT;
  addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => layers.forEach(l => l.resize && l.resize()), 200); });
  addEventListener('load', () => layers.forEach(l => l.resize && l.resize()));

  let last = 0;
  gsap.ticker.add(time => {
    if (document.hidden) return;
    const dt = Math.min(time - last, 0.1); last = time;
    px += (pointerX - px) * 0.06; py += (pointerY - py) * 0.06;
    for (const l of layers) if (l.visible && !l.section.__ambHold) l.update(time, dt);
  });
}
