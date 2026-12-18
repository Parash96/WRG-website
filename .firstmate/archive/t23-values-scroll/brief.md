# T23 — Values as an unrolled manuscript scroll (crewmate, skilled, sonnet, worktree)

## Captain's intent (verbatim)
"In values section turn the book into manuscript with the reference https://www.geeksforgeeks.org/social-science/what-are-the-advantages-and-disadvantages-of-manuscript/. The scroll opened at the middle and rolled section in the right and left as well. The open scroll at the middle shows the values and its definition one at a time. To move from one value to another, keep a small golden arrow button on both sides to change the values. Also make the color of manuscript to fit with the overall theme. The text should have a little animation of their own."

The reference article's lead image is a classic **horizontal parchment scroll**: a flat sheet open in the centre, with each end wound around a turned wooden rod (a roller with knobbed finials). Fetch the page or its og:image headless if you want to see it; don't open a browser window.

## Current state
`#values` is the T17/T18 3D book. It uses:
- `index.html` `#values`
- `src/js/values.js`
- `src/styles/values.css`
- IM Fell English fonts in `src/assets/fonts/`
- the watercolour Kathmandu skyline background at about 36% opacity

Read `.firstmate/reports/t18-values-book2.md` first. **Keep:**
- the skyline background
- the section heading ("02 — Values / What we stand for")
- the IM Fell fonts, if they still suit
- the six values and their full PDF text (no hyphenation, words wrap whole, `hyphens:none`; this is a captain rule)

**Remove:** the book, the page-turn engine and the book's CSS, plus any assets only the book used, such as the leather or parchment tiles if no longer needed.

You are in a **git worktree**. Touch only:
- the `#values` markup
- `src/js/values.js` and `src/styles/values.css`
- the fonts and values assets

Another crewmate edits `#sectors` and the `sectors/` pages in parallel.

