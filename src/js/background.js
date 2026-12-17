import { gsap } from 'gsap';
import { reduced } from './smooth.js';

// Slow gold light drift plus a small, lerped pointer response. Grain stays static.
export function init() {
  if (reduced) return;
  const light = document.querySelector('.bg-light');
  if (!light) return;
  gsap.to(light, { xPercent: -3, yPercent: 2.5, duration: 12, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  gsap.to(light, { scale: 1.05, duration: 14, ease: 'sine.inOut', yoyo: true, repeat: -1 });

  if (!matchMedia('(pointer: fine)').matches) return;
  const xTo = gsap.quickTo(light, 'x', { duration: 1.8, ease: 'power3' });
  const yTo = gsap.quickTo(light, 'y', { duration: 1.8, ease: 'power3' });
  addEventListener('pointermove', e => {
    xTo((e.clientX / innerWidth - 0.5) * 80);   // max 40px each way
    yTo((e.clientY / innerHeight - 0.5) * 80);
  }, { passive: true });
}
