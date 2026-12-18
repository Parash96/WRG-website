# T25: Hero picture pop-up, a more realistic train, a faster About wall, and no scroll cue (crewmate, skilled, sonnet, worktree)

## Captain's intent (verbatim)
- "The train animation on Building Nepal Together should be more realistic."
- "The image slider in the hero page should show a pop-up window in the bottom and the image slider gets moved to upper part of the page and becomes smaller. Then if we click outside the pop-up window anywhere on the hero page it reverts back to image slider."
- "The images sliding in the about section should move a little bit faster."
- "Also remove the scroll written on the bottom of the hero page."

## Current state
- **Hero** (`#hero`; `src/js/hero.js`, `src/styles/hero.css`; T14/T15). The left side holds the copy. On the right, a vertical curved picture column of 12 cards glides and holds, with gold brackets and a label such as "03 / 12 Kathmandu". The falling W R G letters sit in the lower band. A "SCROLL" cue (`.scroll-cue`) sits at the bottom left.
- **Ring section** (`#ring`; `src/js/ring.js`, `src/styles/ring.css`; T16). It has an original SVG line-art background with a train that glides along a track. Read `.firstmate/reports/t16-ring-section.md`.
- **About wall** (`#about`; `src/js/about.js`, `src/styles/about.css`; T10/T13). Columns drift with the `marquee-y` keyframe, using `--dur` values of 48–106s per column.

You are in a **git worktree**. Touch only:
- `#hero`, `#ring` and `#about` markup
- `hero.*`, `ring.*` and `about.*`
- new files of your own

Another crewmate edits `#partnerships`, the sector pages and the generator in parallel. Don't touch those, and don't run `scripts/gen-sectors`.