## Spec
1. **The scroll.**
   - A horizontal manuscript scroll sits centred in the section.
   - **Centre:** a flat open parchment sheet, about 60–68% of the section width on desktop, with gently curled top and bottom edges.
   - **Left and right:** each end is rolled into a thick cylinder of wound parchment (shaded so it reads round: highlight, core shadow, rolled-edge layers). Each roll sits on a turned **gold or bronze rod** with ornate finials (knobs) projecting above and below.
   - **Colour fits the site theme**, not brown-old-book:
     - warm ivory or champagne parchment (#F3EAD8 to #E9DCC2), with soft aged edges, very subtle fibres and faint foxing
     - deep-gold #7A5C26 and gold #C8A05A rods and ornaments
     - ink in graphite and near-black brown
     - small vermilion-red rubrication allowed sparingly
   - It must look premium and realistic. Build it from layered gradients and a small baked texture; no live filters.
   - **Opening entry:** when the section scrolls into view, the scroll starts closed (both rolls together at the centre) and **unrolls outward**. The rolls travel left and right while the sheet reveals from the centre (clip-path or scaleX on a mask, plus roll translate and a rotate on the roll texture so it looks like it's turning). About 1.4s, eased.
2. **One value at a time.** The open sheet shows a single value:
   - "Value I of VI" in small rubricated caps
   - the value **title** (large, IM Fell or Cormorant, with an illuminated or gold initial)
   - an ornamental rule
   - the **definition** (the full PDF text for that value)
   - a small folio or ornament at the foot

   It fits without internal scrolling at 1440×900, 1024 and 390. Size the type accordingly, with body text at least 17px on desktop and 16px on mobile.
3. **Changing values.**
   - A **small golden arrow button** sits on each side, just inside or beside each roll, vertically centred. Each is a gold circle with an engraved chevron, made from real `<button>`s with aria-labels.
   - **Next:**
     - The scroll **rolls**: the sheet content slides and scrolls toward the left roll as if winding.
     - The left roll turns (a texture rotate/translate) and the right roll unwinds.
     - The new value's text writes in.
   - **Previous:** the reverse.
   - Use about 0.9–1.1s, with one queued click at most.
   - At the ends the arrows are disabled and the set does not wrap. Keyboard ← and → work while the scroll is focused, and swipe works on touch.
   - Optional: a simple version that rolls the whole sheet closed slightly and back open with the new text, if that reads better. Pick the more realistic one.
4. **Text animation** (the text "should have a little animation of its own"):
   - **Title:** letters ink in, with a mask reveal and a slight blur-free opacity stagger, like ink spreading.
   - **Initial:** a gold shimmer sweep once.
   - **Rule:** draws from the centre out.
   - **Definition:** lines fade up with a word stagger.
   - **Idle:** a very slow, subtle gold glint on the initial every ~8s.
   - Transform and opacity only.
5. **Mobile (≤820).**
   - The scroll scales down, with narrower rolls.
   - Option: turn it **vertical** (rolls top and bottom) if a horizontal sheet would be too narrow for the text. Choose what reads best at 390 with body text at least 16px and no internal scroll.
   - The arrows stay at the sides.
6. **Accessibility and fallbacks.**
   - A labelled region. The current value is announced with `aria-live=polite`. Hidden values are inert.
   - **Reduced motion:** no unroll and no rolling, just a short crossfade between values.
   - **No JS:** all six values are listed on one long open scroll sheet, all readable.
   - Contrast is AA. Pixel-sample it.
   - The WRG cursor label over the arrows is "Next" or "Prev", or no label.
7. **Performance.**
   - Transform and opacity only.
   - A single ticker, or GSAP timelines only, paused off-screen.
   - Lighthouse a11y 100. Perf ≥ 90 on desktop. Mobile no worse than current (machine is noisy; compare against the base commit in alternating runs).
   - CLS < 0.05.

## Context
- **Playwright:** `/private/tmp/claude-501/s/805779937403/scratchpad/t3/node_modules` with `channel:'chrome'`.
- **sharp:** in `/private/tmp/claude-501/s/805779937403/scratchpad/t1b/img-tools`, or install it into scratch.
- **Scratch:** `/private/tmp/claude-501/s/869784648547/scratchpad/t23`. Port **5178**.
- **HEADLESS ONLY.** Never open a visible browser window and never run `open`.
- **Don't kill these ports:** 5199, 5173, 5192, 5193.
- **Never modify** `source/`.
- **In the worktree,** run `npm ci` if `node_modules` is missing.

## Assistant's advice
Follow every point below; they override the Spec where they conflict.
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

## Definition of done
- **Screenshots** at 1440×900 and 390×844, in `.firstmate/reports/t23-shots/`:
  - the unroll at 0.3s, 0.8s and settled
  - value 1, value 4 and value 6
  - mid-roll next and mid-roll prev
  - reduced motion
  - no-JS

  Look at them, and iterate until it unmistakably reads as a real rolled manuscript scroll in the site palette.
- **Checks:**
  - A hyphen line-end check passes.
  - No console errors, 404s or overflow at 1440, 1024 and 390.
  - Contrast sampled.
  - Lighthouse run.
- `npm run build` passes.
- **Commit** on your worktree branch by exact paths: "values: unrolled manuscript scroll with rolling value changes".
- **Status** goes to `.firstmate/reports/t23-values-scroll.md`, including the branch name.

## Rules
- No push, merge or deploy.
- No protected files and no new npm deps.
- Use recommended defaults and fix minor issues yourself.
- Leave no background processes running.

## Captain update (mid-task)
Three scrolls: left rolled (previous), centre open (current value), right rolled (next). Next: centre rolls up and merges into the left stack; the right scroll moves to centre and unrolls. Prev mirrors it. Rolled scrolls carry a numeral tag and are clickable. Commit message: "values: three-scroll manuscript with rolling hand-off". Sent to the crewmate by message.
