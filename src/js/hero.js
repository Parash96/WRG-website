import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced } from './smooth.js';

const q = s => document.querySelector(s);

// Sets hidden start states (CSS keeps everything hidden until this runs), then exposes play().
export function init() {
  if (reduced) return { play() {} };
  const rich = matchMedia('(min-width: 821px) and (pointer: fine)').matches;
  const spans = gsap.utils.toArray('.hero-title .line > span');
  const img = q('.hero-media img');
  q('.hero-media').classList.add('is-par');
  gsap.set(spans, { yPercent: 110, rotate: 2, transformOrigin: '0% 100%' });
  q('.hero-title').style.visibility = 'visible';
  gsap.set(img, { scale: 1.18 });

  // The arch: a clip-path inset with rounded top corners (never border-radius or width). It wipes up
  // on entrance, then on scroll the frame grows and the arch opens out.
  const frame = q('.hero-media');
  const vis = q('.hero-visual');
  const R = () => Math.round(frame.offsetWidth / 2);
  const arch = (top, r) => `inset(${top}% 0% 0% 0% round ${r}px ${r}px 0px 0px)`;
  gsap.set(frame, { clipPath: arch(100, R()) });

  // Scroll: image drifts inside its frame, headline drifts up and fades.
  const area = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
  gsap.fromTo(img, { yPercent: 0 }, { yPercent: 7, ease: 'none', scrollTrigger: area });
  gsap.to('.hero-copy', { yPercent: -6, opacity: 0.2, ease: 'none', scrollTrigger: { ...area, end: 'bottom 20%' } });

  // After the entrance: scrolling opens the arch (radius shrinks, frame scales toward the right edge).
  let opened = false;
  function openArch() {
    if (opened) return;
    opened = true;
    gsap.fromTo(frame, { clipPath: () => arch(0, R()) }, {
      clipPath: arch(0, 28), ease: 'none', immediateRender: false,
      scrollTrigger: { ...area, end: 'bottom 30%', invalidateOnRefresh: true },
    });
    gsap.fromTo(vis, { scale: 1 }, {
      scale: rich ? 1.16 : 1.06, transformOrigin: rich ? '100% 60%' : '50% 100%', ease: 'none', immediateRender: false,
      scrollTrigger: { ...area, end: 'bottom 30%' },
    });
  }

  return {
    play() {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      tl.to(frame, { clipPath: arch(0, R()), duration: 1.3, ease: 'power3.inOut' }, 0)
        .to(img, { scale: 1, duration: 1.6, ease: 'power3.out' }, 0)
        .to(spans, { yPercent: 0, rotate: 0, duration: 0.9, stagger: 0.08 }, 0.2)
        .call(openArch, null, 1.35);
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
