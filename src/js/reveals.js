import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { reduced } from './smooth.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const all = (s, r = document) => gsap.utils.toArray(s, r);

function lineReveals() {
  const targets = all('[data-reveal="lines"]');
  const run = () => targets.forEach(el => {
    const manual = all('.line > span', el);
    let lines = manual, split = null;
    if (!manual.length) {
      split = new SplitText(el, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
      split.masks.forEach(m => { m.style.paddingBottom = '.14em'; m.style.marginBottom = '-.14em'; });
      lines = split.lines;
    }
    gsap.set(lines, { yPercent: 110, rotate: 2, transformOrigin: '0% 100%' });
    el.style.visibility = 'visible';
    ScrollTrigger.create({
      trigger: el, start: 'top 85%', once: true,
      onEnter: () => gsap.to(lines, {
        yPercent: 0, rotate: 0, duration: 0.9, ease: 'power4.out', stagger: 0.08,
        onComplete: () => split && split.revert(),
      }),
    });
  });
  // Fonts first, so lines break where they will finally sit.
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(run);
}

function wordScrub() {
  all('[data-scrub]').forEach(p => {
    gsap.to(all('.w', p), {
      opacity: 1, ease: 'none', stagger: 0.1,
      scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 50%', scrub: 0.6 },
    });
  });
}

function counters() {
  all('.num[data-to]').forEach(el => {
    const to = parseFloat(el.dataset.to);
    const o = { v: 0 };
    el.textContent = '0';
    gsap.to(o, {
      v: to, duration: 1.6, ease: 'power2.out',
      onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString('en-US'); },
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });
}

// Frame wipe-in plus scrubbed image parallax. Sector panels are handled in sectors.js.
function frames() {
  all('.media:not(.hero-media):not(.panel-media)').forEach(frame => {
    const img = frame.querySelector('img');
    frame.classList.add('is-par');
    gsap.to(frame, {
      clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power4.inOut',
      scrollTrigger: { trigger: frame, start: 'top 85%', once: true },
    });
    gsap.fromTo(img, { scale: 1.15 }, {
      scale: 1, duration: 1.4, ease: 'power3.out',
      scrollTrigger: { trigger: frame, start: 'top 85%', once: true },
    });
    gsap.fromTo(img, { yPercent: -6 }, {
      yPercent: 6, ease: 'none',
      scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}

function values() {
  all('.value').forEach(v => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: v, start: 'top 85%', once: true } });
    tl.to(all('.rule', v), { scaleX: 1, duration: 1.2, ease: 'power3.inOut' }, 0)
      .fromTo(all('.value-no, .value-body', v), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1 }, 0.15);
  });
}

export function init() {
  if (reduced) return;
  lineReveals();
  wordScrub();
  counters();
  frames();
  values();
}
