import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { reduced } from './smooth.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const all = (s, r = document) => gsap.utils.toArray(s, r);

const MASK_PAD = m => { m.style.paddingBottom = '.14em'; m.style.marginBottom = '-.14em'; };

// Shared reveal API (also used by values.js / sectors.js).
//   revealLines(el, opts)  headline lines rise out of a mask.
//   revealChars(el, opts)  lines are masked, characters rise with a slight 3D tilt (rotateX -40 -> 0).
// Both hide the element's contents, then play when it scrolls to `start` (default 'top 85%'), or at once
// with { immediate: true }. aria stays intact (SplitText aria:'auto'); the split is reverted when done.
// opts: { start, immediate, delay, stagger, duration, onDone }. Returns the paused/playing timeline, or null
// under reduced motion (nothing is hidden there). Call after fonts are ready so lines break where they will sit.
export function revealLines(el, opts = {}) { return reveal(el, 'lines', opts); }
export function revealChars(el, opts = {}) { return reveal(el, 'chars', opts); }

function reveal(el, kind, { start = 'top 85%', immediate = false, delay = 0, stagger, duration, onDone } = {}) {
  if (!el) return null;
  if (reduced) { el.style.visibility = 'visible'; return null; }
  const manual = kind === 'lines' ? all('.line > span', el) : [];
  let split = null;
  let targets = manual;
  if (!manual.length) {
    split = new SplitText(el, kind === 'chars'
      ? { type: 'lines,words,chars', mask: 'lines', linesClass: 'split-line', wordsClass: 'split-word', charsClass: 'split-char', aria: 'auto' }
      : { type: 'lines', mask: 'lines', linesClass: 'split-line', aria: 'auto' });
    split.masks.forEach(MASK_PAD);
    targets = kind === 'chars' ? split.chars : split.lines;
  }
  const chars = kind === 'chars';
  gsap.set(targets, chars
    ? { yPercent: 105, rotateX: -40, transformOrigin: '50% 100% -20px', transformPerspective: 700 }
    : { yPercent: 110, rotate: 2, transformOrigin: '0% 100%' });
  el.style.visibility = 'visible';
  const tl = gsap.timeline({
    paused: true, delay,
    onComplete: () => {
      split && split.revert();
      all('em[data-shimmer]', el).forEach(e => e.classList.add('shimmer'));
      onDone && onDone();
    },
  });
  tl.to(targets, chars
    ? { yPercent: 0, rotateX: 0, duration: duration || 1, ease: 'power4.out', stagger: stagger ?? 0.015 }
    : { yPercent: 0, rotate: 0, duration: duration || 0.9, ease: 'power4.out', stagger: stagger ?? 0.08 });
  if (immediate) tl.play();
  else ScrollTrigger.create({ trigger: el, start, once: true, onEnter: () => tl.play() });
  return tl;
}

function headlines() {
  const run = () => {
    all('[data-reveal="lines"]').forEach(el => revealLines(el));
    all('[data-reveal="chars"]').forEach(el => revealChars(el));
  };
  // Fonts first, so lines break where they will finally sit.
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(run);
}

// Section labels: the gold rule beside "01  About" draws in.
function labels() {
  all('.sec-label').forEach(l => {
    const rule = l.querySelector('.sec-rule');
    if (!rule) return;
    gsap.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'power3.inOut', scrollTrigger: { trigger: l, start: 'top 92%', once: true } });
  });
}

// Partner cards, stats: copy rises in after the frame wipes.
function rises() {
  all('.cards').forEach(list => {
    all('.card', list).forEach((card, i) => {
      gsap.fromTo(all('.card-tag, .h3, p', card), { opacity: 0, y: 22 }, {
        opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.09, delay: 0.25 + i * 0.05,
        scrollTrigger: { trigger: card, start: 'top 82%', once: true },
      });
    });
  });
  gsap.fromTo('.stat', { opacity: 0, y: 26 }, {
    opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.12,
    scrollTrigger: { trigger: '.stats', start: 'top 88%', once: true },
  });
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

// Frame wipe-in plus scrubbed image parallax. #values and #sectors media are owned by values.js / sectors.js.
function frames() {
  all('.media:not(.hero-media):not(.panel-media)').filter(f => !f.closest('#values, #sectors')).forEach(frame => {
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

export function init() {
  if (reduced) return;
  headlines();
  labels();
  rises();
  wordScrub();
  counters();
  frames();
}
