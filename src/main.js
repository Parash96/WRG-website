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
import { init as initMarquee } from './js/marquee.js';
import { init as initIntro } from './js/intro.js';
import { init as initBackground } from './js/background.js';
import { init as initMagnet } from './js/magnet.js';

initMenu();
initSmooth();
const hero = initHero();
initBackground();
// Order matters: the pinned sectors go in before the triggers that sit below them.
initSectors();
initReveals();
initMarquee();
initMagnet();
ScrollTrigger.sort();
window.__wrg = true;

if (!reduced) {
  const heroImg = document.querySelector('.hero-media img');
  const decoded = Promise.race([
    heroImg && heroImg.decode ? heroImg.decode().catch(() => {}) : Promise.resolve(),
    new Promise(r => setTimeout(r, 1200)),
  ]);
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  initIntro().then(() => Promise.all([decoded, fonts])).then(() => hero.play());
  const refresh = () => ScrollTrigger.refresh();
  addEventListener('load', refresh);
  fonts.then(refresh);
}
