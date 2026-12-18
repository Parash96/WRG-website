import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import data from '../data/ring-captions.json';
import { lenis, reduced } from './smooth.js';
import { drumApi } from './band.js';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);
if (import.meta.env.DEV) window.__gsap = gsap; // dev only: lets the headless checks slow time

// The picture ring (#ring): line illustration with a draw-in and a few slow loops, the motto, and a modal
// photograph for every card. Clicks open it; 13 real buttons (visible on focus) give keyboard users the same.
const PHOTOS = data.photos;
const N = PHOTOS.length;
const url = path => import.meta.env.BASE_URL + path.replace(/^\//, '');
const html = document.documentElement;

export function init() {
  const root = document.getElementById('ring');
  if (!root) return;
  const drumEl = root.querySelector('.rg-drum');
  const eyebrow = root.querySelector('.rg-eyebrow');
  const motto = root.querySelector('.rg-motto');
  const dlg = root.querySelector('.rg-dlg');
  const frame = dlg.querySelector('.rg-frame');
  const pic = dlg.querySelector('.rg-pic');
  const lo = pic.querySelector('.rg-lo'), hi = pic.querySelector('.rg-hi');
  const cap = dlg.querySelector('.rg-cap');
  const capK = dlg.querySelector('.rg-cap-k');
  const capT = dlg.querySelector('.rg-cap-t');
  const capP = dlg.querySelector('.rg-cap-p');
  const nEl = dlg.querySelector('.rg-n');
  dlg.querySelector('.rg-of').textContent = N;
  const mobile = () => innerWidth <= 820;

  /* ---------- index of real buttons (keyboard / assistive tech) ---------- */
  const index = document.createElement('nav');
  index.className = 'rg-index';
  index.setAttribute('aria-label', 'Photographs from across Nepal');
  PHOTOS.forEach((p, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = p.name;
    b.setAttribute('aria-label', `View photograph: ${p.name}`);
    b.addEventListener('click', () => openAt(i, b));
    index.appendChild(b);
  });
  root.appendChild(index);

  /* ---------- entrance + loops ---------- */
  if ('IntersectionObserver' in window) {
    const go = new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); root.classList.add('rg-go'); } }, { threshold: 0.3 });
    go.observe(root);
  } else root.classList.add('rg-go');

  let inView = false;
  const loops = [];
  const sync = () => { const on = inView && !document.hidden; loops.forEach(t => t.paused(!on)); root.classList.toggle('is-off', !on); };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) setupTrain(); sync(); }, { rootMargin: '10% 0px' }).observe(root);
    document.addEventListener('visibilitychange', sync);
  }
  // The train: a nose car and three articulated cars, each following #rg-track on its own motionPath, offset by a
  // fixed distance so the gangway gaps hold through every bend. One eased pass (it leaves slowly, reaches speed
  // mid-scene and brakes out of view), a long dwell off-screen, then again.
  // Set up lazily, the first time the section nears the screen, so none of it runs during page load.
  let trainReady = false;
  const setupTrain = () => {
  if (trainReady) return;
  trainReady = true;
  const trainCars = gsap.utils.toArray('#train .tc', root).sort((a, b) => a.id.localeCompare(b.id));
  const trackEl = root.querySelector('#rg-track');
  if (trainCars.length && trackEl && trackEl.getTotalLength) {
    const L = trackEl.getTotalLength();
    // arc length where the track is at user x (the track runs left to right, so x grows with length)
    const at = x => { let lo = 0, hi = L; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (trackEl.getPointAtLength(m).x < x) lo = m; else hi = m; } return lo; };
    const DIST = [0, 117, 226, 335];                       // car centre to nose centre, along the rail
    const mp = (c, i, from, to) => {
      const bb = c.getBBox();                              // car-local (0,0) = rail level, centre of the car
      return { path: trackEl, align: trackEl, alignOrigin: [-bb.x / bb.width, -bb.y / bb.height], autoRotate: true, start: (from - DIST[i]) / L, end: (to - DIST[i]) / L };
    };
    const wheels = trainCars.flatMap(c => [...c.querySelectorAll('.wh')]);
    wheels.forEach(w => { gsap.set(w, { svgOrigin: `${w.dataset.cx} -5` }); });
    if (reduced) {
      // parked mid-track, nose at x = 1420
      const park = at(1420);
      trainCars.forEach((c, i) => { c.removeAttribute('transform'); gsap.set(c, { motionPath: mp(c, i, park, park + 1) }); });
      const hl = trainCars[0].querySelector('.hl'); if (hl) gsap.set(hl, { opacity: 0.7 });
      const tr = root.querySelector('.trail'); if (tr) gsap.set(tr, { opacity: 0 });
    } else {
      // Continuous loop at a gentle, constant speed while the section is on screen. Each pass runs from just past
      // the left edge of what this screen shows to just past its right edge (the SVG is cropped with "slice", so
      // phones see a narrower strip), and the train restarts from the left every time the section comes into view.
      const svg = trackEl.ownerSVGElement;
      const PX_PER_S = 95;                                   // on-screen speed, the same on every screen size
      const TRAIN = 400;                                     // nose to tail plus a margin, in user units
      const trail = root.querySelector('.trail');
      const spinW = wheels.map(w => gsap.quickSetter(w, 'rotation'));
      if (trail) gsap.set(trail, { opacity: 0.4 });
      trainCars.forEach(c => c.removeAttribute('transform'));
      const R = 5;
      let tl = null, lead = null, from = 0, to = 1;
      const build = () => {
        const wasPaused = tl ? tl.paused() : true;
        if (tl) { loops.splice(loops.indexOf(tl), 1); tl.kill(); }
        const r = svg.getBoundingClientRect();
        // the visible strip in user units: slice scales by max(w/1600, h/720), centred horizontally
        const s = Math.max(r.width / 1600, r.height / 720) || 1;
        // map the on-screen part of the svg (it can be wider than the viewport) back to user units
        const cx = r.left + r.width / 2, sL = Math.max(0, r.left), sR = Math.min(window.innerWidth, r.right);
        const x0 = 800 + (sL - cx) / s, x1 = 800 + (sR - cx) / s;
        from = at(Math.max(-900, x0 - 20)); to = at(Math.min(2650, x1 + TRAIN));
        const dur = Math.max(8, (to - from) * s / PX_PER_S);
        tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6, paused: wasPaused });
        trainCars.forEach((c, i) => tl.fromTo(c, { motionPath: mp(c, i, from, from + 0.001) }, { motionPath: mp(c, i, from, to), duration: dur, ease: 'none', immediateRender: true }, 0));
        lead = tl.getChildren()[0];
        tl.eventCallback('onUpdate', () => { const deg = lead.progress() * (to - from) / R * 57.2958; spinW.forEach(set => set(deg)); });
        loops.push(tl);
      };
      build();
      let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { build(); if (inView && !document.hidden) tl.restart(); }, 250); });
      // start from the left each time the section scrolls into view
      new IntersectionObserver(([e]) => { if (e.isIntersecting && tl) tl.restart(); }, { threshold: 0.15 }).observe(root);
      Object.defineProperty(root, '__trainTl', { get: () => tl, configurable: true });
      if (import.meta.env.DEV) window.__trainTl = () => tl;
      trainCars.forEach((c, i) => {
        const sw = c.querySelector('.sw');
        gsap.set(sw, { svgOrigin: '0 0' });
        loops.push(gsap.fromTo(sw, { y: -0.5, rotation: -0.35 }, { y: 0.5, rotation: 0.35, duration: 1.3 + i * 0.07, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true, delay: i * 0.21 }));
      });
      const hl = trainCars[0].querySelector('.hl');
      if (hl) loops.push(gsap.fromTo(hl, { opacity: 0.7 }, { opacity: 1, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true }));
    }
  }
  sync();
  };
  if (!('IntersectionObserver' in window)) setupTrain();
  if (!reduced) {
    [['#rg-spark-a', '#rg-wire-a', 9, 0], ['#rg-spark-b', '#rg-wire-b', 11, 3.5]].forEach(([s, w, dur, delay]) => {
      const el = root.querySelector(s);
      if (!el) return;
      const tl = gsap.timeline({ repeat: -1, paused: true, delay });
      tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 1.4, ease: 'power1.out' }, 0)
        .to(el, { motionPath: { path: w, align: w, alignOrigin: [0.5, 0.5] }, duration: dur, ease: 'none' }, 0)
        .to(el, { opacity: 0, duration: 1.4, ease: 'power1.in' }, dur - 1.4);
      loops.push(tl);
    });
    // a very slight parallax: the far layer lags the page, the near layer barely
    const area = { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true };
    gsap.fromTo(root.querySelector('.rg-far'), { y: -22 }, { y: 30, ease: 'none', scrollTrigger: area });
    gsap.fromTo(root.querySelector('.rg-near'), { y: 0 }, { y: 14, ease: 'none', scrollTrigger: area });
  }

  /* ---------- opening ---------- */
  let cur = -1, opener = null, isOpen = false, busy = false, hiTok = 0;
  const fit = p => {
    const vw = innerWidth, vh = innerHeight, asp = p.w / p.h, portrait = asp < 0.95;
    let fw, fh;
    if (!mobile()) {
      fh = Math.min(0.66 * vh, 620); fw = Math.min(0.72 * vw, 960);
      if (portrait) fw = Math.min(fh * asp, 0.72 * vw);
    } else {
      fw = 0.88 * vw; fh = Math.min(fw * 0.68, 0.46 * vh);
      if (portrait) { fh = Math.min(0.5 * vh, 460); fw = Math.min(fh * asp, 0.88 * vw); }
    }
    dlg.style.setProperty('--fw', Math.round(fw) + 'px');
    dlg.style.setProperty('--fh', Math.round(fh) + 'px');
  };
  const fill = i => {
    const p = PHOTOS[i];
    cur = i;
    fit(p);
    lo.alt = p.alt;
    lo.src = url(`img/drum/${p.drum}.webp`);                       // the card's own thumbnail first: instant
    hi.removeAttribute('src'); gsap.set(hi, { opacity: 0 });
    capK.textContent = `${String(i + 1).padStart(2, '0')} / ${N}`;
    capT.textContent = p.name;
    capP.textContent = p.text;
    nEl.textContent = i + 1;
    const tok = ++hiTok;
    const im = new Image();                                  // the large file loads only now
    im.src = url(p.src);
    im.decode().catch(() => {}).then(() => {
      if (tok !== hiTok || !isOpen) return;
      hi.src = url(p.src);
      gsap.to(hi, { opacity: 1, duration: reduced ? 0.01 : 0.5, ease: 'power1.out' });
    });
  };

  const flipVars = (C, F) => {
    const s = Math.max(C.width / F.width, C.height / F.height);
    const ix = (F.width - C.width / s) / 2, iy = (F.height - C.height / s) / 2;
    return { x: C.left - F.left - ix * s, y: C.top - F.top - iy * s, scale: s, clipPath: `inset(${iy.toFixed(1)}px ${ix.toFixed(1)}px ${iy.toFixed(1)}px ${ix.toFixed(1)}px round ${(12 / s).toFixed(2)}px)` };
  };
  const restFlip = { x: 0, y: 0, scale: 1, clipPath: 'inset(0px 0px 0px 0px round 18px)' };

  const stageRect = () => {
    const r = drumEl.querySelector('.drum-stage').getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height * 0.58, w = mobile() ? 200 : 260, h = w * 0.64;
    return { left: cx - w / 2, top: cy - h / 2, width: w, height: h };
  };
  const cardRect = el => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; };

  const ensureInView = () => new Promise(res => {
    const r = root.getBoundingClientRect();
    if (Math.abs(r.top) < 40) return res();
    if (lenis) lenis.scrollTo(root, { offset: 0, duration: 0.5, force: true, onComplete: res });
    else { window.scrollTo(0, scrollY + r.top); res(); }
    setTimeout(res, 800);
  });

  let drumRest = null;
  const openScene = () => {
    const mq = mobile();
    const dr = drumEl.getBoundingClientRect(), st = drumEl.querySelector('.drum-stage').getBoundingClientRect();
    const mr = motto.getBoundingClientRect();
    const sc = 0.8;
    // drum to the top of the section (under the nav), motto to the lower half; both translucent
    const upTo = parseFloat(getComputedStyle(html).getPropertyValue('--nav-h')) + 18 + st.height * sc * 0.5;
    const dy = Math.min(0, upTo - (dr.top + st.height / 2));
    const my = Math.max(0, Math.min(innerHeight * 0.34, innerHeight - 52 - (mr.top + mr.height)));
    drumRest = { y: 0 };
    drumApi.setRate(0.3);
    if (reduced) {
      gsap.to([drumEl, motto], { opacity: 0.25, duration: 0.25 });
      gsap.to(eyebrow, { opacity: 0, duration: 0.25 });
      return;
    }
    gsap.to(drumEl, { y: dy, scale: sc, opacity: mq ? 0.3 : 0.26, duration: 0.95, ease: 'power3.inOut' });
    gsap.to(motto, { y: my, scale: 0.92, opacity: 0.26, duration: 0.95, ease: 'power3.inOut' });
    gsap.to(eyebrow, { opacity: 0, duration: 0.5 });
  };
  const closeScene = d => {
    drumApi.setRate(0.1);
    const t = reduced ? { duration: 0.25 } : { duration: d || 0.8, ease: 'power3.inOut' };
    gsap.to(drumEl, { y: 0, scale: 1, opacity: 1, ...t, onComplete: () => { drumApi.setRate(1); gsap.set(drumEl, { clearProps: 'transform,opacity' }); } });
    gsap.to(motto, { y: 0, scale: 1, opacity: 1, ...t, onComplete: () => gsap.set(motto, { clearProps: 'transform,opacity' }) });
    gsap.to(eyebrow, { opacity: 1, duration: 0.5, onComplete: () => gsap.set(eyebrow, { clearProps: 'opacity' }) });
  };

  async function openAt(i, from) {
    if (isOpen || busy) return;
    busy = true;
    opener = document.activeElement && index.contains(document.activeElement) ? document.activeElement : null;
    await ensureInView();
    const start = from && from.classList && from.classList.contains('drum-card') ? cardRect(from) : stageRect();
    isOpen = true;
    fill(i);
    html.classList.add('rg-lock', 'rg-open');
    if (lenis) lenis.stop();
    dlg.showModal();
    drumApi.turnTo(i, 1.1);
    openScene();
    const F = frame.getBoundingClientRect();
    if (reduced) {
      gsap.fromTo([frame, cap], { opacity: 0 }, { opacity: 1, duration: 0.3, onComplete: () => { busy = false; } });
      gsap.set(frame, { '--sh': 1 });
    } else {
      gsap.set(frame, { '--sh': 0 });
      gsap.set(cap, { opacity: 0 });
      gsap.set(dlg.querySelectorAll('.rg-x, .rg-step, .rg-count'), { opacity: 0 });
      const v = flipVars(start, { left: F.left, top: F.top, width: F.width, height: F.height });
      gsap.fromTo(pic, v, { ...restFlip, duration: 0.9, ease: 'power3.inOut', onComplete: () => { busy = false; } });
      gsap.to(frame, { '--sh': 1, duration: 0.5, delay: 0.5 });
      gsap.to(cap, { opacity: 1, y: 0, duration: 0.55, delay: 0.7, ease: 'power2.out' });
      gsap.to(dlg.querySelectorAll('.rg-x, .rg-step, .rg-count'), { opacity: 1, duration: 0.4, delay: 0.75 });
    }
  }

  // where the card for photo i will be once the drum is back at rest (null: no front card; crossfade from the stage)
  const restRect = i => {
    const cards = [...drumEl.querySelectorAll(`.drum-card[data-i="${i}"]`)].filter(c => c.style.pointerEvents !== 'none' && getComputedStyle(c).display !== 'none');
    if (!cards.length) return stageRect();
    const mid = innerWidth / 2;
    const c = cards.sort((a, b) => Math.abs(cardRect(a).left - mid) - Math.abs(cardRect(b).left - mid))[0];
    const r = cardRect(c);
    const s = gsap.getProperty(drumEl, 'scale'), y = gsap.getProperty(drumEl, 'y');
    if (s === 1 && y === 0) return r;
    const d = drumEl.getBoundingClientRect(), cx0 = d.left + d.width / 2, cy0 = d.top + d.height / 2 - y;
    const px = r.left + r.width / 2, py = r.top + r.height / 2;
    const w = r.width / s, h = r.height / s;
    return { left: cx0 + (px - cx0) / s - w / 2, top: cy0 + (py - cy0 - y) / s - h / 2, width: w, height: h };
  };

  function closeIt() {
    if (!isOpen || busy) return;
    busy = true;
    const target = reduced ? null : restRect(cur);
    const fin = () => {
      dlg.close();
    };
    closeScene(0.85);
    if (reduced) {
      gsap.to([frame, cap], { opacity: 0, duration: 0.25, onComplete: fin });
      return;
    }
    gsap.to([cap, ...dlg.querySelectorAll('.rg-x, .rg-step, .rg-count')], { opacity: 0, duration: 0.2 });
    gsap.to(frame, { '--sh': 0, duration: 0.3 });
    const F = frame.getBoundingClientRect();
    const v = flipVars(target, { left: F.left, top: F.top, width: F.width, height: F.height });
    const tl = gsap.timeline({ onComplete: fin });
    tl.to(pic, { ...v, duration: 0.8, ease: 'power3.inOut' }, 0.05).to(pic, { opacity: 0, duration: 0.22, ease: 'power1.in' }, 0.63);
  }

  dlg.addEventListener('close', () => {
    isOpen = false; busy = false;
    html.classList.remove('rg-lock', 'rg-open');
    if (lenis) lenis.start();
    gsap.set([pic, hi, frame, cap, ...dlg.querySelectorAll('.rg-x, .rg-step, .rg-count')], { clearProps: 'all' });
    if (opener) { opener.focus({ preventScroll: true }); opener = null; }
  });
  dlg.addEventListener('cancel', e => { e.preventDefault(); closeIt(); });
  dlg.querySelector('.rg-x').addEventListener('click', closeIt);
  dlg.addEventListener('click', e => { if (!e.target.closest('.rg-frame, .rg-step, .rg-x')) closeIt(); });

  // previous / next
  function step(dir) {
    if (!isOpen || busy) return;
    const next = (cur + dir + N) % N;
    busy = true;
    drumApi.turnTo(next, 1.0);
    const swap = () => {
      fill(next);
      if (reduced) { gsap.fromTo([frame, cap], { opacity: 0 }, { opacity: 1, duration: 0.25, onComplete: () => { busy = false; } }); return; }
      gsap.set(cap, { opacity: 0 });
      gsap.fromTo(frame, { opacity: 0, x: dir * 46 }, { opacity: 1, x: 0, duration: 0.5, ease: 'power3.out', onComplete: () => { busy = false; } });
      gsap.to(cap, { opacity: 1, duration: 0.45, delay: 0.25 });
    };
    gsap.to([frame], { opacity: 0, x: -dir * 46, duration: reduced ? 0.2 : 0.28, ease: 'power2.in', onComplete: swap });
  }
  dlg.querySelector('.rg-prev').addEventListener('click', () => step(-1));
  dlg.querySelector('.rg-next').addEventListener('click', () => step(1));
  dlg.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
  });
  addEventListener('resize', () => { if (isOpen) fit(PHOTOS[cur]); });

  /* ---------- clicks on the ring: a click is little movement in little time; a drag spins the drum ---------- */
  let down = null;
  drumEl.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; }, { passive: true });
  drumEl.addEventListener('click', e => {
    const card = e.target.closest && e.target.closest('.drum-card');
    if (!card) return;
    if (down) {
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), dt = performance.now() - down.t;
      down = null;
      if (moved > 6 || dt > 300) return;
    }
    openAt(+card.dataset.i, card);
  });
}
