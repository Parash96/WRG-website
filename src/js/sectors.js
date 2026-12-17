import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { lenis, reduced } from './smooth.js';

gsap.registerPlugin(ScrollTrigger);

const DESK = '(min-width: 821px) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
const STACK = '(prefers-reduced-motion: no-preference) and (not ((min-width: 821px) and (pointer: fine)))';
const pad = n => String(n).padStart(2, '0');

export function init() {
  const sectors = document.querySelector('[data-sectors]');
  if (!sectors || reduced) return;
  const track = sectors.querySelector('.sectors-track');
  const panels = gsap.utils.toArray('.panel', sectors);
  const mm = gsap.matchMedia();

  // Showpiece: pinned horizontal sectors (desktop, fine pointer).
  mm.add(DESK, () => {
    // Sticky runway instead of a pin: no pin-spacer, so no layout shift when the section enters or leaves.
    const runway = document.createElement('div');
    runway.className = 'sectors-runway';
    sectors.parentNode.insertBefore(runway, sectors);
    runway.appendChild(sectors);
    sectors.classList.add('is-horizontal');
    panels.forEach(p => { const img = p.querySelector('img'); if (!img) return; img.loading = 'eager'; p.querySelector('.media').classList.add('is-par'); });

    const bar = document.createElement('div');
    bar.className = 'sectors-progress';
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<span class="sectors-progress-bar"><span class="sectors-progress-fill"></span></span><span class="sectors-progress-count"></span>';
    sectors.appendChild(bar);
    const fill = bar.querySelector('.sectors-progress-fill');
    const count = bar.querySelector('.sectors-progress-count');
    let shown = 0;
    const setCount = i => { if (i !== shown) { shown = i; count.textContent = `${pad(i + 1)} / ${pad(panels.length)}`; } };
    setCount(0);

    const dist = () => track.scrollWidth - innerWidth;
    const LEN = 0.65; // scroll length as a share of the track distance
    const size = () => runway.style.setProperty('--run', Math.round(dist() * LEN) + 'px');
    size();
    ScrollTrigger.addEventListener('refreshInit', size);
    const move = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: runway, start: 'top top', end: 'bottom bottom', scrub: 0.6,
        invalidateOnRefresh: true, refreshPriority: 1,
        onUpdate: self => {
          gsap.set(fill, { scaleX: self.progress });
          setCount(Math.round(self.progress * (panels.length - 1)));
        },
      },
    });
    const st = move.scrollTrigger;

    panels.forEach(p => {
      const img = p.querySelector('.media img');
      if (!img) return; // typographic panels have no photo to drift
      gsap.fromTo(img, { xPercent: -6 }, {
        xPercent: 6, ease: 'none',
        scrollTrigger: { trigger: p, containerAnimation: move, start: 'left right', end: 'right left', scrub: true },
      });
    });

    // Keyboard focus into a panel: keep the track in place, scroll the page to the panel instead.
    const lock = () => { sectors.scrollLeft = 0; };
    const onFocus = e => {
      const p = e.target.closest('.panel');
      if (!p) return;
      const frac = Math.min(1, Math.max(0, (p.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft)) / dist()));
      const y = st.start + frac * (st.end - st.start);
      lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y);
    };
    sectors.addEventListener('scroll', lock);
    sectors.addEventListener('focusin', onFocus);

    return () => {
      ScrollTrigger.removeEventListener('refreshInit', size);
      sectors.removeEventListener('scroll', lock);
      sectors.removeEventListener('focusin', onFocus);
      bar.remove();
      panels.forEach(p => p.querySelector('.media').classList.remove('is-par'));
      sectors.classList.remove('is-horizontal');
      runway.parentNode.insertBefore(sectors, runway);
      runway.remove();
    };
  });

  // Mobile, touch and narrow: vertical stack with the same quiet frame reveals.
  mm.add(STACK, () => {
    panels.forEach(p => {
      const frame = p.querySelector('.media'), img = frame.querySelector('img');
      gsap.to(frame, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power4.inOut', scrollTrigger: { trigger: frame, start: 'top 85%', once: true } });
      if (!img) return;
      frame.classList.add('is-par');
      gsap.fromTo(img, { scale: 1.15 }, { scale: 1, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: frame, start: 'top 85%', once: true } });
      gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    return () => panels.forEach(p => p.querySelector('.media').classList.remove('is-par'));
  });
}
