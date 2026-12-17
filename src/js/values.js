// Values section motion (owned by T8). Called from main.js after initReveals.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced } from './smooth.js';

gsap.registerPlugin(ScrollTrigger);
const all = (sel, root = document) => [...root.querySelectorAll(sel)];

function values() {
  all('.value').forEach(v => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: v, start: 'top 85%', once: true } });
    tl.to(all('.rule', v), { scaleX: 1, duration: 1.2, ease: 'power3.inOut' }, 0)
      .fromTo(all('.value-no, .value-body', v), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1 }, 0.15);
  });
}


function valuesMedia() {
  all('#values .media').forEach(frame => {
    const img = frame.querySelector('img');
    if (!img) return;
    gsap.to(frame, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power4.inOut', scrollTrigger: { trigger: frame, start: 'top 85%', once: true } });
    gsap.fromTo(img, { scale: 1.15 }, { scale: 1, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: frame, start: 'top 85%', once: true } });
  });
}

export function init() {
  if (reduced) return;
  values();
  valuesMedia();
}
