import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced } from './smooth.js';

gsap.registerPlugin(ScrollTrigger);

// The wall and the entrance are CSS. This adds what CSS can't: start the entrance when the section scrolls in,
// pause every loop while it is off-screen, a small scroll drift on the wall and pointer parallax.
export function init() {
  const root = document.querySelector('#about');
  const wall = root && root.querySelector('.about-wall');
  const plane = root && root.querySelector('.wall-plane');
  if (!root || !plane) return;
  let inView = false;

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; root.classList.toggle('is-off', !inView); }, { rootMargin: '10% 0px' }).observe(root);
    if (!reduced) {
      const go = new IntersectionObserver(([e]) => { if (e.isIntersecting) { go.disconnect(); root.classList.add('about-go'); } }, { rootMargin: '0px 0px -30% 0px' });
      go.observe(root);
    }
  } else root.classList.add('about-go');
  if (reduced) return;
  root.classList.add('is-off'); // paused until the observer reports it near

  const p = { rx: 0, ry: 0, rs: 0 };
  const apply = () => {
    plane.style.setProperty('--rx', p.rx.toFixed(3) + 'deg');
    plane.style.setProperty('--ry', p.ry.toFixed(3) + 'deg');
    plane.style.setProperty('--rs', p.rs.toFixed(3) + 'deg');
  };
  const area = { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true };
  gsap.fromTo(wall, { scale: 1 }, { scale: 1.05, ease: 'none', scrollTrigger: area });
  gsap.fromTo(p, { rs: 0 }, { rs: 3, ease: 'none', onUpdate: apply, scrollTrigger: area });

  if (matchMedia('(pointer: fine)').matches) {
    const rx = gsap.quickTo(p, 'rx', { duration: 1.4, ease: 'power3', onUpdate: apply });
    const ry = gsap.quickTo(p, 'ry', { duration: 1.4, ease: 'power3', onUpdate: apply });
    addEventListener('pointermove', e => {
      if (!inView) return;
      rx(-(e.clientY / innerHeight * 2 - 1) * 2);
      ry((e.clientX / innerWidth * 2 - 1) * 2);
    }, { passive: true });
  }
}
