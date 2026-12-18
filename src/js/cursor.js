import { gsap } from 'gsap';
import { reduced } from './smooth.js';

// "Gilded lens" cursor (mouse only, fine pointers, >820px, no reduced motion).
//
// HOTSPOT: the 6px ink dot is the real pointer position. Its transform is written straight in the pointermove
// handler (1:1, never lerped), so clicks land exactly where the dot is. The gold ring trails it with a
// frame-time-normalised lerp, stretches along the direction of travel and morphs per target (link, label, text,
// media). The ring is decoration; the hotspot never lags.
//
// The native cursor is hidden (html.has-cursor, see cursor.css) only after a real mouse move, and the class is
// removed again on leave, blur, touch/pen, pointercancel and tab hide. Over the modal ring <dialog> (top layer, which
// no z-index can beat) both parts hide and the native cursor shows. If this module never runs, nothing is hidden.
// Contract: [data-cursor="View|Drag|Go|..."] labels the ring; data-cursor="" means the plain hover state.
// Precedence: data-cursor, then ACTION, then TEXTY, then MEDIA.
const NATIVE = 'input, textarea, select, [contenteditable], [contenteditable] *';
const TEXTY = 'p, li, h1, h2, h3, dd, dt';
const ACTION = 'a, button, [role="button"], summary, label, .ring-btn';
const MEDIA = '.media, .arch, picture, img, video';

const REST = 36;
const LERP = 0.18;
const clampDt = ms => Math.min(50, Math.max(1, ms || 16.667));
const ease = (k, dt) => 1 - Math.pow(1 - k, dt / 16.667);

