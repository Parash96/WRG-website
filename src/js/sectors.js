// Sectors: a 3D ring of eight cards.
// ONE angle drives everything. On desktop that angle comes only from the scroll progress of a sticky
// runway; drag, keys, buttons and card clicks all move the page scroll (lenis.scrollTo) and never set the
// angle directly. On phones the ring is not pinned, so there the angle is set directly (swipe, buttons, auto-turn).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { lenis, reduced } from './smooth.js';
import { leaveTo, isPlainClick } from './transition.js';
import '../styles/wipe.css';

gsap.registerPlugin(ScrollTrigger, SplitText);

const DESK = '(min-width: 821px) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
const MOB = '(prefers-reduced-motion: no-preference) and (not ((min-width: 821px) and (pointer: fine)))';

// Lines shown under the ring. Every "t" is copied word for word from the WRG Group Profile (page in "pg");
// every figure ("fig") is a number printed in the profile. No dates, nothing attributed to a person.
const QUOTES = [
  /* 01 International Representation */ [
    { t: 'With a legacy of four decades in delivering exceptional local representation and logistics services', pg: 6 },
    { fig: 'USD 600M', cap: 'of business secured for foreign principals', pg: 6 },
    { t: 'METTA Services excels in identifying, promoting, securing, and managing diverse business opportunities.', pg: 6 },
  ],
  /* 02 Energy & Hydropower */ [
    { t: 'The group is one of the major promoters of Upper Solu Hydro-Electric Company (USHEC).', pg: 7 },
    { fig: '73.5 MW', cap: 'installed capacity of the Middle Mewa project', pg: 7 },
    { t: 'The group is also an investor in the Samling Power Company Limited.', pg: 7 },
  ],
  /* 03 Engineering & Construction */ [
    { t: 'ICCL focuses on challenging civil engineering and tunneling work, owning specialized equipment for such projects.', pg: 8 },
    { fig: 'EUR 25M', cap: 'construction equipment fleet', pg: 8 },
    { t: 'The company is equipped to handle all electromechanical requirements across various infrastructure projects', pg: 8 },
  ],
  /* 04 Manufacturing */ [
    { t: 'Highland Distillery is a prominent player in Nepal’s alcoholic beverage industry', pg: 9 },
    { fig: '3 distilleries', cap: 'in Kathmandu, Narayangadh and Abukhareni', pg: 9 },
  ],
  /* 05 Consumer Distribution */ [
    { t: 'Our comprehensive distribution network ensures that we can efficiently reach customers in every corner of the country.', pg: 10 },
    { fig: '60+ retail partners', cap: 'across Nepal for our fashion brand, Kilometer', pg: 11 },
    { t: 'Kilometer boasts a robust network of over 60 retail partners across Nepal, ensuring widespread availability and accessibility.', pg: 11 },
  ],
  /* 06 Trading & Lifestyle */ [
    { t: 'WRG is a key importer of luxury lifestyle products, specializing in premium goods that enhance modern living.', pg: 11 },
    { t: 'WRG has collaborated with Steel-land, a prestigious Chinese furniture manufacturer, to support and execute various high-end real estate projects.', pg: 11 },
  ],
  /* 07 Healthcare */ [
    { t: 'WRG Medtech emphasizes solution design, installation, commissioning, training, and long-term technical support', pg: 15 },
    { fig: '5 brands', cap: 'Comen, Jinshan, SWS, MinFound and Gient', pg: 14 },
    { t: 'WRG Medtech Solutions has partnered with Gient, the world’s largest medical waste management company, to introduce industry-leading medical waste treatment technologies in Nepal.', pg: 15 },
  ],
  /* 08 Automobile */ [
    { t: 'Together, we aim to support Nepal’s urban infrastructure development and contribute to a cleaner, safer, and more sustainable future.', pg: 16 },
    { fig: 'Exclusive', cap: 'distributor of Kaili Group Hubei’s new-energy utility vehicles in Nepal', pg: 16 },
  ],
];
const CYCLE = 7; // seconds between lines
const pad = n => String(n).padStart(2, '0');
const mod = (n, m) => ((n % m) + m) % m;

// From the first frame only the front card is a live link (the ring starts on card 01); the rest get their href
// back one at a time as they come to the front. Without JS or with reduced motion all eight stay plain links.
if (!reduced) document.querySelectorAll('.sectors-track .panel').forEach((c, i) => {
  c.dataset.href = c.getAttribute('href');
  if (i) { c.removeAttribute('href'); c.tabIndex = -1; }
});

