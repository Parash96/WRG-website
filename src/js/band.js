import { gsap } from 'gsap';
import { lenis, reduced } from './smooth.js';

// Picture drum (replaces the old word band; the export name stays `init` so main.js is untouched).
// A belt of photographs on a slowly turning 3D cylinder. Per frame only the belt transform and the
// visible face's opacity are written. Reduced motion / no JS: CSS shows a static wrapped row.
const TAU = Math.PI * 2;
const BASE = 3.4 * Math.PI / 180;      // rad/s, ~3.4 deg/s
const TILT = -7;                       // deg, far side rises
const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const ease = t => 1 - Math.pow(1 - t, 3);
const easeIO = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Handle for the ring section (ring.js): turn a photo to the front, slow the spin, read the live state.
export const drumApi = { ready: false, turnTo() {}, setRate() {} };

export function init() {
  const root = document.querySelector('.drum');
  if (!root || reduced || !document.documentElement.classList.contains('js')) return;
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); build(root); } }, { rootMargin: '50% 0px' });
  io.observe(root);
}

function build(root) {
  const stage = root.querySelector('.drum-stage');
  const belt = root.querySelector('.drum-belt');
  const cards = [...belt.children];
  if (!stage || !cards.length) return;

  // Every card is two-sided: the photo faces out, a copy faces in, so the far side reads upright.
  const faces = cards.map(card => {
    const front = card.querySelector('img');
    const back = document.createElement('div');
    back.className = 'drum-back';
    back.style.backgroundImage = `url("${front.currentSrc || front.src}")`;
    card.appendChild(back);
    return { front, back, fo: 1, bo: 1, pe: true };
  });
  const N = cards.length;
  let R = 800, C = 0, arc = new Float32Array(N), ang = new Float32Array(N), fine = matchMedia('(pointer:fine)').matches;

  const measure = () => {
    const gap = parseFloat(getComputedStyle(root).getPropertyValue('--gap')) || 16;
    let s = 0;
    const ws = cards.map(c => c.offsetWidth + gap);
    C = ws.reduce((a, b) => a + b, 0);
    ws.forEach((w, i) => { arc[i] = s + w / 2 - C / 2; s += w; });
    R = C / TAU;
    for (let i = 0; i < N; i++) ang[i] = arc[i] / R;
  };
  measure();

  // state
  let mode = 0;              // 0 waiting, 1 curling, 2 running
  let yaw = 0, boost = 1, dragV = 0, dragging = false, lastX = 0, rate = 1, turning = null;
  const T = { v: 0 };
  let px = 0, py = 0, nx = 0, ny = 0, hover = false;
  let visible = false;
  const E = { glide: 0, curl: 0 };

  const opacityFor = c => 0.26 + 0.74 * smooth(-0.15, 0.72, c);
  const setOpacity = (i, phi) => {
    const c = Math.cos(phi), o = opacityFor(c), f = faces[i];
    // only the front hemisphere takes clicks, so a click never lands on a card seen through the drum
    const pe = c > 0.34;
    if (pe !== f.pe) { f.pe = pe; cards[i].style.pointerEvents = pe ? '' : 'none'; }
    if (c >= 0) { if (Math.abs(o - f.fo) > .008) { f.front.style.opacity = o.toFixed(3); f.fo = o; } }
    else if (Math.abs(o - f.bo) > .008) { f.back.style.opacity = o.toFixed(3); f.bo = o; }
  };

  // Mode 1: bend a flat line (arc length s) into a circle of radius R/u as u goes 0 -> 1.
  const renderCurl = () => {
    const g = ease(E.glide), cu = easeIO(E.curl);
    const k = Math.max(cu, 1e-4) / R;
    const shift = (1 - g) * C * 0.26 + (1 - cu) * C * 0.06;
    for (let i = 0; i < N; i++) {
      let s = arc[i] + shift;
      s = ((s + C / 2) % C + C) % C - C / 2;
      const th = s * k;
      const x = Math.sin(th) / k, z = (Math.cos(th) - 1) / k;
      cards[i].style.transform = `translate3d(${x.toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${th.toFixed(4)}rad)`;
      setOpacity(i, th);
    }
    belt.style.transform = `rotateX(${(TILT * cu).toFixed(2)}deg)`;
  };

  // Mode 2: cards fixed on the cylinder; the belt turns.
  const settle = () => {
    for (let i = 0; i < N; i++) {
      cards[i].style.transform = `translate3d(${(R * Math.sin(ang[i])).toFixed(1)}px,0,${(R * Math.cos(ang[i])).toFixed(1)}px) rotateY(${ang[i].toFixed(4)}rad)`;
    }
    mode = 2;
    renderRun();
  };
  const renderRun = () => {
    belt.style.transform = `rotateX(${(TILT + ny).toFixed(2)}deg) translateZ(${(-R).toFixed(1)}px) rotateY(${(yaw + nx * Math.PI / 180).toFixed(5)}rad)`;
    for (let i = 0; i < N; i++) setOpacity(i, ang[i] + yaw);
  };

  // --- visibility / pause
  // Off-screen the stage is visibility:hidden, so its ~90 composited layers (cards, backs, photos) are released.
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; stage.classList.toggle('is-off', !visible); }, { rootMargin: '120px 0px' }).observe(stage);

  // --- pointer: gentle nudge (fine pointers) and touch drag with inertia
  if (fine) {
    stage.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
    stage.addEventListener('pointerleave', () => { hover = false; });
    stage.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = stage.getBoundingClientRect();
      px = ((e.clientX - r.left) / r.width - .5) * 2;
      py = ((e.clientY - r.top) / r.height - .5) * 2;
    }, { passive: true });
  }
  stage.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    dragging = true; lastX = e.clientX; dragV = 0;
    if (turning) { turning.kill(); turning = null; }
  });
  addEventListener('pointermove', e => {
    if (!dragging || mode !== 2) return;
    const d = (e.clientX - lastX) / (R * 0.9);
    lastX = e.clientX;
    yaw += d; dragV = d * 60;
  }, { passive: true });
  const endDrag = () => { dragging = false; };
  addEventListener('pointerup', endDrag); addEventListener('pointercancel', endDrag);

  let rt;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => { measure(); if (mode === 2) settle(); else if (mode === 1) renderCurl(); }, 150);
  });

  // --- the one loop
  gsap.ticker.add((_, dtms) => {
    if (mode === 0 || !visible || document.hidden) return;
    const dt = Math.min(dtms / 1000, 0.05);
    if (mode === 1) { renderCurl(); return; }
    if (turning && turning.isActive()) { renderRun(); return; }
    const v = lenis ? Math.abs(lenis.velocity) : 0;
    const target = Math.min(3, 1 + v / 14);
    boost += (target - boost) * (1 - Math.exp(-dt / (target > boost ? 0.12 : 0.4)));
    if (!dragging) dragV *= Math.exp(-dt * 2.6);
    yaw += dragging ? 0 : -BASE * boost * rate * dt + dragV * dt;
    if (dragging) dragV *= 0.9;
    const a = 1 - Math.exp(-dt / 0.18);
    nx += ((hover ? px * 4 : 0) - nx) * a;
    ny += ((hover ? py * 4 : 0) - ny) * a;
    renderRun();
  });

  drumApi.ready = true;
  drumApi.setRate = r => { rate = r; };
  drumApi.turnTo = (i, dur = 1.1) => {
    if (mode !== 2 || !(i >= 0 && i < N)) return;
    let tgt = -ang[i];
    tgt += Math.round((yaw - tgt) / TAU) * TAU;       // shortest way round
    if (turning) turning.kill();
    T.v = yaw;
    turning = gsap.to(T, { v: tgt, duration: dur, ease: 'power3.inOut', onUpdate: () => { yaw = T.v; } });
  };

  // --- entrance: once, when the drum is on screen
  const arm = () => { mode = 1; renderCurl(); };
  arm();
  const play = () => {
    stage.classList.add('is-live');
    visible = true;
    gsap.timeline({ onComplete: settle })
      .to(E, { glide: 1, duration: 1.3, ease: 'none' }, 0)
      .to(E, { curl: 1, duration: 1.9, ease: 'none' }, 0.9);
  };
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); play(); } }, { threshold: 0.35 }).observe(stage);
}
