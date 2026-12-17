import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';

import 'lenis/dist/lenis.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/main.css';

import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { init as initMenu } from './js/menu.js';
import { init as initSmooth, reduced } from './js/smooth.js';
import { init as initHero } from './js/hero.js';
import { init as initReveals } from './js/reveals.js';
import { init as initSectors } from './js/sectors.js';
import { init as initValues } from './js/values.js';
import { init as initAbout } from './js/about.js';
import { init as initIntro } from './js/intro.js';
import { init as initBackground } from './js/background.js';
import { init as initMagnet } from './js/magnet.js';
import { init as initCursor } from './js/cursor.js';
import { init as initBand } from './js/band.js';
import { init as initContours } from './js/contours.js';
import { init as initNav } from './js/nav.js';
import { init as initAmbient } from './js/ambient.js';

initMenu();
initSmooth();
const hero = initHero();
initReveals();
initValues();
initAbout();
ScrollTrigger.sort();
window.__wrg = true;

// One debounced refresh, however many things ask for it (idle inits, fonts, load).
let refreshTimer;
const refresh = () => { clearTimeout(refreshTimer); refreshTimer = setTimeout(() => { ScrollTrigger.sort(); ScrollTrigger.refresh(); }, 250); };

// The ring is the heaviest init on the page: it waits until the sectors are about a screen away.
// (Its runway is sticky, so its height is pure CSS and nothing below it moves when it starts.)
const sectorsEl = document.querySelector('.sectors-section');
let ringStarted = false;
const startRing = () => { if (ringStarted) return; ringStarted = true; initSectors(); ScrollTrigger.sort(); refresh(); };
if (sectorsEl && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { io.disconnect(); startRing(); } }, { rootMargin: '100% 0px 100% 0px' });
  io.observe(sectorsEl);
} else startRing();

// Non-critical ornament waits for idle moments after first paint, one small task each.
const idle = fn => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 200));
requestAnimationFrame(() => setTimeout(() => {
  idle(() => { initBackground(); idle(() => { initMagnet(); initNav(); initBand(); idle(() => { initContours(); initCursor(); idle(() => { refresh(); }); }); }); });
}, 0));
requestAnimationFrame(() => setTimeout(() => idle(initAmbient), 1500)); // ambient layers: after the idle chain above

if (!reduced) {
  const introPending = document.documentElement.classList.contains('intro-pending');
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  if (introPending) {
    const heroImg = document.querySelector('.hero-media img');
    const decoded = Promise.race([
      heroImg && heroImg.decode ? heroImg.decode().catch(() => {}) : Promise.resolve(),
      new Promise(r => setTimeout(r, 1200)),
    ]);
    initIntro().then(() => Promise.all([decoded, fonts])).then(() => hero.play());
  } else {
    // No intro (phones, coarse pointers, repeat visits): the entrance plays straight away.
    initIntro();
    hero.play();
  }
  addEventListener('load', refresh);
  fonts.then(refresh);
}
