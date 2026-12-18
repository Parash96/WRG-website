import { gsap } from 'gsap';
import data from '../data/ring-captions.json';
import { lenis, reduced } from './smooth.js';

const q = (s, r = document) => r.querySelector(s);
const STEP = 30;                 // deg between cards on the drum
const CYCLE = 3.5, GLIDE = 1.1;  // s: a card holds in the frame, then eases one step down in ~1.1s
const glide = gsap.parseEase('power3.inOut');
const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

// Hero: line-mask entrance for the copy, WRG letters that fall and settle, and the picture drum that turns
// top to bottom. The settled composition is plain CSS (no JS, reduced motion); this only moves it.
// Cards: rotateX(theta) translateZ(R) inside a container pushed back by R, so the centre card is flat at z = 0.
// theta = ((i * STEP + offset + 180) mod 360) - 180, so card 0 starts flat in the centre.
export function init() {
  const hero = q('#hero');
  if (reduced) { setupPop(hero, null); return { play() {} }; }
  const rich = matchMedia('(min-width: 821px) and (pointer: fine)').matches;
  const spans = gsap.utils.toArray('.hero-title .line > span');
  gsap.set(spans, { yPercent: 110, rotate: 2, transformOrigin: '0% 100%' });
  q('.hero-title').style.visibility = 'visible';

  // Copy drifts up and fades as the page scrolls away.
  const area = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
  gsap.to('.hero-copy', { yPercent: -6, opacity: 0.2, ease: 'none', scrollTrigger: { ...area, end: 'bottom 20%' } });

  const col = q('.hero-col');
  const drum = q('.hc-drum', col);
  const cards = gsap.utils.toArray('.hc', col);
  const N = cards.length;
  const label = q('.hc-label', col), nameEl = q('.hc-name', col), noEl = q('.hc-no', col);
  let R = 600, offset = 0, phase = 0, shown = -1, labelTimer = 0;
  let on = true, drumBusy = false, vis = true;
  let tx = 0, ty = 0, tgx = 0, tgy = 0;

  const measure = () => { R = cards[0].offsetHeight * 2.044; };
  const render = () => {
    let best = 0, bestA = 999;
    for (let i = 0; i < N; i++) {
      // wrap into (-180, 180]; offset only ever decreases, so every card travels downward
      let a = ((i * STEP + offset + 180) % 360 + 360) % 360 - 180;
      const abs = Math.abs(a);
      const o = abs >= 80 ? 0 : 1 - smooth(38, 80, abs);
      const c = cards[i];
      c.style.transform = `rotateX(${a.toFixed(2)}deg) translateZ(${R.toFixed(1)}px)`;
      c.style.opacity = o < 0.01 ? '0' : o.toFixed(3);
      c.style.visibility = o < 0.01 ? 'hidden' : 'visible';
      if (abs < bestA) { bestA = abs; best = i; }
    }
    drum.style.transform = `rotateX(${tx.toFixed(2)}deg) rotateY(${ty.toFixed(2)}deg) translateZ(${(-R).toFixed(1)}px)`;
    if (best !== shown) setLabel(best);
  };
  const setLabel = i => {
    const first = shown < 0;
    shown = i;
    clearTimeout(labelTimer);
    const apply = () => {
      nameEl.textContent = cards[i].dataset.label;
      noEl.textContent = `${String(i + 1).padStart(2, '0')} / ${N}`;
      label.classList.remove('is-swap');
    };
    if (first) { apply(); return; }
    label.classList.add('is-swap');
    labelTimer = setTimeout(apply, 200);
  };
  measure();
  render();
  addEventListener('resize', () => { measure(); render(); });

  // The picture pop-up pauses the drum and turns the chosen card to the centre; closing resumes from that held step.
  const st = { o: 0, tx: 0, ty: 0 };
  let turn = null;
  const ctl = {
    hold(i) {
      on = false;
      const m = i + N * Math.round((-offset / STEP - i) / N);
      st.o = offset; st.tx = tx; st.ty = ty;
      if (turn) turn.kill();
      turn = gsap.to(st, { o: -m * STEP, tx: 0, ty: 0, duration: 0.7, ease: 'power3.inOut', onUpdate() { offset = st.o; tx = st.tx; ty = st.ty; render(); } });
    },
    release() {
      if (turn) turn.kill();
      const m = Math.round(-offset / STEP);
      phase = (((m % 120) + 120) % 120) * CYCLE;
      tgx = 0; tgy = 0;
      on = true;
    },
  };
  const popApi = setupPop(hero, ctl);

  // Pause whenever the hero is off-screen, the tab is hidden, or the picture drum below holds the screen.
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe(hero);
  const drumEl = q('.drum');
  if (drumEl) new IntersectionObserver(([e]) => { drumBusy = e.intersectionRatio >= 0.5; }, { threshold: [0, 0.25, 0.5, 0.75] }).observe(drumEl);

  // Pointer over the hero tilts the column a few degrees (lerped).
  if (rich) {
    hero.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || popApi.isOpen()) return;
      const r = hero.getBoundingClientRect();
      tgy = ((e.clientX - r.left) / r.width - .5) * 6;
      tgx = -((e.clientY - r.top) / r.height - .5) * 6;
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { tgx = 0; tgy = 0; });
  }

  let boost = 1;
  gsap.ticker.add((_, dtms) => {
    if (!on || !vis || drumBusy || document.hidden) return;
    const dt = Math.min(dtms / 1000, 0.05);
    const v = lenis ? Math.abs(lenis.velocity) : 0;
    const target = Math.min(2.2, 1 + v / 20);
    boost += (target - boost) * (1 - Math.exp(-dt / (target > boost ? 0.15 : 0.5)));
    phase += boost * dt;                    // glide-and-hold: hold, then one eased step down (theta decreases)
    const n = Math.floor(phase / CYCLE), f = phase - n * CYCLE, g = Math.max(0, (f - (CYCLE - GLIDE)) / GLIDE);
    offset = -STEP * (n + glide(Math.min(1, g)));
    if (n >= 120) phase -= 120 * CYCLE;      // 120 steps = 10 full turns: same picture, small numbers
    const k = 1 - Math.exp(-dt / 0.2);
    tx += (tgx - tx) * k; ty += (tgy - ty) * k;
    render();
  });

  // Letters: W, R, G drop in one after another from above the viewport, bounce and stay put in their CSS poses.
  const letters = gsap.utils.toArray('.hero-wrg .wl');
  const fall = () => {
    const tl = gsap.timeline();
    const H = hero.offsetHeight;
    letters.forEach((el, i) => {
      const inner = q('.wl-in', el);
      const lh = el.offsetHeight;
      const t0 = i * 0.18;
      const dir = i % 2 ? 1 : -1;
      const lt = gsap.timeline();
      lt.fromTo(inner, { y: -(H + lh * 0.6), rotation: dir * (38 + i * 10) }, { y: 0, rotation: 0, duration: 0.78, ease: 'power2.in' })
        .to(inner, { y: -lh * 0.05, duration: 0.17, ease: 'power1.out' })
        .to(inner, { y: 0, duration: 0.17, ease: 'power1.in' })
        .to(inner, { y: -lh * 0.016, duration: 0.09, ease: 'power1.out' })
        .to(inner, { y: 0, duration: 0.09, ease: 'power1.in', onComplete() { inner.style.transform = 'none'; } });
      tl.add(lt, t0);
    });
    return tl;
  };
  // Under .js the letters rest above the viewport (CSS); gsap takes over from there.

  return {
    play() {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      tl.to(spans, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.08 }, 0.2)
        .fromTo(col, { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out', clearProps: 'transform' }, 0.45)
        .add(fall(), 0.1);
      if (!rich) return tl;
      // Clip and rise, never opacity: the copy keeps full contrast the whole way in.
      const rise = (sel, at, d) => tl.fromTo(sel, { clipPath: 'inset(-10px -10px 100% -10px)', y: 16 }, { clipPath: 'inset(-10px -10px -10px -10px)', y: 0, duration: d, ease: 'power3.out' }, at);
      rise('.hero .eyebrow', 0.1, 0.8);
      rise('.hero-lede', 0.5, 0.9);
      return tl;
    },
  };
}

