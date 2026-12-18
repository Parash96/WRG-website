import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const page = p => fileURLToPath(new URL(p, import.meta.url));

// Multi-page build: the home page plus one real HTML page per sector. `base` stays './' (assets are rewritten
// relative to each page); image and link URLs in the markup are root-absolute, so the site is served from a domain root.
const sectors = [
  'international-representation', 'energy-hydropower', 'engineering-construction', 'manufacturing-distilleries',
  'consumer-distribution', 'trading-lifestyle', 'healthcare', 'automobile',
];

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: page('index.html'),
        ...Object.fromEntries(sectors.map(s => [`sector-${s}`, page(`sectors/${s}.html`)])),
      },
    },
  },
});
