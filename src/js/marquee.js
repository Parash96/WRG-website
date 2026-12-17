import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced } from './smooth.js';

gsap.registerPlugin(ScrollTrigger);

// Two rows, opposite directions. Uses the duplicate set already in the markup.
export function init() {
  const rows = gsap.utils.toArray('[data-marquee]');
  if (!rows.length || reduced) return;
  const state = { boost: 0, dir: 1 };

  const tweens = rows.map((row, i) => {
    row.classList.add('is-live');
    row.querySelectorAll('img').forEach(img => { img.loading = 'eager'; });
    const track = row.querySelector('.marquee-track');
    const reverse = row.dataset.dir === 'reverse';
    const t = gsap.fromTo(track, { xPercent: reverse ? -50 : 0 }, { xPercent: reverse ? 0 : -50, duration: 40 + i * 6, ease: 'none', repeat: -1 });
    t.paused(true);
    ScrollTrigger.create({ trigger: row, start: 'top bottom', end: 'bottom top', onToggle: s => t.paused(!s.isActive) });
    return t;
  });

  const apply = () => tweens.forEach(t => t.timeScale(state.dir * (1 + state.boost)));
  ScrollTrigger.create({
    trigger: '.principals', start: 'top bottom', end: 'bottom top',
    onUpdate: self => {
      const v = self.getVelocity();
      if (Math.abs(v) > 20) gsap.to(state, { dir: v > 0 ? 1 : -1, duration: 0.8, ease: 'power2.out', onUpdate: apply });
      gsap.to(state, {
        boost: Math.min(Math.abs(v) / 400, 2), duration: 0.2, overwrite: 'auto', onUpdate: apply,
        onComplete: () => gsap.to(state, { boost: 0, duration: 1.2, ease: 'power2.out', onUpdate: apply }),
      });
    },
  });
}
