// Motion for a sector page: masked line reveals for headings, scroll-lit paragraphs, image clip-wipes,
// stat counters and a staggered rise for cards. Nothing is hidden under reduced motion or without JS.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { reduced } from './smooth.js';
import { revealLines, revealChars } from './reveals.js';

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
  all('.sp-brands').forEach(list => {
    gsap.from(all('.sp-brand', list), { opacity: 0, y: 18, duration: 0.8, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: list, start: 'top 90%', once: true } });
  });
  all('.co-strip-item').forEach((el, i) => {
    gsap.from(el, { opacity: 0, y: 40, duration: 1, ease: 'power3.out', delay: i * 0.08, scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
  });
}

// Company blocks: each one moves its own way (data-motion). Starting states for the clip-wipes live in CSS under .js,
// the rest is set here; nothing runs under reduced motion, so everything is simply visible.
const OPEN = 'inset(0% 0% 0% 0%)';
function companies() {
  all('.co').forEach(co => {
    const m = co.dataset.motion;
    const media = co.querySelector('.co-media');
    const imgs = all('.co-media img', co);
    const body = co.querySelector('.co-body');
    const trig = { trigger: co, start: 'top 78%', once: true };
    const rest = all(':scope > *:not(.co-name):not(.co-figure)', body);
    const settleBody = (d = 0.15) => gsap.from(rest, { opacity: 0, y: 26, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: d, scrollTrigger: trig });
    if (m === 'wipe-left' || m === 'wipe-up') {
      gsap.to(media, { clipPath: OPEN, duration: 1.3, ease: 'power4.inOut', scrollTrigger: trig });
      gsap.fromTo(imgs, { scale: 1.15 }, { scale: 1, duration: 1.6, ease: 'power3.out', scrollTrigger: trig });
      gsap.from(body, { x: m === 'wipe-left' ? 40 : 0, y: m === 'wipe-up' ? 40 : 0, opacity: 0, duration: 1, ease: 'power3.out', delay: 0.2, scrollTrigger: trig });
    } else if (m === 'mask-scale') {
      gsap.to(media, { clipPath: OPEN, duration: 1.5, ease: 'power3.inOut', scrollTrigger: trig });
      gsap.fromTo(imgs, { scale: 1.3 }, { scale: 1, duration: 1.8, ease: 'power3.out', scrollTrigger: trig });
      settleBody(0.3);
    } else if (m === 'parallax') {
      const figs = all('.co-img', co);
      figs.forEach((f, i) => {
        gsap.from(f, { opacity: 0, y: 50 + i * 40, duration: 1.1, ease: 'power3.out', delay: i * 0.18, scrollTrigger: trig });
        gsap.fromTo(f, { yPercent: i ? 8 : -3 }, { yPercent: i ? -12 : 3, ease: 'none', scrollTrigger: { trigger: co, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      settleBody(0.1);
    } else if (m === 'counter') {
      const num = co.querySelector('.co-num, .co-figure');
      if (num) gsap.from(num, { opacity: 0, scale: 0.94, y: 20, duration: 1, ease: 'power3.out', scrollTrigger: trig });
      if (media && !media.classList.contains('co-media--num')) gsap.from(media, { opacity: 0, y: 36, duration: 1.1, ease: 'power3.out', scrollTrigger: trig });
      settleBody(0.1);
    } else if (m === 'split-title') {
      const name = co.querySelector('.co-name');
      revealChars(name, { start: 'top 82%', stagger: 0.025, duration: 1 });
      if (media) gsap.from(media, { opacity: 0, y: 30, duration: 1, ease: 'power3.out', delay: 0.2, scrollTrigger: trig });
      settleBody(0.35);
    }
  });
  const ctx = document.querySelector('.co-ctx');
  if (ctx) {
    const t = { trigger: ctx, start: 'top 80%', once: true };
    gsap.to(ctx, { clipPath: OPEN, duration: 1.5, ease: 'power3.inOut', scrollTrigger: t });
    gsap.fromTo(ctx.querySelector('img'), { scale: 1.25 }, { scale: 1, duration: 1.9, ease: 'power3.out', scrollTrigger: t });
    gsap.fromTo(ctx.querySelector('img'), { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: ctx, start: 'top bottom', end: 'bottom top', scrub: true } });
  }
  // Healthcare: five hospital areas swap one image stage while the block is pinned (desktop only; a plain list elsewhere).
  const swap = document.querySelector('[data-swap]');
  if (swap) {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 821px) and (pointer: fine)', () => {
      const steps = all('[data-step]', swap);
      swap.classList.add('is-swap');
      const set = i => steps.forEach((st, j) => st.classList.toggle('is-active', j === i));
      set(0);
      const st = ScrollTrigger.create({
        trigger: swap, start: 'top 12%', end: () => '+=' + steps.length * 0.5 * innerHeight, pin: true, pinSpacing: true, anticipatePin: 1,
        onUpdate: self => set(Math.min(steps.length - 1, Math.floor(self.progress * steps.length))),
      });
      return () => { st.kill(); swap.classList.remove('is-swap'); steps.forEach((x, j) => x.classList.toggle('is-active', j === 0)); };
    });
  }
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
  const run = () => { headings(); lit(); counters(); rises(); frames(); companies(); ScrollTrigger.refresh(); };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(run);
  addEventListener('load', () => ScrollTrigger.refresh());
}
