# Review: T23 values scroll

VERDICT: change

The brief is feasible, and a rolled-manuscript look in CSS alone is realistic enough. Four spots are under-specified or risky. The defaults below fix them. Paste them into "Assistant's advice".

1. **Roll construction (CSS only, no live filters).** Build each end as three stacked layers.
   - Layer 1, a rod: a full-height gold cylinder (`linear-gradient(90deg, #7A5C26, #C8A05A 30%, #F0D9A0 45%, #7A5C26)`). The rod is taller than the roll, so about 14% of it shows above and below.
   - Layer 2, finials: a turned knob at each end of the rod. Make them from stacked radial-gradient circles (bead, neck, ball), or one small baked SVG or WebP reused four times.
   - Layer 3, the wound sheet: a cylinder shaded with a horizontal gradient (soft highlight, core shadow, reflected light at the edge). Put a repeating-linear-gradient of thin 2-3px bands over it as the wound layers. Add a spiral end-face ellipse at the top and bottom of the roll.
   - Make the roll about 7-9% of the scroll width on desktop. Make the sheet about 62% wide, and let it curl at the top and bottom edges with a 12-16px gradient shadow.
   - Bake one small parchment texture (about 40KB WebP) for fibres and foxing. Do not use SVG filters.

2. **Roll-turning illusion.** Apply the background-position shift to the layer-3 band texture.
   - On unroll and on a value change, animate `background-position-x` of the 3px band pattern on that layer. Pair it with a small `translateX` of the roll.
   - This is a paint cost, so keep the element small (roll-sized only) and give it `will-change: transform` only during the animation. If it janks, swap it for two stacked pattern layers: `translateX` the inner one inside an `overflow:hidden` roll.
   - Do not rotate the whole roll. A flat rotation reads as a spinning disc.

3. **Unroll entry.**
   - Use a clip-path `inset(0 50% 0 50%)` to `inset(0)` on the sheet, with the rolls translating out by the same amount. Both run on one GSAP timeline, with a ScrollTrigger `once:true`, about 1.4s `power3.inOut`.
   - Pause or skip it when off-screen.
   - Note that clip-path animation is paint-bound. At sheet size it is fine; check it on the 390 viewport.

4. **Value change: pick the "roll closed slightly and open with new text" option.**
   - Timeline, about 1.0s total:
     - 0 to 0.4s: the sheet narrows by about 12% (`scaleX` on the sheet's clip, content fading). The side rolls move inward by the same amount, and the texture shifts.
     - 0.4 to 1.0s: the sheet re-opens and the new text writes in.
   - Reason: sliding the content toward one roll needs a mask edge at the roll, and that edge always looks fake. Closing and re-opening is more faithful to a real scroll and easier to build.
   - Next/Prev shift the texture in opposite directions.
   - Hold at most one queued click. Disabled arrows are set with `aria-disabled` while staying focusable. Keep the arrows as real `<button>`s.

5. **Text animation (transform and opacity only).**
   - Title: per-letter opacity 0 to 1, stagger 0.03s, plus a `yPercent` 20 to 0 inside an overflow-hidden line.
   - Initial: a gold sweep as a pseudo-element with an animated `translateX` over a masked background. Make the idle glint a CSS keyframe on the same pseudo-element, every 8s, paused while off-screen via a class.
   - Rule: `scaleX` 0 to 1 from the centre.
   - Definition: word-level spans with `display:inline-block` would break the "words wrap whole, hyphens none" rule if the spans break the text flow. Wrap each word in an inline span (not inline-block), animate only `opacity` and `translateY` with a short stagger. Keep `hyphens:none` and `overflow-wrap:normal`. Group the text so screen readers get the original string (`aria-label` on the paragraph, `aria-hidden` on the spans).

6. **Mobile (390): go vertical.**
   - A horizontal sheet at 390 minus two rolls and arrows leaves about 230px for text, which is too narrow for 16px body text.
   - Below 820px, put the rolls at the top and bottom. The sheet takes the full width minus 16px.
   - Put the arrows left and right of the sheet as small overlays on the sheet's edge, or move them to the middle sides. The brief wants them kept at the sides, so use 40px buttons overlapping the sheet margins (with sheet padding of 44px each side), or place them at the sheet's top corners.
   - For the vertical roll, close the sheet by `scaleY` and shift the texture vertically.
   - Test text fit for all six values at 390 and 1024. Size the sheet's min-height from the longest value (measure it) so the section never changes height (CLS).

7. **Touch and keyboard.** Swipe: a horizontal pointer delta over 40px, `touch-action: pan-y`, so it does not fight Lenis vertical scroll. Key handling: ←/→ on the focusable region. Remove the book's key handling and its `#book-live` id with it; keep one `aria-live=polite` node that holds only the value title.

8. **Cleanup and merge risk with T24.**
   - The shared files are `index.html` and `src/js/ambient.js`. `ambient.js:66` and `reveals.js:114` reference `.values` and `#values`. Keep the `.values` class and the `#values` id on the section, so they still match.
   - T24 only edits the `#sectors` block, so the git hunks do not overlap. The generator (T24) reads the nav and footer out of `index.html`, so T23 must not touch those.
   - Remove the unused book assets (leather and parchment tiles, `values-1200` and `values-2400` if only the book uses them). Check with grep before deleting; leave `values-bg.*` in place.
   - Merge order: T24 first or either order; the only risk is a trivial `index.html` conflict, to be resolved by the first mate.

## First mate
Accepted all points. (Stand-in Sonnet reviewer.)
