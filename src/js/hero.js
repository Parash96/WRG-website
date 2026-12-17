import { gsap } from 'gsap';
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
  if (reduced) return { play() {} };
  const hero = q('#hero');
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

  // Pause whenever the hero is off-screen, the tab is hidden, or the picture drum below holds the screen.
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe(hero);
  const drumEl = q('.drum');
  if (drumEl) new IntersectionObserver(([e]) => { drumBusy = e.intersectionRatio >= 0.5; }, { threshold: [0, 0.25, 0.5, 0.75] }).observe(drumEl);

  // Pointer over the hero tilts the column a few degrees (lerped).
  if (rich) {
    hero.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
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
      rise('.scroll-cue', 0.7, 0.8);
      return tl;
    },
  };
}
