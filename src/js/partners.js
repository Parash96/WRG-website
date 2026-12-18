import { gsap } from 'gsap';
import { reduced } from './smooth.js';

// Partnerships: the WRG mark at the core, four partners revolving on a tilted orbit (an ellipse, by maths),
// straight gold connectors from the core to each roundel, and one shared quick card.
// One gsap.ticker callback does everything, only while the stage is on screen and the tab is visible.
// Per frame: translate3d + scale on each roundel, x/y attributes on the lines, one transform on the card.
// Layout is read in measure() (resize, entry); nothing is read per frame.
const TAU = Math.PI * 2;
const OMEGA = TAU / 75;                 // one revolution per 75s
const N = 4;
const A0 = Math.PI / 4;                 // 45, 135, 225, 315 degrees at rest

export function init() {
  const root = document.querySelector('[data-porbit]');
  if (!root) return;
  const stage = root.querySelector('.p-stage');
  const svg = root.querySelector('.p-svg');
  const core = root.querySelector('.p-core');
  const tilt = root.querySelector('.p-tilt');
  const disc = root.querySelector('.p-disc');
  const items = [...root.querySelectorAll('.p-item')];
  const bobs = items.map(li => li.querySelector('.p-bob'));
  const nodes = items.map(li => li.querySelector('.p-node'));
  const lines = [...svg.querySelectorAll('.p-line')];
  const pulses = [...svg.querySelectorAll('.p-pulse')];
  const rings = [...svg.querySelectorAll('.p-ring')];
  const card = root.querySelector('.pcard');
  const cIn = card.querySelector('.pc-in');
  const cTag = card.querySelector('.pc-tag'), cName = card.querySelector('.pc-name');
  const cReg = card.querySelector('.pc-region'), cText = card.querySelector('.pc-text');
  const details = [...document.querySelectorAll('.p-details > li')];
  const mobile = matchMedia('(max-width: 820px)');
  const sun = root.querySelector('.pm-sun'), peaks = [...root.querySelectorAll('.pm-peak')], shards = [...root.querySelectorAll('.pm-shard')];

  let bL = 0, bR = 0, W = 0, H = 0, cx = 0, cy = 0, rx = 0, ry = 0, hr = 0, coreR = 0;
  let theta = 0, clock = 0, spd = 1, spdT = 1;
  const CORE = -2;                                       // active index for the WRG core (partners are 0..N-1)
  const CP = { x: 0, y: 0, xo: 0, yo: 0, s: 1 };
  let active = -1, pinned = false, cardW = 0, cardH = 0, side = 'r', anchor = null;
  let visible = false, started = false, ptrDown = false;
  let tx = 0, ty = 0, cxT = 0, cyT = 0;                  // core tilt target / current
  let mx = 0, my = 0;
  const E = items.map(() => ({ v: reduced ? 1 : 0 }));   // entry progress per partner
  const zs = items.map(() => -1);
  const P = items.map(() => ({ x: 0, y: 0, xo: 0, yo: 0, s: 1, o: 1 }));

  function measure() {
    W = stage.offsetWidth; H = stage.offsetHeight;
    cx = W / 2; cy = H / 2; CP.x = CP.xo = cx; CP.y = CP.yo = cy;
    const sr = stage.getBoundingClientRect(); bL = -Math.max(0, sr.left - 14); bR = W + Math.max(0, innerWidth - sr.right - 14);
    hr = items[0].offsetWidth / 2;
    coreR = core.offsetWidth / 2;
    const m = mobile.matches;
    rx = W * (m ? 0.36 : 0.325);
    ry = Math.min(rx * (m ? 0.72 : 0.5), H / 2 - hr - 6);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    rings[0].setAttribute('cx', cx); rings[0].setAttribute('cy', cy); rings[0].setAttribute('rx', rx); rings[0].setAttribute('ry', ry);
    rings[1].setAttribute('cx', cx); rings[1].setAttribute('cy', cy); rings[1].setAttribute('rx', rx * 0.7); rings[1].setAttribute('ry', ry * 0.7);
    render(0);
    if (active !== -1) placeCard(true);
  }

  // positions + connectors; dt is the frame time (for the bob, from the eased clock)
  function render() {
    for (let i = 0; i < N; i++) {
      const a = A0 + theta + i * (TAU / N), sn = Math.sin(a), d = (sn + 1) / 2;
      const p = P[i], e = E[i].v;
      p.xo = cx + rx * Math.cos(a); p.yo = cy + ry * sn;
      p.s = 0.82 + 0.18 * d; p.o = 0.7 + 0.3 * d;
      p.x = cx + (p.xo - cx) * e; p.y = cy + (p.yo - cy) * e;
      const sc = p.s * (0.55 + 0.45 * e);
      items[i].style.transform = `translate3d(${(p.x - hr).toFixed(2)}px,${(p.y - hr).toFixed(2)}px,0) scale(${sc.toFixed(4)})`;
      items[i].style.opacity = (p.o * Math.min(1, e * 1.6)).toFixed(3);
      const z = 2 + Math.round(d * 10);
      if (z !== zs[i]) { zs[i] = z; items[i].style.zIndex = z; }
      if (!reduced) bobs[i].style.transform = `translate3d(0,${(Math.sin(clock * 0.9 + i * 1.7) * 4.5).toFixed(2)}px,0)`;
      // connector: from the core ring to the roundel's edge (so no gold shows through the white roundel)
      const dx = p.xo - cx, dy = p.yo - cy, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      const s0 = coreR * 1.1 + 6, s1 = L - hr * p.s - 3;
      const l = lines[i];
      l.setAttribute('x1', (cx + ux * s0).toFixed(1)); l.setAttribute('y1', (cy + uy * s0).toFixed(1));
      l.setAttribute('x2', (cx + ux * s1).toFixed(1)); l.setAttribute('y2', (cy + uy * s1).toFixed(1));
      p.s0 = s0; p.s1 = s1; p.ux = ux; p.uy = uy;
    }
  }

  function pulseFrame(time) {
    for (let i = 0; i < N; i++) {
      const p = P[i], t = (time * 0.2 + i * 0.27) % 1;
      const hot = i === active || active === CORE, k = p.s0 + (p.s1 - p.s0) * t;
      const el = pulses[i];
      el.setAttribute('cx', (cx + p.ux * k).toFixed(1)); el.setAttribute('cy', (cy + p.uy * k).toFixed(1));
      el.style.opacity = (started ? Math.sin(Math.PI * t) * (hot ? 1 : 0.5) * (active !== -1 && !hot ? 0.4 : 1) : 0).toFixed(2);
      el.setAttribute('r', hot ? 4 : 3);
    }
  }

  // ---------- quick card ----------
  function fill(i) {
    const li = details[i];
    cTag.textContent = li.querySelector('.pd-tag').textContent;
    cName.textContent = li.querySelector('.pd-name').textContent;
    cReg.textContent = li.querySelector('.pd-region').textContent;
    cText.textContent = li.querySelector('.pd-text').textContent;
  }

  const hit = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
  // Choose the outer side first, then above or below, so the card never covers the core or another partner.
  // It may reach into the page margins beside the stage (bounds), never off the screen.
  function placeCard(measureCard) {
    if (mobile.matches || active === -1) return;
    if (measureCard) { cardW = card.offsetWidth; cardH = cIn.offsetHeight; }
    const isCore = active === CORE;
    const p = isCore ? CP : P[active], g = 16, r = isCore ? coreR * 1.14 + 2 : hr * p.s + 2, k = 22;
    const right = p.xo >= cx, down = p.yo >= cy;
    // the core card goes below or above the mark (the stage has no room beside it; it may reach past the stage edge)
    const cands = isCore ? ['b', 't'] : [right ? 'r' : 'l', down ? 'b' : 't', down ? 't' : 'b', right ? 'l' : 'r'];
    const ov = isCore ? -70 : 8;
    const coreBox = { l: cx - coreR * 1.18, r: cx + coreR * 1.18, t: cy - coreR * 1.18, b: cy + coreR * 1.18 };
    const clampX = x => Math.min(bR - cardW, Math.max(bL, x)), clampY = y => Math.min(H - 8 - cardH, Math.max(8, y));
    let best = null;
    // the core card also tries sliding along the core (arrow still on the mark) to clear a partner
    const xs = isCore ? [0, -cardW / 2 + 52, cardW / 2 - 52] : [0];
    const tries = []; for (const sd of cands) for (const sx of xs) tries.push([sd, sx]);
    for (const [sd, sx] of tries) {
      let x, y, valid = true;
      if (sd === 'r') { x = p.xo + r + g; y = clampY(p.yo - cardH / 2); valid = x + cardW <= bR; }
      else if (sd === 'l') { x = p.xo - r - g - cardW; y = clampY(p.yo - cardH / 2); valid = x >= bL; }
      else if (sd === 'b') { y = p.yo + r + g; x = clampX(p.xo - cardW / 2 + sx); valid = y + cardH <= H - ov; }
      else { y = p.yo - r - g - cardH; x = clampX(p.xo - cardW / 2 + sx); valid = y >= ov; }
      if (sd === 'r' || sd === 'l') valid = valid && p.yo - y >= k && p.yo - y <= cardH - k;
      else valid = valid && p.xo - x >= k && p.xo - x <= cardW - k;
      if (!valid) continue;
      const box = { l: x, r: x + cardW, t: y, b: y + cardH };
      let ok = isCore || !hit(box, coreBox);
      if (ok) for (let j = 0; j < N; j++) if (j !== active) {
        const q = P[j], rr = hr * q.s;
        if (hit(box, { l: q.xo - rr, r: q.xo + rr, t: q.yo - rr, b: q.yo + rr })) { ok = false; break; }
      }
      if (ok) { best = { sd, x, y }; break; }
      if (!best) best = { sd, x, y, weak: true };
    }
    if (!best) best = { sd: down ? 'b' : 't', x: clampX(p.xo - cardW / 2), y: clampY(down ? p.yo + r + g : p.yo - r - g - cardH) };
    side = best.sd;
    anchor = { x: best.x, y: best.y, px: p.x, py: p.y };
    const horiz = side === 'r' || side === 'l';
    const ap = horiz ? p.yo - best.y : p.xo - best.x, lim = horiz ? cardH : cardW;
    card.dataset.side = side;
    card.style.setProperty('--ap', Math.min(lim - k, Math.max(k, ap)).toFixed(1) + 'px');
    moveCard();
  }
  function moveCard() {
    if (!anchor) return;
    const p = active === CORE ? CP : P[active];
    card.style.transform = `translate3d(${(anchor.x + p.x - anchor.px).toFixed(1)}px,${(anchor.y + p.y - anchor.py).toFixed(1)}px,0)`;
  }

  function mark(i, on) {
    if (i === CORE) {
      core.setAttribute('aria-expanded', on ? 'true' : 'false');
      root.classList.toggle('has-core', on);
      lines.forEach(l => l.classList.toggle('is-hot', on));
    } else {
      items[i].classList.toggle('is-active', on); lines[i].classList.toggle('is-hot', on); nodes[i].setAttribute('aria-expanded', on ? 'true' : 'false');
      root.classList.toggle('has-active', on);
    }
  }
  function open(i, how) {
    if (i === active) { if (how === 'pin') pinned = true; return; }
    if (active !== -1) mark(active, false);
    active = i; pinned = how === 'pin';
    mark(i, true);
    fill(i === CORE ? N : i);
    card.classList.add('is-open');
    placeCard(true);
    spdT = 0;
    if (!reduced) gsap.fromTo(disc, { scale: 1 }, { scale: 1.05, duration: 0.32, ease: 'power2.out', yoyo: true, repeat: 1, overwrite: 'auto' });
    if (i === CORE) { tx = ty = 0; }
    else {
      const p = P[i];
      tx = Math.max(-1, Math.min(1, (p.xo - cx) / rx)) * 8; ty = Math.max(-1, Math.min(1, (p.yo - cy) / ry)) * -6;
    }
    if (reduced) frameStatic();
  }
  function close() {
    if (active === -1) return;
    mark(active, false);
    active = -1; pinned = false; anchor = null;
    card.classList.remove('is-open');
    if (!stage.matches(':focus-within')) spdT = 1;
    tx = ty = 0;
  }
  function frameStatic() { if (reduced) { render(); pulseFrame(0); } }

  // partners and the core share one set of handlers (index -2 is the core)
  [...nodes.map((b, i) => [b, i]), [core, CORE]].forEach(([b, i]) => {
    b.addEventListener('pointerdown', () => { ptrDown = true; });
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open(i, 'hover'); });
    b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !pinned && active === i && !b.matches(':focus-visible')) close(); });
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) open(i, 'focus'); });
    b.addEventListener('blur', e => {
      ptrDown = false;
      if (e.relatedTarget && stage.contains(e.relatedTarget)) return;
      if (active === i) close();
    });
    b.addEventListener('click', e => {
      ptrDown = false;
      if (active === i && (pinned || e.pointerType === 'touch' || e.pointerType === 'pen')) close();
      else if (active === i) pinned = true;
      else open(i, 'pin');
    });
  });
  document.addEventListener('pointerdown', e => { if (active !== -1 && !e.target.closest('.p-item, .p-core')) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && active !== -1) { close(); stage.contains(document.activeElement) && document.activeElement.blur(); } });
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mx = (e.clientX / innerWidth - 0.5) * 2; my = (e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });

  let rt; const onResize = () => { clearTimeout(rt); rt = setTimeout(measure, 100); };
  addEventListener('resize', onResize);
  addEventListener('load', measure);
  if ('ResizeObserver' in window) new ResizeObserver(onResize).observe(stage);
  mobile.addEventListener && mobile.addEventListener('change', () => { card.style.transform = ''; measure(); });
  measure();

  // ---------- reduced motion: a still orbit, lines drawn, cards on hover/focus/tap ----------
  if (reduced) {
    pulseFrame(0);
    pulses.forEach(p => { p.style.opacity = 0; });
    return;
  }

  // ---------- entry: core first, lines draw, partners pop out along their lines ----------
  const play = () => {
    if (started) return; started = true;
    measure();
    gsap.set(peaks, { y: 90 });
    gsap.set(sun, { scale: 0.6, opacity: 0, svgOrigin: '421 409' });
    gsap.set(shards, { opacity: 0 });
    const tl = gsap.timeline();
    tl.to(disc, { opacity: 1, duration: 0.7, ease: 'power2.out' }, 0)
      .to(rings, { opacity: (i) => (i ? 0.28 : 0.5), duration: 1.2, ease: 'power1.out' }, 0.2)
      .to(sun, { scale: 1, opacity: 1, duration: 0.9, ease: 'power3.out' }, 0.15)
      .to(peaks, { y: 0, duration: 1.0, ease: 'power3.out', stagger: 0.14 }, 0.55)
      .to(shards, { opacity: 1, duration: 0.5, stagger: 0.12, ease: 'power1.out' }, 1.35)
      .fromTo(shards, { fill: '#FFF3CF' }, { fill: '#C8A05A', duration: 0.9, stagger: 0.12, ease: 'power1.inOut' }, 1.35)
      .to(lines, { strokeDashoffset: 0, duration: 1.0, ease: 'power2.inOut', stagger: 0.12 }, 0.9)
      .add(() => {
        E.forEach((o, i) => gsap.to(o, { v: 1, duration: 1.1, ease: 'power3.out', delay: i * 0.16 }));
      }, 1.7);
  };

  const setLayers = on => {
    items.forEach(li => { li.style.willChange = on ? 'transform' : ''; });
    tilt.style.willChange = on ? 'transform' : '';
    root.classList.toggle('p-off', !on);
    root.closest('.partnerships')?.classList.toggle('p-off', !on);
  };
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; setLayers(visible); if (visible) { measure(); } }, { rootMargin: '10% 0px 10% 0px' }).observe(stage);
  new IntersectionObserver(([en]) => { if (en.isIntersecting) play(); }, { threshold: 0.3 }).observe(stage);

  // focus anywhere inside the stage also holds the orbit still
  stage.addEventListener('focusin', () => { spdT = 0; });
  stage.addEventListener('focusout', e => { if (!stage.contains(e.relatedTarget) && active === -1) spdT = 1; });

  let last = 0;
  gsap.ticker.add(time => {
    if (document.hidden || !visible) return;
    const dt = Math.min(time - last, 0.1); last = time;
    if (dt <= 0) return;
    spd += (spdT - spd) * (1 - Math.exp(-dt / 0.12));
    if (spd < 0.002 && spdT === 0) spd = 0;
    theta += OMEGA * dt * spd; clock += dt * spd;
    render();
    moveCard();
    pulseFrame(time);
    // core: slight tilt toward the pointer (or toward the open partner)
    const gx = active !== -1 ? tx : mx * 4, gy = active !== -1 ? ty : my * -3;
    cxT += (gx - cxT) * 0.07; cyT += (gy - cyT) * 0.07;
    tilt.style.transform = `perspective(700px) rotateX(${cyT.toFixed(2)}deg) rotateY(${cxT.toFixed(2)}deg)`;
  });
}
