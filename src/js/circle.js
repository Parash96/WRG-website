import { gsap } from 'gsap';
import { reduced } from './smooth.js';
import { CFG, CAST, TAU, pose, link, arm, wave, ARM_BASE } from './circle-math.js';

// The contact ring. The markup already holds the static picture (same maths, build-time); this
// module only turns the ring (one turn per 48 s), idles the figures and sends a wave of raised
// hands round it. One ticker, gated by IntersectionObserver + tab visibility; transform and
// opacity (and z-index for paint order) only. Reduced motion: drawn once, at rest.
const PERIOD = 48;          // seconds per turn
const WAVE = 7;             // seconds per wave lap

export function init() {
  const ring = document.querySelector('.circle');
  const stage = document.querySelector('.circle-stage');
  if (!ring || !stage) return;
  const figs = [...ring.querySelectorAll('.cf')];
  const arms = [...ring.querySelectorAll('.arm')];
  const hands = [...ring.querySelectorAll('.hand')];
  const N = figs.length, step = TAU / N, th0 = step / 2;
  let u = stage.clientWidth / 1000;
  let compact = false;
  let active = [...figs.keys()];      // indices of visible figures
  const f = n => Math.round(n * 100) / 100;

  const setCompact = on => {
    compact = on;
    ring.classList.toggle('is-compact', on);
    active = [...figs.keys()].filter(i => !on || i % 2 === 0);
    figs.forEach((el, i) => el.classList.toggle('is-off', on && i % 2 === 1));
    hands.forEach((el, i) => { const off = on && i % 2 === 1 || on && i === N - 1; el.classList.toggle('is-off', off); arms[2 * i].classList.toggle('is-off', off); arms[2 * i + 1].classList.toggle('is-off', off); });
  };
  const mq = matchMedia('(max-width: 820px)');
  const apply = () => { u = stage.clientWidth / 1000; setCompact(mq.matches); if (!ticking) render(th0, 0, 1); };
  let ticking = false;

  // theta: ring angle, t: idle clock, e: entrance progress 0..1 (staggered per figure)
  const render = (theta, t, e) => {
    const M = active.length, k = TAU / M;
    const P = active.map((fi, j) => pose(fi, theta + j * k, t));
    const ent = j => { const x = Math.min(1, Math.max(0, e * 1.9 - j * .08)); return 1 - Math.pow(1 - x, 3); };
    P.forEach((p, j) => {
      const el = figs[active[j]], en = ent(j);
      el.style.cssText = `transform:translate3d(${f(p.x * u)}px,${f((p.y + (1 - en) * 46) * u)}px,0) rotate(${f(p.rot)}deg) scale(${f(p.s)});opacity:${f(p.o * en)};z-index:${p.z}`;
      // links[j] joins active[j] and active[j+1]; stored on the elements at index = active[j]
      const q = P[(j + 1) % M], fi = active[j];
      const lift = t ? wave(j, t, M, WAVE) : 0;
      const l = link(p, q, lift);
      const o = f(l.o * Math.min(en, ent((j + 1) % M)));
      const A = arm(l.a, l.m), B = arm(l.b, l.m);
      const w = (el2, a) => { el2.style.cssText = `transform:translate3d(${f(a.x * u)}px,${f((a.y + (1 - en) * 46) * u)}px,0) rotate(${f(a.ang)}deg) scaleX(${f(a.len / ARM_BASE)});opacity:${o};z-index:${l.z}`; };
      w(arms[2 * fi], A); w(arms[2 * fi + 1], B);
      hands[fi].style.cssText = `transform:translate3d(${f(l.m.x * u)}px,${f((l.m.y + (1 - en) * 46) * u)}px,0) scale(${f(l.s)});opacity:${o};z-index:${l.z + 1}`;
    });
  };

  new ResizeObserver(() => { u = stage.clientWidth / 1000; if (!ticking) render(th0, 0, 1); }).observe(stage);
  mq.addEventListener('change', apply);
  apply();

  const reveal = () => stage.classList.add('is-in');
  if (reduced || !document.documentElement.classList.contains('js')) { reveal(); return; }

  // live
  let clock = 0, enter = 0, entering = false, visible = false;
  const tick = (_, dt) => {
    if (!visible || document.hidden) return;
    const d = Math.min(.05, dt / 1000);
    clock += d;
    if (entering && enter < 1) enter = Math.min(1, enter + d / 2.4);
    render(th0 + clock * TAU / PERIOD, clock, enter);
  };
  const io = new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible && !entering) { entering = true; reveal(); }
    if (visible && !ticking) { ticking = true; gsap.ticker.add(tick); }
  }, { threshold: .2 });
  // before first view the ring waits invisible at entrance state (no flash), then rises
  render(th0, 0, 0);
  io.observe(stage);
}
