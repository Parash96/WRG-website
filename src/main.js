import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';

import './styles/tokens.css';
import './styles/base.css';
import './styles/main.css';

import { init as initMenu } from './js/menu.js';
import { init as initSmooth } from './js/smooth.js';
import { init as initReveals } from './js/reveals.js';
import { init as initSectors } from './js/sectors.js';
import { init as initMarquee } from './js/marquee.js';
import { init as initIntro } from './js/intro.js';
import { init as initBackground } from './js/background.js';

initMenu();
initSmooth();
initReveals();
initSectors();
initMarquee();
initIntro();
initBackground();
