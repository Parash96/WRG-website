# Assistant review — t12-cursor-bg
VERDICT: change
1. Click accuracy is the top cursor risk. The element at the hotspot must follow the pointer **1:1** (set x/y directly in the pointermove handler, or a quickTo with duration 0). Only decorative parts (mountain parallax, ring) may lerp. A lerped logo with `cursor:none` makes clicks land where the mark isn't. Mark the hotspot visibly (a tiny ink point at the tip). Top-centre of a disc is ambiguous, so offset the SVG so the hotspot is obvious.
2. `cursor:none` safety:
   - Add `html.has-logo-cursor` only after the first real `pointermove` with `pointerType==='mouse'`. Remove it on `pointerleave` of the document, `blur`, any touch or pen pointer, and `visibilitychange`.
   - Keep the native cursor under `@media (forced-colors: active)`, `(any-pointer: coarse)` hybrids, and on `input, textarea, select, [contenteditable]` and selectable text. Use `cursor:text` on `p, li, h1–h3`; the I-beam plus the ornament is acceptable.
   - If main.js fails, the class is never added, which is good.
3. Size: 24–28px rather than 34. A big logo pointer reads as a gimmick on a corporate site. Make the breathing scale ≤ 1.03 and the click ripple ≤ 400ms. Respect `[data-cursor]` labels (View, Drag, Go).
4. Merge wiring:
   - Keep `src/js/cursor.js` and its `init` name, so the main.js import and call stay as they are.
   - Move the cursor CSS out of fx.css (lines 67+) into `ambient.css`, deleting only that block. T11 is deleting the band block at lines 50–59, so don't touch lines ≤ 66.
   - Import `ambient.css` in main.css right after `./contact.css` (T11 inserts after `./hero.css`).
   - Add the ambient import after the `nav.js` import line, and its call on a new line after the idle-chain block. Don't edit line 53.
5. Duplication and taste:
   - Values already has the `values` photo in its arch with per-item crossfades, so a Ken Burns of the same photos behind it is clutter. Use gold dust (≤ 24 particles) plus faint contours there instead, or a single 8% photo far from the arch.
   - Partnerships "floating fragments of partner images" repeat the card images right next to them. Use crops of other photos (hero or contact sky) or skip it.
   - The page already reuses ~13 photos in the wall, drum, ring and cards; every reuse dilutes it.
6. Sectors spotlight: the ring's front card is always centred, so a static radial glow with a slow breathing scale is enough. Don't track card positions every frame (layout reads).
7. Performance with everything stacked (aurora, T10 wall, drum, ring, particles, contours, cursor):
   - One `gsap.ticker` loop, not separate rAFs.
   - Every layer gets an IntersectionObserver pause and a `document.hidden` pause.
   - Canvas DPR capped at 1.5, and ambient layers inited lazily as the section approaches.
   - Panning photo bands use transform on an oversized img, never `background-position`.
8. Contrast: pixel-sample body text over the Contact photo band and the Values particles area at 1440 and 390, against the worst frame (photo at the brightest pan position), not just the first frame.
9. Reduced motion: no custom cursor at all (native only), and static ambient layers that stay visible.
10. Report p95 standalone, and note that the real budget is checked after merging T10 and T11.

## First mate
Accepted all points. Taste rulings:
- Values ambient: gold dust plus contours plus a very faint crop of a different photo (e.g. sector-energy or contact Himalaya), not the values or about image.
- Partnerships fragments: small crops of sector photos (engineering, healthcare, trading), not the partner images.
- The cursor follows the accessibility rules exactly: the hotspot tracks 1:1, decoration lags.