## Spec
1. **Hero picture pop-up.**
   - Each hero column card becomes clickable: a real `<button>` or a labelled card. On click or tap, these happen together over about 0.7s, eased:
     - The **column moves up and shrinks**: it slides to the upper part of the hero's right side and scales to about 0.55–0.65, still visible and still gliding slowly (or paused; pick what looks calmer).
     - A **pop-up window rises from the bottom** of the hero into the lower part of the right half (desktop) or a bottom sheet (mobile). It has:
       - a large version of the clicked photo, using an existing 1200w file
       - the sector or place name
       - a 1–2 line caption from `src/data/ring-captions.json`, or an equivalent existing caption source, with no new facts
       - an "Explore the sector →" link to the matching `/sectors/…html` page where one applies
       - a small close (×) button
     - Style it in the site theme: an ivory card, a hairline gold border, a soft shadow and rounded corners.
     - The WRG letters stay behind everything.
   - **Revert.** A click or tap **anywhere on the hero outside the pop-up** (including the left copy area or the shrunken column's empty space), the × button or Esc reverses everything. The pop-up sinks out and the column returns to its full size and position.
   - Clicking another card in the shrunken column swaps the pop-up content with a crossfade, without reverting.
   - **Accessibility.**
     - The pop-up is a non-modal dialog (`role="dialog"`, labelled, with focus moved into it).
     - Esc closes it, and focus returns to the card that opened it.
     - Outside clicks close it.
     - Reduced motion: a crossfade with no travel.
   - The column label and brackets behave sensibly in both states.
   - The WRG cursor shows "View" over the cards.
2. **Remove the scroll cue** (`.scroll-cue`) from the hero: its markup, CSS and JS. Keep the layout balanced.
3. **A more realistic train** in the `#ring` line-art.
   - It currently reads as a flat outline gliding along. Redraw it as a sleek modern electric or high-speed train, in the same gold and graphite hairline style. Use:
     - a streamlined nose cab with a windscreen
     - 3–4 articulated cars with gangway gaps
     - a window band and doors
     - bogies with wheels
     - a pantograph touching an overhead catenary wire drawn above the track (optional but nice)
   - **Motion realism:**
     - It follows the track path (GSAP MotionPath, already in the gsap package) with each car oriented along the path.
     - It accelerates out of view and decelerates in, rather than moving at a constant linear speed.
     - The wheels rotate.
     - The body has a subtle sway or bounce.
     - The headlight glows.
     - A faint motion-trail or speed-line fades behind it.
     - It loops naturally: it exits and re-enters after a pause.
   - It must remain a line illustration that suits the scene, not clip-art. Transform and opacity only; stroke-dashoffset is OK for the track glints.
4. **About wall a little faster.**
   - Increase the drift speed by about 30–40%, for example `--dur` 48–106s becoming about 32–72s. Keep the direction alternation and the pause-off-screen behaviour.
   - Check it still feels calm and not frantic.

## Context
- **Playwright:** in `/private/tmp/claude-501/s/805779937403/scratchpad/t3/node_modules` with `channel:'chrome'`. Webkit and firefox are also installed.
- **Scratch:** `/private/tmp/claude-501/s/869784648547/scratchpad/t25`. Use port 5176.
- **HEADLESS ONLY.** Never open a visible browser window or run `open`.
- **Ports:** never kill 5199, 5173, 5192 or 5193.
- **Never modify** `source/`, `package.json` or `package-lock.json`. These are protected.
- **Worktree setup:** run `npm ci` in the worktree if `node_modules` is missing.

## Assistant's advice
Follow every point below; they override the Spec where they conflict.
# Review T25 (hero pop-up, train, about speed, scroll cue)

VERDICT: change

The brief is sound. Five spots need an explicit default, because as written the crewmate would guess at them and could break existing behaviour.

1. **Wrapper, not the drum.** `hero.js` rewrites `.hc-drum` transform every tick, and `play()` runs `fromTo(col…clearProps:'transform')`. Move and scale a new outer wrapper (`.hero-col-stage`, or the `.hero-col` parent) and never touch the drum transform. Open state: `translateY(-14vh) scale(.6)`, `transform-origin: 50% 0`, 0.7s `power3.inOut`. Pause the drum while open (`on=false`, with the existing lerp easing the tilt to 0). Paused is calmer, and the card the user clicked stays put.
2. **Click targets and a11y.** `.hero-col` is `aria-hidden` and the cards are divs. Make each `.hc` a `<button>`, remove `aria-hidden` from the column, and use `tabindex=-1` on cards whose `visibility` is hidden (render() already sets it). Only cards within roughly 80 degrees of the centre are clickable, so a click always lands on a visible card. Add `aria-label="Open {label}"`. Pop-up: `role="dialog"`, `aria-labelledby` on the name, non-modal (no focus trap, no scroll lock; Lenis keeps scrolling). On open, move focus to the pop-up heading (`tabindex=-1`). On close, return focus to the opener, and fall back to the column if that card is hidden.
3. **Outside click.** One `pointerdown` listener on `#hero`, active only while open. Close if the target is outside `.hero-pop` and outside the shrunken column's *cards*. Clicking a card swaps the content (a 0.25s crossfade, with no revert). The column's empty space counts as outside. Also close on Esc and on ×. Also close when the hero leaves view (the existing IntersectionObserver) and on `pagehide`/resize across the 820px breakpoint. Ignore `pointerdown` that starts inside the pop-up, so text selection doesn't close it.
4. **Content mapping.** The hero has 12 cards but `ring-captions.json` is keyed by `drum` and has a sector name, text and `src`. Build a small `HERO_MAP` in `hero.js`, from card `data-label` to caption key and sector slug. Reuse the card's own `/img/hero-*-1200.webp`. For cards with no caption (such as "Himalaya"), show just the name, no caption and no link. No new copy. Link slugs must match the existing `sectors/*.html`. Don't edit the JSON, because the generator may own it.
5. **Mobile.** At 820px and below, the pop-up is a bottom sheet fixed to the hero, `max-height: 52svh`, with a safe-area inset, and the column shrinks to scale .5 in the top half. Add a visible drag-handle bar. A swipe-down gesture is optional, so skip it. The × must be a 44px target.
6. **Scroll cue removal.** Delete the markup, the CSS, **and the `rise('.scroll-cue', 0.7, 0.8)` line in `hero.js`**, which would otherwise warn on a missing target. Check that `hero-foot` still balances with the lede alone, and grep for `scroll-cue` in the other CSS files.
7. **Train.** Build the train as separate car groups (nose plus 3 cars), not one rigid shape. Drive each car with its own `motionPath` on `#rg-track`, using `start`/`end` offsets of `carLen/pathLength`, `autoRotate` and `alignOrigin:[.5,1]`. The cars then bend through curves and the gangway gaps hold. MotionPath works in SVG user units, so the `slice` viewBox scaling is automatic. Draw it at about 90 units per car in a 1600x720 box, so it stays legible, and check the crop at 390px. Extend the path 300 units past both viewBox edges so it fully exits whatever the crop. Easing: `power2.inOut` on the whole pass (accelerate in, brake out, `power1.in`/`out` at the ends), then a 6–8s dwell off-screen, looping. Wheels: spin `rotation` with `transformBox:'fill-box'; transformOrigin:'50% 50%'` (use `svgOrigin` in GSAP, not CSS percentages). Sway: a child group, ±0.4 degree and ±0.6px, 1.3s sine. Headlight and trail: opacity only. Reduced motion: a static train parked mid-track. Keep the existing pause-when-off-screen `loops` handling.
8. **About speed.** Edit the inline `--dur` values in `index.html` (about 8 columns) by multiplying by 0.67. Round to whole seconds, keep the `--ph` phase and the `rev` direction. Don't touch the keyframes, because the duplicated halves keep the loop seamless at any duration. Say in the report the old and new values. Check that mobile has no separate overrides.

Merge risk (for the first mate). Ask T25 not to touch anything between `<!-- sectors:ring:start/end -->` (index.html lines ~308–389), and ask T26 not to touch `#hero`, `#ring` or `#about`. The hunks are far apart and should merge cleanly. Merge T26 first, then T25, then run `node scripts/gen-sectors/gen.mjs` and confirm `git diff` is empty.

## First mate
Accepted all points. (Stand-in Sonnet reviewer.)

## Definition of done
- **Screenshots** at 1440×900 and 390×844, saved in `.firstmate/reports/t25-shots/`:
  - hero settled with no scroll cue
  - hero pop-up mid-transition and open
  - hero reverted after an outside click
  - the train at 3 moments, including close-up crops
  - the About wall

  Look at them and iterate.
- **Checks:**
  - No console errors, 404s or overflow at 1440, 1024 and 390.
  - Also run a WebKit pass on the hero pop-up flow.
  - Contrast is sampled on the pop-up text.
  - Lighthouse: accessibility 100 and performance not worse than the base commit.
- **Build and commit:** `npm run build` passes. Commit on your worktree branch by exact paths with the message "hero pop-up, realistic train, faster about wall, no scroll cue".
- **Report:** write STATUS to `.firstmate/reports/t25-hero-train.md`, including the branch name.

## Rules
- No push, merge or deploy.
- No protected files and no new npm deps.
- Use recommended defaults and fix minor issues yourself.
- Leave no background processes running.

## Captain: all browsers and devices
The captain requires that the updated site still runs on all browsers and devices. Before committing, run your new interactions in headless Chromium (Chrome), WebKit (Safari desktop, iPhone 15, iPad) and Firefox via Playwright (all installed), on desktop and phone sizes. Use no CSS or JS feature without Safari 15+ / Firefox support, or provide a fallback. Report the results per engine. The first mate re-runs the full cross-browser suite after the merge.
