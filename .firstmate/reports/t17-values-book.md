# T17 STATUS: DONE

`#values` is now an open illuminated-manuscript book with real 3D page turns. Branch fm/wrg-site, no push. `npm run build` was the final step and passed.

## What was built
- **Background:** the PDF skyline as a quiet layer (opacity .15, multiply, edge mask, slow transform-only parallax), baked warm and upscaled: `values-bg.webp` 50KB, `.avif` 31KB. The old arch photo, accordion, Energy photo, washes and rings are gone. Only the gold dust remains (paused during a turn).
- **Book:**
  - Leather tooled cover, stacked page edges (thicker on the side already read), a ribbon, a gutter crease, deckled parchment with foxing, a fibre-noise tile, vignette and ruled margins.
  - Ink is iron-gall brown Cormorant. Each value has an illuminated gold and red initial (CSS `::first-letter`), a roman folio and a flourish.
  - Left page: the full value text from the profile. Right page: a tipped-in sepia plate (35%, 4:5) with an italic caption.
  - 3:2 box, 4 degree tilt, table shadow, perspective 2800px.
- **Turn:**
  - A leaf of 4 nested strips (3 on mobile), each hinged on its own edge, driven by one GSAP progress value. The bend peaks mid-turn. Shading is by opacity only, and a cast shadow falls on the pages beneath.
  - 1s, power2.inOut. Forward and back turns both work. Arrows are disabled at the ends and the book does not wrap. Rapid clicks queue at most one turn.
  - Only the visible spread, the turning leaf and the next spread are mounted. `will-change: transform` applies only during a turn. Never put `opacity` in `will-change` on the strips: it flattens preserve-3d (found and fixed).
- **Controls:** gilt arrow buttons at the outer edges (`aria-disabled`, focus moves to the other arrow when the pressed one disables). Dog-ear corner buttons peel on hover. Keyboard arrows only when focus is inside the book. Swipe needs dx >= 40 and dx > 1.5 dy, with `touch-action: pan-y`. The cursor shows "Turn" over the arrows and corners.
- **Mobile (<=820):** one page, with the plate stacked above the text, 16px body, no tilt. The same turn, with a verso back face.
- **Accessibility and fallbacks:** the region is labelled and each spread is an `article`. A polite live region announces "Spread 2 of 6: Professional quality". Hidden spreads are inert but stay in the DOM. Reduced motion gives a 250ms crossfade. With no JS the six spreads stack as readable pages (a new `has-js` class is added by the head script, because reduced-motion users lack `.js`).
- **Entrance:** a once-only fade and rise of the book (.9s) plus the existing line reveal on the h2.

## Checks (all against the production build, headless, port 5184)
- No console errors or 404s. No horizontal overflow at 1440, 1024 or 390. No internal page scroll for any of the six spreads at those widths.
- **Keyboard and interruptions:**
  - Keyboard pass OK: arrows, Enter, focus ring deep gold, focus handoff.
  - Rapid triple click queued one turn.
  - A turn interrupted by resize, or by scrolling away, ends in a clean state with no leaf left in the DOM.
  - Swipe left and right turn the page. A diagonal swipe is ignored.
- **Contrast** (colours on sampled parchment): body 9.8:1, title 10.2:1, caption 9.6:1, kicker 6.2:1, folio 6.4:1. The drop-cap letter is 4.3:1, which is large text. Raw pixel sampling of thin text reads lower because of antialiasing.
- **Lighthouse** (same machine, noisy):
  - Desktop: performance .99, accessibility 1, CLS .0002.
  - Mobile: accessibility 1, CLS 0. Performance .87-.95 over three runs, against .93-.94 for the baseline build (HEAD) today; the T16 run scored .98 on a quieter machine.
  - CDP metrics at 4x CPU show layout, style and script durations equal to the baseline, so the spread is noise. The main-thread budget is unchanged.
- Screenshots: `.firstmate/reports/t17-shots/` at 1440 (`d-*`) and 390 (`m-*`).
  - Settled, forward 25, 50 and 75 percent (via a seek on the paused timeline), spread 2, back 50 percent, last spread (next arrow disabled), reduced motion and no-JS.
  - The "75%" frames are of progress `p`, not of eased time.

## Flags
- **Background artwork provenance** (CREDITS.md): WRG company profile, artwork provenance unconfirmed; replace if the captain cannot confirm WRG owns it.
- Photos (all Unsplash, listed in CREDITS.md): handshake (cropped to hands), brass surveying level, trekkers on a snowy trail (small faces, sunglasses), hikers from behind under prayer flags, chess, gold balance scale. The Fair competition and Integrity picks are the defaults from the brief. Teamwork and Dedication are Himalayan.
- Captions are my own short poetic lines ("A hand given in good faith.") and are editable in `index.html`.
- `public/img/values-2400.webp` is kept: `src/assets/images.json` still lists it. `values-1200.webp` is used by the ring.
- The old standalone no-JS stack is unstyled under `vite dev` (CSS is injected by JS there). It is correct in the built page, which is what was shot.

## Files
`index.html`, `src/js/values.js`, `src/styles/values.css`, `src/styles/ambient.css`, `src/js/ambient.js` (dust hold), `CREDITS.md`, `public/img/values-{people,quality,team,dedication,fair,integrity}-{800,1200}.webp`, `public/img/values-bg.{webp,avif}`, `.firstmate/reports/t17-shots/`.
