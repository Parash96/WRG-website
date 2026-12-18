# T25 STATUS: done (not pushed)

Branch: worktree-agent-a60bfdf5c7f7ca15b
Worktree: /Users/parash/.claude/worktrees/agent-a60bfdf5c7f7ca15b
Commit message: "hero pop-up, realistic train, faster about wall, no scroll cue". `npm run build` passes.

## What changed
- Hero pop-up (`index.html`, `src/js/hero.js`, `src/styles/hero.css`)
  - Cards are now `<button class="hc" aria-label="Open {label}" data-cursor="View">`. Cards fully faded out are `visibility:hidden`.
  - New `.hc-stage` wrapper inside `.hero-col`. It is moved and scaled (about .6 desktop, .5 mobile, centred in the band between nav and pop-up, 0.7s `power3.inOut`). The drum transform is never touched.
  - The drum pauses and turns the clicked card to the centre (gold brackets stay on it). On close it resumes from that held step.
  - `#hero-pop` is `role="dialog"` with `aria-labelledby`, non-modal, no scroll lock. Focus goes to its heading on open. Esc and the x button return focus to the card. An outside click does not steal focus.
  - Content comes from `ring-captions.json` (matched by image basename; JSON unchanged). It shows the name, caption, the existing large photo (card thumbnail first, then the large file swaps in), and a link: "Explore the sector ->" for the six sector cards, "See our partners ->" (`#partnerships`) for Carnival, SPH and APD, none for Himalaya and Kathmandu.
  - Another card swaps the content with a 0.12s/0.2s crossfade and no revert.
  - Close triggers: a click outside the pop-up (document `click`, ignored if the press began inside the pop-up, so selection and touch-scroll are safe), x, Esc, hero leaving view, pagehide, crossing the 820px breakpoint, and on mobile a scroll of more than 25% of the viewport.
  - While open, the column label is hidden (it would be about 6px). On mobile the copy dims to .15.
  - Mobile: bottom sheet, `position:fixed`, `max-height:52svh`, safe-area padding, drag-handle bar, 44px x. No swipe gesture.
  - Reduced motion: no travel, a crossfade only. Hero.js now sets up the pop-up even when reduced.
  - `.hero-col` z-index 1 -> 4 so the cards are clickable above `.hero-grid`.
  - Neighbour cards in the shrunken column are only slivers (the view mask is unchanged), so swapping is possible but small. Keyboard Tab reaches every visible card.
- Scroll cue removed: markup, CSS, `rise()` line, and its references in `src/styles/motion.css` (outside the brief's file list, but they would be dead selectors). `grep scroll-cue` is now empty. The hero lede alone balances the foot.
- Train (`index.html` #ring live svg, `src/js/ring.js`)
  - Nose car plus 3 articulated cars with gangway bellows, window band, doors, gold livery stripe, bogies and spoked wheels. Cars 1 and 3 have pantographs touching a new draw-in catenary (contact wire, messenger wire, droppers, masts).
  - `#rg-track` is extended to x -1000..2700, so the train fully exits at any crop.
  - Each car has its own `motionPath` (autoRotate, alignOrigin computed from its bbox, start/end offset by 0/117/226/335 units). One `power2.inOut` pass of 17s, then a 7s dwell.
  - Wheels spin with distance, each car sways (a +/-0.5px, +/-0.35deg sine), the headlight beam pulses, and a speed-line trail fades with speed. All of it is transform and opacity only.
  - It pauses off-screen via the existing `loops`/`sync`. Setup is lazy on first near-view, because eager setup raised TBT.
  - Reduced motion: parked, nose at x=1420. No-JS fallback: the same parking via transform attributes.
  - A dev-only `window.__trainTl` was added, mirroring `__gsap`.
- About wall: `--dur` values in index.html, old -> new (x 0.67, `--ph` and `rev` kept, keyframes untouched, no mobile override found):
  - 74 -> 50, 92 -> 62, 64 -> 43, 104 -> 70, 80 -> 54, 96 -> 64, 68 -> 46

## Checks (headless; Chromium = Chrome channel)
- Hero flow (open, swap by sliver, outside click closes, Esc returns focus, x returns focus, no console errors or 404s, horizontal overflow 0):
  | Engine | Sizes | Result |
  |---|---|---|
  | Chromium | 1440, 1024, 390 | PASS |
  | WebKit | 1440, 820x1180 (iPad), 390 (iPhone) | PASS (Safari does not focus buttons on click, so `activeElement` is empty after a swap; expected) |
  | Firefox | 1440, 1024, 390 | PASS |
- Train: frames at t=4, 6.5, 8.5, 11, 14s checked in Chromium, WebKit and Firefox at 1440 (identical rendering). 390 crop checked in Chromium. The reduced-motion parked state was checked at 1440 and 390.
- Contrast on pop-up (ivory #FBF8F0): name 16.2:1, caption 10.4:1, index 8.0:1, link 7.2:1.
- Lighthouse 12 on the production build, run twice:

  | Build | Accessibility | Performance |
  |---|---|---|
  | base | 100 / 100 | 97, 99 |
  | current | 100 / 100 | 99, 95 |

  Eager train setup first gave 80 and 91 (TBT up). Moving it to lazy setup fixed that. LCP and CLS are unchanged.
- Features used: `inert` is not used. CSS: `svh`, `clip-path`, `mask`, `aspect-ratio`, `env()`; all are Safari 15+/Firefox safe. `img.decode()` is guarded.
- Not run: iPhone and iPad as real devices, and the Playwright device emulation profiles. Viewports plus touch were used instead. The first mate should re-run the full suite after the merge.

## Merge notes
- Nothing touched between `<!-- sectors:ring:start/end -->`. Did not touch `#partnerships`, sector pages, the generator, `source/`, `package*.json`.
- Files: `index.html`, `src/js/hero.js`, `src/js/ring.js`, `src/styles/hero.css`, `src/styles/motion.css`, plus `.firstmate/reports/`.
- Screenshots (JPEG): `.firstmate/reports/t25-shots/`