// ---------- Picture pop-up ----------
// Each card is a button. Opening shrinks and lifts the column (the .hc-stage wrapper; the drum is never touched
// except to pause and turn it) and raises a non-modal dialog from the bottom. Any press outside it reverses all.
const url = path => import.meta.env.BASE_URL + path.replace(/^\//, '');
const key = f => f.split('/').pop().replace(/-\d+\.webp$/, '');
const SECTOR = { 'sector-energy': 'energy-hydropower', 'sector-engineering': 'engineering-construction', 'sector-healthcare': 'healthcare', 'sector-manufacturing': 'manufacturing-distilleries', 'sector-trading': 'trading-lifestyle', 'sector-distribution': 'consumer-distribution' };
const CAPS = Object.fromEntries(data.photos.map(p => [key(p.src), p]));

function setupPop(hero, ctl) {
  const col = q('.hero-col'), stage = q('.hc-stage', col), frame = q('.hc-frame', col);
  const pop = q('#hero-pop'), body = q('.hp-body', pop);
  const img = q('.hp-img', pop), noEl = q('.hp-no', pop), nameEl = q('.hp-name', pop), capEl = q('.hp-cap', pop), link = q('.hp-link', pop);
  const cards = gsap.utils.toArray('.hc', col);
  const N = cards.length;
  const mobile = () => matchMedia('(max-width: 820px)').matches;
  let open = false, cur = -1, downInPop = false, y0 = 0, tok = 0, tl = null;
  const api = { isOpen: () => open };
  // cards that are fully faded are not targets (the drum's own render() keeps visibility in step once it runs)
  cards.forEach(c => { if (parseFloat(c.style.opacity) < 0.01) c.style.visibility = 'hidden'; });

  const fill = i => {
    const c = cards[i], info = CAPS[key(c.querySelector('img').getAttribute('src'))];
    const slug = SECTOR[key(c.querySelector('img').getAttribute('src'))];
    noEl.textContent = `${String(i + 1).padStart(2, '0')} / ${N}`;
    nameEl.textContent = info ? info.name : c.dataset.label;
    capEl.textContent = info ? info.text : '';
    capEl.hidden = !info;
    img.alt = info ? info.alt : '';
    img.src = c.querySelector('img').src;
    if (info) { img.width = info.w; img.height = info.h; }
    if (slug) { link.href = url(`sectors/${slug}.html`); link.textContent = 'Explore the sector \u2192'; link.hidden = false; }
    else if (info && /^partner-/.test(key(info.src))) { link.href = '#partnerships'; link.textContent = 'See our partners \u2192'; link.hidden = false; }
    else { link.hidden = true; link.removeAttribute('href'); }
    return info;
  };
  // the card's own picture shows at once; the large file swaps in when it has decoded
  const upgrade = i => {
    const info = CAPS[key(cards[i].querySelector('img').getAttribute('src'))];
    if (!info) return;
    const im = new Image(); im.src = url(info.src);
    (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => { if (open && cur === i) img.src = im.src; });
  };

  // where the shrunken column sits: centred in the band between the nav and the pop-up's top edge
  const place = () => {
    const hr = hero.getBoundingClientRect(), nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72;
    const m = mobile();
    const top = m ? nav + 6 : hr.top + nav + 6;
    const bottom = m ? innerHeight - pop.offsetHeight : hr.top + pop.offsetTop;
    const band = Math.max(120, bottom - top - 12);
    const fr = frame.getBoundingClientRect();
    const scale = Math.max(0.38, Math.min(m ? 0.52 : 0.62, band / (fr.height + 12)));
    const cy = fr.top + fr.height / 2;
    return { scale, y: (top + (bottom - top) / 2 - 4) - cy };
  };

  const doOpen = i => {
    open = true; y0 = scrollY; cur = i;
    hero.classList.add('is-pop');
    pop.hidden = false;
    gsap.set(pop, reduced ? { opacity: 0 } : { yPercent: 118 });
    fill(i);
    upgrade(i);
    ctl && ctl.hold(i);
    const { scale, y } = place();
    gsap.set(stage, { transformOrigin: '50% 50%' });
    tl && tl.kill();
    if (reduced) {
      gsap.set(stage, { scale, y });
      tl = gsap.to(pop, { opacity: 1, duration: 0.3 });
    } else {
      tl = gsap.timeline();
      tl.to(stage, { scale, y, duration: 0.7, ease: 'power3.inOut' }, 0)
        .to(pop, { yPercent: 0, duration: 0.7, ease: 'power3.inOut' }, 0);
    }
    nameEl.focus({ preventScroll: true });
  };
  const doSwap = i => {
    if (i === cur) return;
    const t = ++tok;
    cur = i;
    ctl && ctl.hold(i);
    gsap.to(body, { opacity: 0, duration: reduced ? 0.01 : 0.12, onComplete: () => {
      if (t !== tok || !open) return;
      fill(i); upgrade(i);
      gsap.to(body, { opacity: 1, duration: reduced ? 0.01 : 0.2 });
    } });
  };
  const close = (refocus, instant) => {
    if (!open) return;
    open = false; tok++;
    hero.classList.remove('is-pop');
    const from = cards[cur];
    tl && tl.kill();
    const done = () => { pop.hidden = true; gsap.set(pop, { clearProps: 'transform,opacity' }); gsap.set(stage, { clearProps: 'transform' }); gsap.set(body, { clearProps: 'opacity' }); };
    ctl && ctl.release();
    if (instant) done();
    else if (reduced) { gsap.set(stage, { clearProps: 'transform' }); tl = gsap.to(pop, { opacity: 0, duration: 0.2, onComplete: done }); }
    else {
      tl = gsap.timeline({ onComplete: done });
      tl.to(pop, { yPercent: 118, duration: 0.55, ease: 'power3.in' }, 0)
        .to(stage, { scale: 1, y: 0, duration: 0.7, ease: 'power3.inOut' }, 0);
    }
    if (refocus) {
      const target = from && getComputedStyle(from).visibility !== 'hidden' ? from : col;
      if (target === col) col.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  };

  cards.forEach((c, i) => c.addEventListener('click', () => { if (open) doSwap(i); else doOpen(i); }));
  q('.hp-x', pop).addEventListener('click', () => close(true));
  document.addEventListener('pointerdown', e => {
    downInPop = !!(e.target.closest && e.target.closest('#hero-pop'));
  }, true);
  // a press that starts outside the pop-up and is not on a card closes it (click, so a touch scroll does not)
  document.addEventListener('click', e => {
    if (!open) return;
    const t = e.target;
    if (downInPop || !t.closest || t.closest('#hero-pop') || t.closest('.hc')) return;
    close(false);
  });
  document.addEventListener('keydown', e => { if (open && e.key === 'Escape') { e.preventDefault(); close(true); } });
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) close(false, true); }).observe(hero);
  addEventListener('pagehide', () => close(false, true));
  let wasMobile = mobile();
  addEventListener('resize', () => { const m = mobile(); if (m !== wasMobile) { wasMobile = m; close(false, true); } else if (open) close(false, true); });
  addEventListener('scroll', () => { if (open && mobile() && Math.abs(scrollY - y0) > innerHeight * 0.25) close(false); }, { passive: true });
  return api;
}
