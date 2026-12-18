// Values: an open illuminated manuscript. Each leaf turns on a real 3D hinge, bent through nested strips.
// Only the visible spread, the turning leaf and its neighbour are rendered; everything else is hidden and inert.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced } from './smooth.js';

gsap.registerPlugin(ScrollTrigger);

const DURATION = 1;
const BEND = 11; // degrees between neighbouring strips at the peak of the turn
const mq = matchMedia('(max-width: 820px)');

export function init() {
  const root = document.querySelector('#values');
  const book = root && root.querySelector('.book');
  if (!book) return;
  const spreads = [...book.querySelectorAll('.spread')];
  const N = spreads.length;
  if (!N) return;
  const tilt = book.querySelector('.book-tilt');
  const shadeL = book.querySelector('.shade-l');
  const shadeR = book.querySelector('.shade-r');
  const prevBtn = book.querySelector('.arrow-prev');
  const nextBtn = book.querySelector('.arrow-next');
  const corners = [...book.querySelectorAll('.corner')];
  const stackL = book.querySelector('.stack-l');
  const stackR = book.querySelector('.stack-r');
  const live = root.querySelector('#book-live');
  const single = () => mq.matches;

  let idx = 0;
  let turning = null; // { tl, finish }
  let pending = 0;
  let onScreen = false;

  const show = (s, mode) => { s.dataset.show = mode; s.inert = mode !== 'both'; };
  const settle = () => { spreads.forEach((s, i) => { show(s, i === idx ? 'both' : 'none'); s.style.zIndex = ''; s.style.opacity = ''; }); };
  const label = () => `${single() ? 'Page' : 'Spread'} ${idx + 1} of ${N}: ${spreads[idx].dataset.title}`;

  const preload = i => {
    [i - 1, i + 1].forEach(j => {
      const img = spreads[j] && spreads[j].querySelector('img');
      if (img && img.loading === 'lazy') img.loading = 'eager';
    });
  };

  const ui = (announce) => {
    const first = idx === 0, last = idx === N - 1;
    prevBtn.setAttribute('aria-disabled', String(first));
    nextBtn.setAttribute('aria-disabled', String(last));
    corners.forEach(c => c.setAttribute('aria-disabled', String(c.classList.contains('corner-prev') ? first : last)));
    const f = N > 1 ? idx / (N - 1) : 0;
    if (stackL) stackL.style.transform = `scaleX(${(.35 + .65 * f).toFixed(3)})`;
    if (stackR) stackR.style.transform = `scaleX(${(1 - .65 * f).toFixed(3)})`;
    if (announce && live) live.textContent = label();
    preload(idx);
  };

  /* ---------- building the leaf ---------- */
  const clone = src => {
    const c = src.cloneNode(true);
    c.removeAttribute('id'); c.removeAttribute('data-show'); c.removeAttribute('aria-labelledby'); c.removeAttribute('style');
    c.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
    c.querySelectorAll('img').forEach(i => { i.loading = 'eager'; i.decoding = 'sync'; });
    c.setAttribute('aria-hidden', 'true'); c.inert = true;
    return c;
  };
  const verso = () => { const d = document.createElement('div'); d.className = 'spread book-back'; return d; };

  const buildLeaf = (L, R, sgl, n) => {
    const leaf = document.createElement('div');
    leaf.className = 'leaf';
    leaf.setAttribute('aria-hidden', 'true');
    const frontSrc = sgl ? L : L.querySelector('.page-r');
    const backSrc = sgl ? null : R.querySelector('.page-l');
    const strips = [];
    let parent = leaf;
    for (let i = 0; i < n; i++) {
      const el = document.createElement('div');
      el.className = 'strip'; el.style.setProperty('--i', i);
      const front = document.createElement('div'); front.className = 'face face-front';
      const back = document.createElement('div'); back.className = 'face face-back';
      front.append(clone(frontSrc));
      back.append(sgl ? verso() : clone(backSrc));
      el.append(front, back);
      parent.append(el); parent = el;
      strips.push({ el, front, back });
    }
    return { leaf, strips };
  };

  /* ---------- the turn ---------- */
  const startTurn = (t, dir) => {
    const lowI = Math.min(idx, t);
    const L = spreads[lowI], R = spreads[lowI + 1];
    const sgl = single();
    const n = sgl ? 3 : 4;
    book.style.setProperty('--n', n);
    const { leaf, strips } = buildLeaf(L, R, sgl, n);
    spreads.forEach(s => show(s, 'none'));
    if (sgl) show(R, 'both'); else { show(L, 'left'); show(R, 'right'); }
    tilt.append(leaf);
    book.classList.add('is-turning');
    root.__ambHold = true;

    const state = { p: dir > 0 ? 0 : 1 };
    const apply = p => {
      const bend = BEND * Math.pow(Math.sin(Math.PI * p), 1.15) * dir;
      let a = 0;
      for (let i = 0; i < strips.length; i++) {
        const rel = i === 0 ? -180 * p : bend;
        strips[i].el.style.transform = `rotateY(${rel.toFixed(2)}deg)`;
        a += rel;
        const rad = a * Math.PI / 180;
        const sn = Math.abs(Math.sin(rad));
        const frontUp = Math.cos(rad) > 0;
        const sh = (0.34 * Math.pow(sn, 1.3)).toFixed(3);
        const hl = (0.16 * Math.max(0, 1 - Math.abs(sn - 0.6) / 0.35)).toFixed(3);
        const vis = frontUp ? strips[i].front : strips[i].back;
        const hid = frontUp ? strips[i].back : strips[i].front;
        vis.style.setProperty('--sh', sh); vis.style.setProperty('--hl', hl);
        hid.style.setProperty('--sh', 0); hid.style.setProperty('--hl', 0);
      }
      const bump = Math.sin(Math.PI * p);
      shadeR.style.opacity = (0.5 * Math.pow(bump, 0.8)).toFixed(3);
      if (!sgl) shadeL.style.opacity = (0.6 * Math.sin(Math.PI * Math.max(0, (p - 0.25) / 0.75))).toFixed(3);
      if (sgl) leaf.style.opacity = p > 0.75 ? ((1 - p) / 0.25).toFixed(3) : '1';
    };
    apply(state.p);

    let done = false;
    const finish = () => {
      if (done) return; done = true;
      leaf.remove();
      shadeL.style.opacity = shadeR.style.opacity = '';
      idx = t;
      settle();
      book.classList.remove('is-turning');
      root.__ambHold = false;
      turning = null;
      const wasFocused = document.activeElement;
      ui(true);
      if (wasFocused && wasFocused.getAttribute && wasFocused.getAttribute('aria-disabled') === 'true') {
        (wasFocused === nextBtn ? prevBtn : nextBtn).focus({ preventScroll: true });
      }
      if (pending) { const d = pending; pending = 0; go(d); }
    };
    const tl = gsap.to(state, { p: dir > 0 ? 1 : 0, duration: DURATION, ease: 'power2.inOut', onUpdate: () => apply(state.p), onComplete: finish });
    turning = { tl, seek: p => { tl.pause(); state.p = p; apply(p); }, finish: () => { tl.kill(); apply(dir > 0 ? 1 : 0); finish(); } };
  };

  const fade = t => {
    const B = spreads[t];
    show(B, 'both'); B.style.zIndex = '2'; B.style.opacity = '0';
    const finish = () => { idx = t; settle(); turning = null; ui(true); };
    const tl = gsap.to(B, { opacity: 1, duration: 0.25, ease: 'none', onComplete: finish });
    turning = { tl, finish: () => { tl.kill(); finish(); } };
  };

  const jump = t => { idx = t; settle(); ui(true); };

  function go(dir) {
    const t = idx + dir;
    if (t < 0 || t >= N) return;
    if (turning) { if (!pending) pending = dir; return; }
    if (!onScreen) return jump(t);
    if (reduced) return fade(t);
    startTurn(t, dir);
  }
  const cancel = () => { pending = 0; if (turning) turning.finish(); };

  /* ---------- controls ---------- */
  const press = (btn, dir) => btn.addEventListener('click', () => { if (btn.getAttribute('aria-disabled') === 'true') return; go(dir); });
  press(prevBtn, -1); press(nextBtn, 1);
  corners.forEach(c => press(c, c.classList.contains('corner-prev') ? -1 : 1));

  book.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  });

  let sx = 0, sy = 0, sid = -1;
  book.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; sid = e.pointerId; sx = e.clientX; sy = e.clientY; }, { passive: true });
  book.addEventListener('pointerup', e => {
    if (e.pointerId !== sid) return; sid = -1;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > 1.5 * Math.abs(dy)) go(dx < 0 ? 1 : -1);
  });
  book.addEventListener('pointercancel', () => { sid = -1; });

  /* ---------- state, interruptions, entrance ---------- */
  settle(); ui(false);
  addEventListener('resize', () => { if (turning) cancel(); });
  const onMq = () => { cancel(); settle(); ui(false); };
  mq.addEventListener ? mq.addEventListener('change', onMq) : mq.addListener(onMq);

  ScrollTrigger.create({
    trigger: book, start: 'top bottom', end: 'bottom top',
    onToggle: self => { onScreen = self.isActive; if (!self.isActive) cancel(); },
  });

  book.__book = { get tl() { return turning && turning.tl; }, seek: p => turning && turning.seek(p), go, get index() { return idx; } };

  const bg = root.querySelector('.values-bg-in');
  if (!reduced) {
    if (bg) gsap.fromTo(bg, { yPercent: -3 }, { yPercent: 3, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true } });
    ScrollTrigger.create({
      trigger: book, start: 'top 88%', once: true,
      onEnter: () => gsap.fromTo(book, { opacity: 0, y: 44 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', clearProps: 'transform' }),
    });
  }
}
