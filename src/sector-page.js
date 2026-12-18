// Entry for the eight sector pages: only the shared shell (nav, menu, smooth scroll, cursor) and the page motion.
// It never imports main.js, so none of the home page scenes load here.
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';

import 'lenis/dist/lenis.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/nav.css';
import './styles/motion.css';
import './styles/fx.css';
import './styles/ambient.css'; // the WRG cursor and the footer sweep live here
import './styles/wipe.css';
import './styles/sector-page.css';

import { init as initMenu } from './js/menu.js';
import { init as initSmooth } from './js/smooth.js';
import { init as initNav } from './js/nav.js';
import { init as initCursor } from './js/cursor.js';
import { init as initSector } from './js/sector-motion.js';
import { bindExit } from './js/transition.js';

window.__wrg = true; // tells the head script the page script ran, so the .js flag stays
initMenu();
initSmooth();
initSector();
initNav();
initCursor();
bindExit();
