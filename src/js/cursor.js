import { gsap } from 'gsap';
import { reduced } from './smooth.js';

// Custom cursor (fine pointers, desktop widths, no reduced motion): the native cursor stays; a small
// ink dot and a gold ring that lerps behind it are layered on top. Over links and images the ring grows.
// Contract: any element with data-cursor="View" (or "Drag") makes the ring grow and show that label.
const TEXT = '.value-body, .ring-detail, .about-lead, .lede, .hero-lede, .stat-label, .card p, .contact-info';

export function init() {
  if (reduced || !matchMedia('(min-width: 821px) and (hover: hover) and (pointer: fine)').matches) return;
  const dot = document.createElement('div');
  const ring = document.createElement('div');
  const label = document.createElement('span');
  dot.className = 'cursor-dot';
  ring.className = 'cursor-ring';
  label.className = 'cursor-label';
  ring.appendChild(label);
  [dot, ring].forEach(e => { e.setAttribute('aria-hidden', 'true'); document.body.appendChild(e); });
  gsap.set([dot, ring], { xPercent: -50, yPercent: -50, x: -100, y: -100 });
  const dx = gsap.quickTo(dot, 'x', { duration: 0.1, ease: 'power3' });
  const dy = gsap.quickTo(dot, 'y', { duration: 0.1, ease: 'power3' });
  const rx = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3' });
  const ry = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3' });
  const root = document.documentElement;
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    root.classList.add('has-cursor');
    dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
  }, { passive: true });
  document.addEventListener('pointerleave', () => root.classList.remove('has-cursor'));
  document.addEventListener('pointerover', e => {
    const el = e.target.closest ? e.target : e.target.parentElement;
    const t = el && el.closest('[data-cursor], a, button, .media--hover, .arch');
    // Over reading text the ring shrinks to the dot, so it never sits on the words. Links and cues win.
    const inText = !t && el && el.closest(TEXT);
    const text = t && t.dataset ? t.dataset.cursor : '';
    label.textContent = text || '';
    ring.classList.toggle('is-label', !!text);
    ring.classList.toggle('is-hover', !!t && !text);
    ring.classList.toggle('is-dot', !!inText);
  });
  addEventListener('pointerdown', () => ring.classList.add('is-down'));
  addEventListener('pointerup', () => ring.classList.remove('is-down'));
}