export function init() {
  if (reduced) return;
  const mq = matchMedia('(min-width: 821px) and (hover: hover) and (pointer: fine)');
  // Hybrids (a touch screen as well as a mouse) and forced colours keep the native cursor.
  if (!mq.matches || matchMedia('(any-pointer: coarse)').matches || matchMedia('(forced-colors: active)').matches) return;

  const root = document.documentElement;
  const el = document.createElement('div');
  el.className = 'gc';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<i class="gc-dot"><b></b></i><div class="gc-ring"><div class="gc-shape"></div><span class="gc-label"></span></div>';
  document.body.append(el);
  const dot = el.querySelector('.gc-dot');
  const dotCore = dot.firstElementChild;
  const ring = el.querySelector('.gc-ring');
  const shape = el.querySelector('.gc-shape');
  const label = el.querySelector('.gc-label');

  let live = false, ready = false, over = null, dialogOpen = false, running = false;
  let px = -100, py = -100;          // pointer
  let rx = -100, ry = -100;          // ring centre
  let sx = 1, sy = 1, ang = 0;       // stretch (eased)
  let down = 1, downV = 0, downTo = 1;
  let tx = 0, ty = 0;                // ring target offset (magnet)
  let rect = null, magnet = false;   // cached target rect (invalidated on scroll)
  let mode = '', labelText = '';
  let lastT = 0;

  const dim = { w: REST, h: REST };
  gsap.set(shape, { width: REST, height: REST });
  gsap.set(dotCore, { scale: 1 });

  // ---------- state morphs ----------
  const MODES = {
    plain: { w: REST, h: REST, r: '18px', bg: 'rgba(239,230,214,0)', bd: '#C8A05A', dot: 1 },
    link:  { w: 56, h: 56, r: '28px', bg: 'rgba(239,230,214,.55)', bd: '#C8A05A', dot: 0 },
    label: { w: 84, h: 84, r: '42px', bg: 'rgba(239,230,214,.94)', bd: '#C8A05A', dot: 0 },
    media: { w: 64, h: 64, r: '32px', bg: 'rgba(246,243,236,.14)', bd: '#C8A05A', dot: 0.6 },
    text:  { w: 2, h: 22, r: '1px', bg: 'rgba(200,160,90,1)', bd: 'rgba(200,160,90,1)', dot: 0 },
  };
  function morph(m) {
    if (m === mode) return;
    mode = m;
    const s = MODES[m];
    el.dataset.mode = m;
    gsap.to(shape, { width: s.w, height: s.h, borderRadius: s.r, backgroundColor: s.bg, borderColor: s.bd, duration: 0.35, ease: 'power3.out', overwrite: 'auto' });
    gsap.to(dotCore, { scale: s.dot, duration: 0.35, ease: 'power3.out', overwrite: 'auto' });
    dim.w = s.w; dim.h = s.h;
  }
  function setLabel(text) {
    if (text === labelText) return;
    labelText = text;
    gsap.killTweensOf(label);
    const put = () => {
      label.textContent = '';
      if (!text) return;
      if (/^drag$/i.test(text)) {
        label.innerHTML = '<i>\u2039</i><span></span><i>\u203A</i>';
        label.querySelector('span').textContent = text;
      } else label.textContent = text;
    };
    if (!text) { gsap.to(label, { opacity: 0, duration: 0.15, ease: 'power3.out', onComplete: put }); return; }
    if (label.textContent) gsap.to(label, { opacity: 0, duration: 0.1, onComplete: () => { put(); gsap.to(label, { opacity: 1, duration: 0.22, ease: 'power3.out' }); } });
    else { put(); gsap.to(label, { opacity: 1, duration: 0.3, delay: 0.08, ease: 'power3.out' }); }
  }

  function resolve(t) {
    if (!t || !t.closest) return;
    if (t.closest(NATIVE)) { over = t; root.classList.add('gc-native'); el.classList.remove('is-on'); return; }
    root.classList.remove('gc-native');
    if (live && !dialogOpen) el.classList.add('is-on');
    over = t;
    const cue = t.closest('[data-cursor]');
    const action = t.closest(ACTION);
    let m = 'plain', text = '';
    if (cue) { text = cue.dataset.cursor.trim(); m = text ? 'label' : (action ? 'link' : 'plain'); }
    else if (action) m = 'link';
    else if (t.closest(TEXTY)) m = 'text';
    else if (t.closest(MEDIA)) m = 'media';
    setLabel(m === 'label' ? text : '');
    morph(m);
    // Magnet: small plain targets pull the ring about 30% toward their centre (never the .is-magnetic contact button).
    magnet = false; rect = null;
    if (m === 'link' && action && !action.classList.contains('is-magnetic')) {
      const r = action.getBoundingClientRect();
      if (r.width < 80 && r.height < 80) { rect = r; magnet = true; }
    }
    wake();
  }

  // ---------- visibility ----------
  const show = () => { if (!live) { live = true; ready = false; root.classList.add('has-cursor'); } };
  const hide = () => {
    live = false; ready = false; over = null;
    root.classList.remove('has-cursor', 'gc-native');
    el.classList.remove('is-on', 'is-down');
    stop();
  };
  const refresh = () => {
    if (!live || !ready || dialogOpen) return;
    const t = document.elementFromPoint(px, py);
    if (t) { over = null; resolve(t); }
  };

  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') { hide(); return; }
    px = e.clientX; py = e.clientY;
    if (!live) show();
    dot.style.transform = `translate3d(${px}px,${py}px,0)`; // hotspot: 1:1, no easing
    if (!ready) {
      // First move (or re-entry): the ring snaps to the pointer, then fades in. No fly-in from (0,0).
      ready = true; rx = px; ry = py; sx = sy = 1; lastT = 0;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      shape.style.transform = 'translate(-50%,-50%)';
      const t = document.elementFromPoint(px, py);
      mode = ''; labelText = ''; over = null;
      if (t) resolve(t);
      requestAnimationFrame(() => { if (live && !dialogOpen && !root.classList.contains('gc-native')) el.classList.add('is-on'); });
    }
    wake();
  }, { passive: true });
  addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') { hide(); return; }
    el.classList.add('is-down'); downTo = 0.82; wake();
  }, { passive: true });
  const up = () => { el.classList.remove('is-down'); downTo = 1; wake(); };
  addEventListener('pointerup', up, { passive: true });
  addEventListener('pointercancel', () => { up(); hide(); }, { passive: true });
  document.addEventListener('pointerleave', hide);
  root.addEventListener('mouseleave', hide);
  root.addEventListener('pointerleave', hide);
  document.addEventListener('mouseout', e => { if (!e.relatedTarget) hide(); });
  addEventListener('blur', hide);
  document.addEventListener('visibilitychange', () => { if (document.hidden) hide(); });
  mq.addEventListener && mq.addEventListener('change', () => { if (!mq.matches) hide(); });

  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse' || !live) return;
    const t = e.target.closest ? e.target : e.target.parentElement;
    if (!t || t === over) return;
    resolve(t);
  });

  // Scrolling under a still mouse: drop the cached rect, then re-resolve once the scroll settles.
  let sTimer = 0;
  addEventListener('scroll', () => {
    rect = null;
    clearTimeout(sTimer);
    sTimer = setTimeout(refresh, 140);
  }, { passive: true });

  // The modal ring dialog lives in the top layer: fall back to the native cursor while it is open.
  const syncDialog = () => {
    const open = root.classList.contains('rg-open');
    if (open === dialogOpen) return;
    dialogOpen = open;
    if (open) { el.classList.remove('is-on'); stop(); }
    else if (live) setTimeout(() => { ready = true; refresh(); rx = px; ry = py; if (!root.classList.contains('gc-native')) el.classList.add('is-on'); }, 60);
  };
  new MutationObserver(syncDialog).observe(root, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('close', syncDialog, true);

  // ---------- one loop, running only while something is still moving ----------
  function tick(_, deltaMs) {
    const dt = clampDt(deltaMs);
    const a = ease(LERP, dt);
    if (magnet) {
      if (!rect) { rect = over && over.closest(ACTION) ? over.closest(ACTION).getBoundingClientRect() : null; if (!rect) magnet = false; }
      if (rect) { tx = (rect.left + rect.width / 2 - px) * 0.3; ty = (rect.top + rect.height / 2 - py) * 0.3; }
    } else { tx = 0; ty = 0; }
    const gx = px + tx, gy = py + ty;
    const ox = rx, oy = ry;
    rx += (gx - rx) * a; ry += (gy - ry) * a;
    // Stretch along the direction of travel with speed; relaxes at rest.
    const vx = (rx - ox) / dt * 16.667, vy = (ry - oy) / dt * 16.667;
    const sp = Math.hypot(vx, vy);
    const k = Math.min(1, sp / 28);
    if (sp > 0.6) ang = Math.atan2(vy, vx) * 180 / Math.PI;
    const wantX = mode === 'text' ? 1 : 1 + 0.25 * k, wantY = mode === 'text' ? 1 : 1 - 0.15 * k;
    const b = ease(0.22, dt);
    sx += (wantX - sx) * b; sy += (wantY - sy) * b;
    // Press spring (slightly under-damped so release springs back).
    const steps = Math.max(1, Math.round(dt / 8));
    for (let i = 0; i < steps; i++) { downV += (downTo - down) * 0.12; downV *= 0.72; down += downV; }
    ring.style.transform = `translate3d(${rx.toFixed(2)}px,${ry.toFixed(2)}px,0)`;
    shape.style.transform = `translate(-50%,-50%) rotate(${ang.toFixed(1)}deg) scale(${(sx * down).toFixed(4)},${(sy * down).toFixed(4)})`;
    const settled = Math.abs(gx - rx) < 0.1 && Math.abs(gy - ry) < 0.1 && Math.abs(sx - wantX) < 0.002 && Math.abs(sy - wantY) < 0.002 && Math.abs(down - downTo) < 0.002 && Math.abs(downV) < 0.002;
    if (settled) { stop(); ring.style.transform = `translate3d(${gx}px,${gy}px,0)`; rx = gx; ry = gy; }
  }
  function wake() { if (!running && live && !dialogOpen && !document.hidden) { running = true; gsap.ticker.add(tick); } }
  function stop() { if (running) { running = false; gsap.ticker.remove(tick); } }
}
