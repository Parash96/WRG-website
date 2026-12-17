// Values: animated accordion plus an arch image that pans and zooms per open value.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { reduced } from './smooth.js';

gsap.registerPlugin(ScrollTrigger, SplitText);
const all = (sel, root = document) => [...root.querySelectorAll(sel)];

// One focal state per value: scale plus x/y offset from centre (xPercent is of the image width). Transforms only.
const FOCI = [
  { s: 1.15, x: 0, y: 0 },
  { s: 1.35, x: -12, y: -4 },
  { s: 1.2, x: 12, y: 3 },
  { s: 1.45, x: -5, y: -6 },
  { s: 1.25, x: -20, y: 4 },
  { s: 1.4, x: 15, y: -3 },
];

export function init() {
  const root = document.querySelector('#values');
  if (!root || reduced) return;
  const items = all('.value', root);
  if (!items.length) return;
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();

  const rows = items.map((li, i) => ({
    li, i,
    btn: li.querySelector('.value-btn'),
    panel: li.querySelector('.value-body'),
    p: li.querySelector('.value-inner p'),
    no: li.querySelector('.value-no'),
    icon: li.querySelector('.value-icon'),
    title: li.querySelector('.value-title'),
    rule: li.querySelector('.rule'),
    split: null,
  }));

  // Closed by default. CSS already collapsed the panels, so this changes no layout.
  // The cue sits on the +/x icon only, so the cursor label never covers a title.
  rows.forEach(r => { r.btn.setAttribute('aria-expanded', 'false'); r.panel.inert = true; r.icon.dataset.cursor = 'Open'; });

  /* ---------- arch image ---------- */
  const arch = root.querySelector('[data-arch]');
  const frame = arch && arch.querySelector('.values-arch-frame');
  const layers = arch ? all('.values-arch-layer', arch) : [];
  const imgs = layers.map(l => l.querySelector('img'));
  let top = 0;
  const place = (img, f) => gsap.set(img, { xPercent: f.x, yPercent: f.y, scale: f.s, force3D: true });
  if (layers.length === 2) {
    place(imgs[0], FOCI[0]);
    place(imgs[1], FOCI[0]);
    gsap.set(layers[1], { opacity: 0 });
    gsap.set(layers[0], { opacity: 1 });
  }
  const showFocus = idx => {
    if (layers.length !== 2) return;
    const f = FOCI[idx < 0 ? 0 : idx % FOCI.length];
    const next = 1 - top, cur = top;
    gsap.killTweensOf([layers[next], imgs[next]]);
    // The incoming copy starts a little wider and off-centre, then settles on its focus.
    gsap.set(imgs[next], { xPercent: f.x + (idx % 2 ? 6 : -6), yPercent: f.y + 2, scale: f.s + 0.14 });
    gsap.set(layers[next], { opacity: 0, zIndex: 1 });
    gsap.set(layers[cur], { zIndex: 0 });
    gsap.to(imgs[next], { xPercent: f.x, yPercent: f.y, scale: f.s, duration: 1.8, ease: 'power3.out' });
    gsap.to(layers[next], { opacity: 1, duration: 0.9, ease: 'power2.inOut' });
    gsap.to(layers[cur], { opacity: 0, duration: 0.9, ease: 'power2.inOut', delay: 0.25 });
    top = next;
  };

  /* ---------- accordion ---------- */
  let openIdx = -1;
  const setOpen = (r, on) => {
    r.btn.setAttribute('aria-expanded', String(on));
    r.icon.dataset.cursor = on ? 'Close' : 'Open';
    gsap.killTweensOf([r.panel, r.icon, r.no]);
    if (r.split) { r.split.revert(); r.split = null; }
    if (on) {
      r.panel.inert = false;
      gsap.to(r.panel, { height: 'auto', duration: 0.6, ease: 'power3.inOut' });
      r.split = new SplitText(r.p, { type: 'lines', mask: 'lines' });
      gsap.from(r.split.lines, {
        yPercent: 110, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.07, delay: 0.2,
        onComplete: () => { if (r.split) { r.split.revert(); r.split = null; } },
      });
      gsap.to(r.icon, { rotation: 45, duration: 0.6, ease: 'back.out(1.7)' });
      gsap.fromTo(r.no, { rotationX: -100, opacity: 0, transformPerspective: 400 }, { rotationX: 0, opacity: 1, duration: 0.7, ease: 'power3.out' });
    } else {
      r.panel.inert = true;
      gsap.to(r.panel, { height: 0, duration: 0.5, ease: 'power3.inOut' });
      gsap.to(r.icon, { rotation: 0, duration: 0.5, ease: 'power3.inOut' });
    }
  };
  const toggle = i => {
    const next = openIdx === i ? -1 : i;
    if (openIdx > -1) setOpen(rows[openIdx], false);
    if (next > -1) setOpen(rows[next], true);
    openIdx = next;
    showFocus(next);
  };
  rows.forEach(r => r.btn.addEventListener('click', () => toggle(r.i)));
  root.addEventListener('keydown', e => {
    const k = e.key;
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(k)) return;
    const cur = rows.findIndex(r => r.btn === document.activeElement);
    if (cur < 0) return;
    e.preventDefault();
    const n = rows.length;
    const to = k === 'Home' ? 0 : k === 'End' ? n - 1 : (cur + (k === 'ArrowDown' ? 1 : -1) + n) % n;
    rows[to].btn.focus();
  });

  /* ---------- entrance ---------- */
  fonts.then(() => {
    if (arch) {
      ScrollTrigger.create({
        trigger: arch, start: 'top 85%', once: true,
        onEnter: () => {
          arch.classList.add('is-in');
          gsap.to(frame, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power4.inOut', onComplete: () => gsap.set(frame, { clipPath: 'none' }) });
          gsap.fromTo(imgs[0], { scale: FOCI[0].s + 0.25 }, { scale: FOCI[0].s, duration: 1.8, ease: 'power3.out' });
        },
      });
    }
    rows.forEach(r => {
      // Split and animate only when the row enters: no per-character layers sit around before that.
      ScrollTrigger.create({
        trigger: r.li, start: 'top 88%', once: true,
        onEnter: () => {
          const tl = gsap.timeline();
          const split = new SplitText(r.title, { type: 'chars' });
          gsap.set(r.title, { opacity: 1 });
          gsap.set(split.chars, { opacity: 0, yPercent: 70, rotateX: -50, transformOrigin: '0% 100%', transformPerspective: 500 });
          tl.to(r.rule, { scaleX: 1, duration: 1.2, ease: 'power3.inOut' }, 0)
            .to(split.chars, { opacity: 1, yPercent: 0, rotateX: 0, duration: 0.9, ease: 'power3.out', stagger: 0.018, onComplete: () => split.revert() }, 0.1)
            .fromTo(r.no, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, 0.15)
            .fromTo(r.icon, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.8, ease: 'back.out(1.6)' }, 0.3);
        },
      });
    });
  });
}