export function init() {
  const sectors = document.querySelector('[data-sectors]');
  if (!sectors || reduced) return;
  const runway = sectors.closest('.sectors-runway');
  const stage = sectors.querySelector('.ring-stage');
  const ring = sectors.querySelector('.ring');
  const cards = gsap.utils.toArray('.panel', ring);
  const N = cards.length, STEP = 360 / N;
  const quote = sectors.querySelector('[data-quote]');
  const countEl = sectors.querySelector('.ring-count');
  const fillEl = sectors.querySelector('.ring-fill');
  const prevBtn = sectors.querySelector('[data-ring="prev"]');
  const nextBtn = sectors.querySelector('[data-ring="next"]');
  const autoBtn = sectors.querySelector('[data-ring="auto"]');
  if (!runway || !stage || !ring || !quote) return;

  stage.setAttribute('role', 'group');
  stage.setAttribute('aria-roledescription', 'carousel');
  stage.setAttribute('aria-label', 'Sectors. Use the arrow keys, buttons or drag to turn.');
  stage.tabIndex = 0;
  cards.forEach(c => { c.draggable = false; c.querySelectorAll('img').forEach(i => { i.draggable = false; }); });
  cards.forEach(c => { c.dataset.href = c.dataset.href || c.getAttribute('href'); });
  const data = cards.map((c, i) => ({ no: pad(i + 1), name: c.querySelector('.h3').innerHTML, href: c.dataset.href }));

  /* ---------- render: the single place that turns angle into pixels ---------- */
  const setRot = gsap.quickSetter(ring, 'rotationY', 'deg');
  const setOp = cards.map(c => gsap.quickSetter(c, 'opacity'));
  const setFill = gsap.quickSetter(fillEl, 'scaleX');
  const state = { base: 0 }; // degrees; card i is in front at i * STEP
  const intro = { v: 78 };    // entrance sweep, visual only
  let active = -1, far = cards.map(() => false), splits = [];
  let isDesk = false;

  const render = () => {
    const a = state.base + intro.v;
    setRot(-a);
    for (let i = 0; i < N; i++) {
      const d = Math.abs(mod(i * STEP - a + 180, 360) - 180);
      const o = d < 8 ? 1 : Math.pow(Math.max(0, 1 - d / 100), 1.4);
      setOp[i](o);
      const f = d > 100;
      if (f !== far[i]) { far[i] = f; cards[i].classList.toggle('is-far', f); }
    }
    setFill(Math.min(1, Math.max(0, state.base / (STEP * (N - 1)))));
    const idx = mod(Math.round(state.base / STEP), N);
    if (idx !== active) setActive(idx);
  };

  function setActive(idx) {
    const first = active < 0;
    active = idx;
    cards.forEach((c, i) => {
      const dist = Math.min(mod(i - idx, N), mod(idx - i, N));
      c.classList.toggle('is-front', i === idx);
      // Cursor cue: the front card says "Open", its neighbours say "Go"; the rest fall back to the stage's "Drag".
      if (i === idx) c.setAttribute('data-cursor', 'Open');
      else if (isDesk ? Math.abs(i - idx) === 1 : dist === 1) c.setAttribute('data-cursor', 'Go');
      else c.removeAttribute('data-cursor');
      // One tab stop: only the front card is in the tab order; the others still take a click or tap (which turns the ring).
      // Only the front card is a live link; the others lose their href while they sit in the ring (they just turn it).
      if (i === idx) { c.removeAttribute('tabindex'); c.setAttribute('href', c.dataset.href); } else { c.setAttribute('tabindex', '-1'); c.removeAttribute('href'); }
      const side = dist <= 1;
      if (side) c.removeAttribute('inert'); else c.setAttribute('inert', '');
      if (i === idx) c.removeAttribute('aria-hidden'); else c.setAttribute('aria-hidden', 'true');
    });
    countEl.textContent = `${pad(idx + 1)} / ${pad(N)}`;
    const atStart = isDesk && idx === 0, atEnd = isDesk && idx === N - 1;
    prevBtn.setAttribute('aria-disabled', String(atStart));
    nextBtn.setAttribute('aria-disabled', String(atEnd));
    showQuote(idx, !first);
  }

  /* ---------- the quote under the ring: lines cycle slowly, words rise through a mask, a gold rule draws ---------- */
  const qEl = k => quote.querySelector(`[data-q="${k}"]`);
  const rule = quote.querySelector('.rq-rule');
  let qIdx = -1, qLine = 0, qSplits = [], qTl = null, silent = false, qHold = false, qInView = true;
  const MASK_PAD = m => { m.style.paddingBottom = '.14em'; m.style.marginBottom = '-.14em'; };
  const lineHtml = it => it.fig
    ? `<p class="rq-fig"><strong>${it.fig}</strong><span>${it.cap}</span></p>`
    : `<p class="rq-line">\u201C${it.t}\u201D</p>`;
  const link = qEl('link');
  link.addEventListener('click', e => { if (isPlainClick(e, link)) { e.preventDefault(); leaveTo(link.href); } });

  function paintLine(animate) {
    const it = QUOTES[qIdx][qLine];
    qEl('text').innerHTML = lineHtml(it);
    if (!animate) return;
    const parts = it.fig ? [qEl('text').querySelector('strong'), qEl('text').querySelector('span')] : [qEl('text').querySelector('.rq-line')];
    const splits = parts.map(el => new SplitText(el, { type: 'lines,words', mask: 'lines', linesClass: 'rq-l', wordsClass: 'rq-w', aria: 'none' }));
    splits.forEach(sp => sp.masks && sp.masks.forEach(MASK_PAD));
    qSplits = splits;
    const done = () => { splits.forEach(sp => sp.revert()); qSplits = []; };
    qTl
      .from(splits.flatMap(sp => sp.words), { yPercent: 115, duration: 0.85, ease: 'power3.out', stagger: 0.035 }, 0)
      .fromTo(qEl('src'), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, 0.25)
      .fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'power3.inOut' }, 0.1)
      .call(done);
  }

  function showQuote(i, animate) {
    const changed = i !== qIdx;
    qIdx = i; qLine = 0;
    const d = data[i];
    if (qTl) qTl.kill();
    const all = [qEl('text'), qEl('src'), qEl('no'), qEl('name'), link];
    gsap.killTweensOf(all.concat(rule));
    qSplits.forEach(sp => sp.revert()); qSplits = [];
    const swap = () => {
      gsap.set(all, { clearProps: 'opacity,transform' });
      qEl('no').textContent = `${d.no} / ${pad(N)}`;
      qEl('name').innerHTML = d.name;
      link.href = d.href;
      qTl = gsap.timeline();
      paintLine(animate);
      if (animate) qTl.fromTo([qEl('no'), qEl('name'), link], { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.07 }, 0);
    };
    if (animate && changed && qEl('text').firstElementChild) {
      qTl = gsap.timeline({ onComplete: swap }).to(all, { opacity: 0, y: -12, duration: 0.3, ease: 'power2.in' }, 0);
    } else swap();
    if (animate && !silent) qEl('live').textContent = `${d.name.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&')}, sector ${i + 1} of ${N}`;
    cycle.restart(true);
  }

  function nextLine() {
    const lines = QUOTES[qIdx];
    if (qHold || !qInView || document.hidden || lines.length < 2) { cycle.restart(true); return; }
    const out = [qEl('text'), qEl('src')];
    if (qTl) qTl.kill();
    qTl = gsap.timeline({ onComplete: () => {
      qLine = (qLine + 1) % lines.length;
      gsap.set(out, { clearProps: 'opacity,transform' });
      qTl = gsap.timeline();
      paintLine(true);
    } }).to(out, { opacity: 0, y: -12, duration: 0.35, ease: 'power2.in' });
    cycle.restart(true);
  }
  const cycle = gsap.delayedCall(CYCLE, nextLine);
  quote.addEventListener('pointerenter', () => { qHold = true; });
  quote.addEventListener('pointerleave', () => { qHold = false; });
  quote.addEventListener('focusin', () => { qHold = true; });
  quote.addEventListener('focusout', () => { qHold = false; });
  new IntersectionObserver(([en]) => { qInView = en.isIntersecting; }, { threshold: 0.2 }).observe(stage);

  /* ---------- shared interaction: drag, click, keys; the mode decides what "move" means ---------- */
  function bind(api) {
    let pid = null, sx = 0, sy = 0, decided = false, dragging = false, lastX = 0, lastT = 0, vx = 0, suppress = false;
    const pxPerCard = () => cards[0].offsetWidth * 0.8;

    const down = e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      pid = e.pointerId; sx = lastX = e.clientX; sy = e.clientY; lastT = e.timeStamp; vx = 0; decided = false; dragging = false;
      api.interacted();
    };
    const move = e => {
      if (e.pointerId !== pid) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!decided) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return; // 6px: below this it is a click, not a drag
        decided = true;
        if (Math.abs(dy) > Math.abs(dx)) { pid = null; return; } // vertical intent: the page scrolls
        dragging = true;
        stage.setPointerCapture(e.pointerId);
        stage.classList.add('is-drag');
        api.dragStart();
      }
      if (!dragging) return;
      const dt = Math.max(1, e.timeStamp - lastT);
      vx = 0.8 * vx + 0.2 * ((e.clientX - lastX) / dt);
      lastX = e.clientX; lastT = e.timeStamp;
      api.dragMove(dx / pxPerCard());
    };
    const up = e => {
      if (e.pointerId !== pid) return;
      pid = null;
      if (!dragging) return;
      dragging = false;
      suppress = true; setTimeout(() => { suppress = false; }, 60);
      stage.classList.remove('is-drag');
      api.dragEnd(vx / pxPerCard()); // cards per ms
    };
    const click = e => {
      const c = e.target.closest && e.target.closest('.panel');
      if (suppress) { if (c) e.preventDefault(); return; } // the click that ends a drag never opens a page
      if (!c || !ring.contains(c)) return;
      if (!isPlainClick(e, c)) return;                     // ctrl/cmd/shift click: the browser opens it in a new tab
      const i = cards.indexOf(c);
      e.preventDefault();
      if (i === api.index()) { leaveTo(c.dataset.href); return; }  // the front card opens its page
      if (isDesk && Math.abs(i - api.index()) > 1) return; // the runway is linear: card 08 only sits beside 01 visually
      api.interacted(); api.goTo(api.nearest(i));          // a side card turns the ring to it
    };
    const key = e => {
      if (e.target.closest('.ring-quote')) return;
      const k = e.key;
      let to = null;
      if (k === 'ArrowRight') to = api.index() + 1;
      else if (k === 'ArrowLeft') to = api.index() - 1;
      else if (k === 'Home') to = 0;
      else if (k === 'End') to = N - 1;
      if (to === null) return;
      e.preventDefault();
      api.interacted();
      api.goTo(api.nearest(to));
    };
    const onPrev = () => { api.interacted(); api.goTo(api.nearest(api.index() - 1)); };
    const onNext = () => { api.interacted(); api.goTo(api.nearest(api.index() + 1)); };

    stage.addEventListener('pointerdown', down);
    stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
    stage.addEventListener('click', click);
    sectors.addEventListener('keydown', key);
    prevBtn.addEventListener('click', onPrev);
    nextBtn.addEventListener('click', onNext);
    return () => {
      stage.removeEventListener('pointerdown', down);
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerup', up);
      stage.removeEventListener('pointercancel', up);
      stage.removeEventListener('click', click);
      sectors.removeEventListener('keydown', key);
      prevBtn.removeEventListener('click', onPrev);
      nextBtn.removeEventListener('click', onNext);
      stage.classList.remove('is-drag');
    };
  }

  /* ---------- entrance sweep (once, whichever mode first sees the ring) ---------- */
  let introStarted = false;
  const startIntro = () => {
    if (introStarted) return;
    introStarted = true;
    gsap.to(intro, { v: 0, duration: 2, ease: 'power3.out', onUpdate: render });
  };
  ScrollTrigger.create({ trigger: stage, start: 'top 88%', once: true, onEnter: startIntro });
  render();

  // Skyline band behind the quote: a slow transform-only drift while the section scrolls past.
  const sky = document.querySelector('.sectors-sky .sky-in');
  if (sky) gsap.fromTo(sky, { yPercent: -3 }, { yPercent: 3, ease: 'none', scrollTrigger: { trigger: runway.parentElement, start: 'top bottom', end: 'bottom bottom', scrub: true } });

  const mm = gsap.matchMedia();

  /* ---------- desktop: scroll is the only source of the angle ---------- */
  mm.add(DESK, () => {
    isDesk = true;
    active = -1;
    let progressing = true;
    const st = ScrollTrigger.create({
      trigger: runway, start: 'top top', end: 'bottom bottom', refreshPriority: 1, invalidateOnRefresh: true,
      onUpdate: self => { state.base = self.progress * (N - 1) * STEP; render(); },
      onRefresh: self => { state.base = self.progress * (N - 1) * STEP; render(); },
    });
    const span = () => st.end - st.start;
    const perCard = () => span() / (N - 1);
    const yFor = i => st.start + i * perCard();
    const cur = () => (lenis ? lenis.scroll : scrollY);
    const to = (y, o = {}) => {
      if (lenis) lenis.scrollTo(y, { force: true, ...o });
      else scrollTo({ top: y, behavior: o.immediate ? 'auto' : 'smooth' });
    };
    const ease = t => 1 - Math.pow(1 - t, 3);
    let y0 = 0;
    const api = {
      interacted() {},
      index: () => mod(Math.round(state.base / STEP), N),
      nearest: i => Math.max(0, Math.min(N - 1, i)),
      goTo: i => to(yFor(Math.max(0, Math.min(N - 1, i))), { duration: 1.1, easing: ease }),
      dragStart() { y0 = cur(); },
      dragMove(cards) { to(Math.max(st.start, Math.min(st.end, y0 - cards * perCard())), { immediate: true }); },
      dragEnd(v) {
        const f = (cur() - st.start) / perCard();
        const target = Math.round(f - v * 260); // a little inertia: v is cards per ms, so projected 260ms ahead
        api.goTo(Math.max(0, Math.min(N - 1, target)));
      },
    };
    const unbind = bind(api);

    // Snap to the nearest card once scrolling goes quiet inside the runway (not ScrollTrigger snap: it fights Lenis).
    let timer = 0;
    const snap = () => {
      if (!progressing) return;
      if (lenis && lenis.isScrolling) { timer = setTimeout(snap, 120); return; }
      const p = st.progress;
      if (p <= 0 || p >= 1) return;
      const f = (cur() - st.start) / perCard();
      const i = Math.round(f);
      if (Math.abs(f - i) > 0.02) to(yFor(i), { duration: 0.6, easing: ease });
    };
    const onScroll = () => { clearTimeout(timer); timer = setTimeout(snap, 150); };
    const off = lenis ? lenis.on('scroll', onScroll) : null;
    if (!lenis) addEventListener('scroll', onScroll, { passive: true });

    // Focus moving into the ring from the keyboard keeps the page where it is.
    return () => {
      progressing = false;
      clearTimeout(timer);
      if (off) off(); else removeEventListener('scroll', onScroll);
      unbind();
      st.kill();
      isDesk = false;
    };
  });

  /* ---------- phones and touch: not pinned, the angle is set directly ---------- */
  mm.add(MOB, () => {
    isDesk = false;
    active = -1;
    render();
    let autoOn = true, inView = false, hovering = false;
    let a0 = 0;
    const spin = to => {
      gsap.killTweensOf(state);
      gsap.to(state, { base: to * STEP, duration: 0.9, ease: 'power3.out', onUpdate: render });
    };
    const api = {
      interacted() { stopAuto(); },
      index: () => mod(Math.round(state.base / STEP), N),
      nearest: i => {
        // pick the copy of card i nearest the current angle so the ring takes the short way round
        const base = Math.round(state.base / STEP);
        return base + (mod(i - base + N / 2, N) - N / 2);
      },
      goTo: spin,
      dragStart() { gsap.killTweensOf(state); a0 = state.base; },
      dragMove(c) { state.base = a0 - c * STEP; render(); },
      dragEnd(v) { spin(Math.round((state.base - v * 260 * STEP) / STEP)); },
    };
    const unbind = bind(api);

    const setAuto = on => {
      autoOn = on;
      autoBtn.setAttribute('aria-pressed', String(on));
      autoBtn.setAttribute('aria-label', on ? 'Pause automatic rotation' : 'Start automatic rotation');
    };
    function stopAuto() { if (autoOn) setAuto(false); }
    const onAuto = () => setAuto(!autoOn);
    autoBtn.addEventListener('click', onAuto);
    setAuto(true);
    const io = new IntersectionObserver(([en]) => { inView = en.isIntersecting; }, { threshold: 0.4 });
    io.observe(stage);
    const enter = () => { hovering = true; }, leave = () => { hovering = false; };
    stage.addEventListener('pointerenter', enter);
    stage.addEventListener('pointerleave', leave);
    const tick = gsap.delayedCall(4.6, function loop() {
      if (autoOn && inView && !hovering && !sectors.contains(document.activeElement)) { silent = true; setTimeout(() => { silent = false; }, 1400); spin(Math.round(state.base / STEP) + 1); }
      tick.restart(true);
    });
    render();

    return () => {
      tick.kill(); io.disconnect();
      autoBtn.removeEventListener('click', onAuto);
      stage.removeEventListener('pointerenter', enter);
      stage.removeEventListener('pointerleave', leave);
      unbind();
      gsap.killTweensOf(state);
    };
  });
}
