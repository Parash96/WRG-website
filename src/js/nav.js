import { reduced } from './smooth.js';

// Scroll progress hairline, and a nav that tucks away when scrolling down and returns on the way up.
// The nav never hides while it holds focus or the mobile menu is open; reduced motion keeps it put.
export function init() {
  const bar = document.querySelector('.progress i');
  const nav = document.querySelector('.nav');
  let last = scrollY, ticking = false;
  const update = () => {
    ticking = false;
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max).toFixed(4) : 0})`;
    if (nav && !reduced) {
      const dy = y - last;
      const lock = nav.matches(':focus-within') || document.documentElement.classList.contains('menu-open');
      if (lock || y < 240 || dy < -3) nav.classList.remove('is-hidden');
      else if (dy > 6) nav.classList.add('is-hidden');
    }
    if (Math.abs(y - last) > 3) last = y;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  if (nav) nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));
  update();
}
