import { gsap } from 'gsap';
import { lenis, reduced } from './smooth.js';

const KEY = 'wrg-intro';

// Resolves when the overlay starts to wipe away (hero entrance begins there), or at once if no intro.
export function init() {
  const root = document.documentElement;
  const el = document.getElementById('intro');
  const pending = !reduced && el && root.classList.contains('intro-pending') && window.scrollY < 40;
  const done = () => { root.classList.remove('intro-pending'); if (el) el.hidden = true; };
  try { sessionStorage.setItem(KEY, '1'); } catch (e) { /* private mode */ }
  if (!pending) { done(); return Promise.resolve(); }

  lenis && lenis.stop();
  el.hidden = false;
  return new Promise(resolve => {
    const $ = s => el.querySelector(s);
    const peaks = [$('#peak-1'), $('#peak-2')];
    gsap.set($('#sun'), { y: 150, opacity: 0, svgOrigin: '421 409' });
    gsap.set(peaks, { y: 330 });
    gsap.set(['#shard-1', '#shard-2'].map($), { opacity: 0 });
    gsap.set(['#word-white', '#word-rock-group'].map($), { opacity: 0, y: 6 });
    $('.intro-logo').style.visibility = 'visible';

    const tl = gsap.timeline({ onComplete() { done(); lenis && lenis.start(); } });
    tl.to($('#sun'), { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }, 0)
      .to(peaks, { y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.07 }, 0.05)
      .to(['#shard-1', '#shard-2'].map($), { opacity: 1, duration: 0.3, stagger: 0.05 }, 0.5)
      .to(['#word-white', '#word-rock-group'].map($), { opacity: 1, y: 0, duration: 0.4, stagger: 0.06, ease: 'power2.out' }, 0.3)
      .call(resolve, null, 0.78)
      .fromTo(el, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.45, ease: 'power3.inOut' }, 0.78);
  });
}
