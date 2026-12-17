import { gsap } from 'gsap';
import { reduced } from './smooth.js';

// Contact button: a small pull toward the pointer (max 10px), elastic return. Fine pointers only.
export function init() {
  const btn = document.querySelector('.contact .btn');
  if (!btn || reduced || !matchMedia('(pointer: fine)').matches) return;
  btn.classList.add('is-magnetic');
  const xTo = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3' });
  const yTo = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3' });
  btn.addEventListener('pointermove', e => {
    const r = btn.getBoundingClientRect();
    xTo(gsap.utils.clamp(-10, 10, (e.clientX - r.left - r.width / 2) * 0.2));
    yTo(gsap.utils.clamp(-10, 10, (e.clientY - r.top - r.height / 2) * 0.3) - 2);
  });
  btn.addEventListener('pointerleave', () => {
    gsap.to(btn, { x: 0, y: 0, duration: 1.1, ease: 'elastic.out(1, 0.4)', overwrite: true });
  });
}
