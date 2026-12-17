import { gsap } from 'gsap';
import { lenis, reduced } from './smooth.js';

// Kinetic type band: loops leftwards; scroll velocity speeds it up (capped at 3x).
// Reduced motion / no JS: CSS shows it static and wrapped.
export function init() {
  const band = document.querySelector('.band');
  const track = band && band.querySelector('.band-track');
  if (!track || reduced) return;
  let w = 0, x = 0, on = false, boost = 1, lastY = scrollY;
  const measure = () => { w = track.firstElementChild.getBoundingClientRect().width; };
  measure();
  addEventListener('resize', measure);
  document.fonts && document.fonts.ready.then(measure);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; }, { rootMargin: '200px 0px' }).observe(band);

  const BASE = 70; // px per second
  gsap.ticker.add((_, dt) => {
    if (!on || !w) return;
    const v = lenis ? Math.abs(lenis.velocity) : Math.abs(scrollY - lastY);
    lastY = scrollY;
    const target = Math.min(3, 1 + v / 14);
    boost += (target - boost) * 0.08;
    x -= (BASE * boost * dt) / 1000;
    if (x <= -w) x += w;
    track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
  });
}
