// Motion for a sector page: masked line reveals for headings, scroll-lit paragraphs, image clip-wipes,
// stat counters and a staggered rise for cards. Nothing is hidden under reduced motion or without JS.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { reduced } from './smooth.js';
import { revealLines } from './reveals.js';

gsap.registerPlugin(ScrollTrigger, SplitText);
const all = (s, r = document) => gsap.utils.toArray(s, r);

function headings() {
  all('[data-reveal="lines"]').forEach(el => {
    const hero = !!el.closest('.sp-hero');
    revealLines(el, hero ? { immediate: true, delay: 0.55, stagger: 0.12, duration: 1.1 } : {});
  });
  all('.sec-label').forEach(l => {
    const rule = l.querySelector('.sec-rule');
    if (rule) gsap.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'power3.inOut', scrollTrigger: { trigger: l, start: 'top 92%', once: true } });
  });
}

// Paragraphs light up word by word as they cross the middle of the screen (floor .62 keeps contrast at 4.5:1).
function lit() {
  all('.sp-lit').forEach(p => {
    const split = new SplitText(p, { type: 'words', wordsClass: 'w', aria: 'none' });
    gsap.set(split.words, { opacity: 0.62 });
    gsap.to(split.words, {
      opacity: 1, ease: 'none', stagger: 0.12,
      scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 55%', scrub: 0.6 },
    });
  });
}

function counters() {
  all('.cnt').forEach(el => {
    const to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || '0', 10);
    const o = { v: 0 };
    const out = el.querySelector('.cnt-v') || el;
    out.textContent = (0).toFixed(dec);
    gsap.to(o, {
      v: to, duration: 1.8, ease: 'power2.out',
      onUpdate: () => { out.textContent = o.v.toFixed(dec); },
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });
  const stats = document.querySelector('.sp-stats');
  if (stats) gsap.from(all('.sp-stat', stats), { opacity: 0, y: 26, duration: 0.9, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: stats, start: 'top 88%', once: true } });
}

function rises() {
  all('.sp-cards').forEach(list => {
    gsap.from(all('.sp-card', list), { opacity: 0, y: 30, duration: 0.9, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: list, start: 'top 85%', once: true } });
  });
  all('.sp-brands').forEach(list => {
    gsap.from(all('.sp-brand', list), { opacity: 0, y: 18, duration: 0.8, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: list, start: 'top 90%', once: true } });
  });
}

// Image clip-wipe plus a slow parallax inside the frame (transform only).
function frames() {
  all('main .media').filter(f => !f.classList.contains('sp-pager-thumb')).forEach(frame => {
    const img = frame.querySelector('img');
    const hero = frame.classList.contains('sp-hero-media');
    frame.classList.add('is-par');
    const trig = { trigger: frame, start: 'top 88%', once: true };
    gsap.to(frame, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power4.inOut', delay: hero ? 0.35 : 0, scrollTrigger: hero ? undefined : trig });
    gsap.fromTo(img, { scale: 1.14 }, { scale: 1, duration: 1.5, ease: 'power3.out', delay: hero ? 0.35 : 0, scrollTrigger: hero ? undefined : trig });
    gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

export function init() {
  if (reduced) return;
  const run = () => { headings(); lit(); counters(); rises(); frames(); ScrollTrigger.refresh(); };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(run);
  addEventListener('load', () => ScrollTrigger.refresh());
}
