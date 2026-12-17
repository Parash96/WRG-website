import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced } from './smooth.js';

const q = s => document.querySelector(s);

// Sets hidden start states (CSS keeps everything hidden until this runs), then exposes play().
export function init() {
  if (reduced) return { play() {} };
  const rich = matchMedia('(min-width: 821px) and (pointer: fine)').matches;
  const spans = gsap.utils.toArray('.hero-title .line > span');
  const img = q('.hero-media img');
  q('.hero-media').classList.add('is-par');
  gsap.set(spans, { yPercent: 110, rotate: 2, transformOrigin: '0% 100%' });
  q('.hero-title').style.visibility = 'visible';
  gsap.set(img, { scale: 1.18 });

  // Scroll: image drifts inside its frame, headline drifts up and fades.
  const area = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
  gsap.fromTo(img, { yPercent: 0 }, { yPercent: 7, ease: 'none', scrollTrigger: area });
  gsap.to('.hero-copy', { yPercent: -6, opacity: 0.2, ease: 'none', scrollTrigger: { ...area, end: 'bottom 20%' } });

  return {
    play() {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      tl.to('.hero-media', { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power3.inOut' }, 0)
        .to(img, { scale: 1, duration: 1.6, ease: 'power3.out' }, 0)
        .to(spans, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.08 }, 0.2);
      if (!rich) return tl;
      tl.fromTo('.hero .eyebrow', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, 0.1)
        .fromTo('.hero-lede', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }, 0.5)
        .fromTo('.scroll-cue', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, 0.7);
      return tl;
    },
  };
}
