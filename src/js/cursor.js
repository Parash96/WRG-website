import { gsap } from 'gsap';
import { reduced } from './smooth.js';

// WRG logo pointer (mouse only, fine pointers, >820px, no reduced motion).
//
// HOTSPOT: the tiny ink point at the top-left of the cursor is the real pointer position. It follows the
// mouse 1:1 (transform written straight in the pointermove handler, never lerped), so clicks land exactly
// where the ink point is. The gold mark hangs 5px down-right of it, like the body of an arrow, and is purely
// decorative: its mountain cut-outs, tilt and ring may lag, the hotspot never does.
//
// The native cursor is hidden (html.has-logo-cursor, see ambient.css) only after a real mouse move, and the
// class is removed again on leave, blur, touch/pen, and tab hide. If this module never runs, nothing is hidden.
// Contract: [data-cursor="View|Drag|Go|..."] shows that label under the mark.
const TEXTY = 'input, textarea, select, [contenteditable], [contenteditable] *, p, li, h1, h2, h3, dd, dt';
const ACTION = 'a, button, [role="button"], summary, label, .ring-btn';
const MEDIA = '.media, .arch, picture, img, video';
const DEEP = '.btn, .ring-btn:hover';

const MARK = `<svg class="lc-mark" viewBox="48 36 746 700" aria-hidden="true" focusable="false">
  <defs><mask id="lc-mask" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1240" height="1200">
    <rect x="-200" y="-200" width="1240" height="1200" fill="#fff"/>
    <g class="lc-peaks"><path fill="#000" d="M66 512 L312 200 L430 435 L305 650 L305 1000 L-200 1000 L-200 512 Z"/><path fill="#000" d="M305 650 L578 332 L762 540 L1040 540 L1040 1000 L200 1000 Z"/></g>
  </mask></defs>
  <circle class="lc-sun" cx="421" cy="409" r="369" mask="url(#lc-mask)"/>
  <path class="lc-shard" d="M260 380 L108 608 L124 628 Z"/>
  <path class="lc-shard" d="M512 472 L324 712 L366 725 Z"/>
</svg>`;

export function init() {
  if (reduced) return;
  const mq = matchMedia('(min-width: 821px) and (hover: hover) and (pointer: fine)');
  // Hybrids (a touch screen as well as a mouse) and forced colours keep the native cursor.
  if (!mq.matches || matchMedia('(any-pointer: coarse)').matches || matchMedia('(forced-colors: active)').matches) return;

  const root = document.documentElement;
  const el = document.createElement('div');
  el.className = 'lc';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<i class="lc-dot"></i><div class="lc-body"><div class="lc-tilt"><div class="lc-grow">${MARK}<svg class="lc-ring" viewBox="0 0 60 60" aria-hidden="true" focusable="false"><circle cx="30" cy="30" r="28" pathLength="1"/></svg></div></div></div><span class="lc-label"></span>`;
  const ripple = document.createElement('div');
  ripple.className = 'lc-ripple';
  ripple.setAttribute('aria-hidden', 'true');
  document.body.append(el, ripple);
  const peaks = el.querySelector('.lc-peaks');
  const tilt = el.querySelector('.lc-tilt');
  const label = el.querySelector('.lc-label');

  let live = false, over = null;
  let px = -100, py = -100, lx = 0, ly = 0;
  let vx = 0, vy = 0;        // smoothed pointer velocity (decoration only)
  let rise = 0, riseTo = 0;  // mountains lift on links
  let lastPeak = '', lastTilt = '';

  const show = () => { if (!live) { live = true; root.classList.add('has-logo-cursor'); el.classList.add('is-on'); } };
  const hide = () => { live = false; root.classList.remove('has-logo-cursor'); el.classList.remove('is-on', 'is-down'); };

  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') { hide(); return; }
    show();
    px = e.clientX; py = e.clientY;
    el.style.transform = `translate3d(${px}px,${py}px,0)`; // hotspot: 1:1, no easing
  }, { passive: true });
  addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') { hide(); return; }
    el.classList.add('is-down');
  }, { passive: true });
  addEventListener('pointerup', () => el.classList.remove('is-down'), { passive: true });
  addEventListener('click', e => {
    if (!live || !e.clientX && !e.clientY) return; // keyboard-synthesised clicks have no position
    ripple.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
    ripple.classList.remove('is-go'); void ripple.offsetWidth; ripple.classList.add('is-go');
  }, { passive: true });
  document.addEventListener('pointerleave', hide);
  document.documentElement.addEventListener('mouseleave', hide);
  addEventListener('blur', hide);
  document.addEventListener('visibilitychange', () => { if (document.hidden) hide(); });
  mq.addEventListener && mq.addEventListener('change', () => { if (!mq.matches) hide(); });

  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    const t = e.target.closest ? e.target : e.target.parentElement;
    if (!t || t === over) return;
    over = t;
    const cue = t.closest('[data-cursor]');
    const action = t.closest(ACTION);
    const text = cue ? cue.dataset.cursor : (!action && t.closest(MEDIA) ? 'View' : '');
    label.textContent = text;
    el.classList.toggle('is-label', !!text);
    el.classList.toggle('is-link', !!action && !text);
    el.classList.toggle('is-text', !action && !text && !!t.closest(TEXTY));
    el.classList.toggle('is-deep', !!t.closest(DEEP));
    riseTo = action && !text ? -34 : 0;
  });

  // One loop for the decoration only. Writes are skipped when nothing changed (no layout reads, ever).
  gsap.ticker.add(() => {
    if (!live) return;
    vx += ((px - lx) - vx) * 0.18; vy += ((py - ly) - vy) * 0.18;
    lx = px; ly = py;
    rise += (riseTo - rise) * 0.14;
    const k = 1.3, mx = Math.max(-22, Math.min(22, -vx * k)), my = Math.max(-22, Math.min(22, -vy * k)) + rise;
    const a = `translate(${mx.toFixed(1)} ${my.toFixed(1)})`;
    if (a !== lastPeak) { peaks.setAttribute('transform', a); lastPeak = a; }
    const r = `rotate(${Math.max(-12, Math.min(12, vx * 0.7)).toFixed(1)}deg)`;
    if (r !== lastTilt) { tilt.style.transform = r; lastTilt = r; }
  });
}
