# T21: "Let's work together" becomes a 3D ring of people holding hands (crewmate, skilled, sonnet, worktree)

## Captain's intent (verbatim)
"What about lets work together section. A group of animated people holding hands in a circle and animated in a 3d format rotating slowly. And lets work together shown in the middle. Use animation on text as well."

## Current state
`#contact` is at `index.html` line ~557, styled by `src/styles/contact.css`. It has:
- the heading "05 Contact": "Let's work *together*"
- telephone +977-1-4248384
- the address Tripureshwor Plaza, Tripureshwor, Kathmandu, Nepal
- a "Call us" button
- an arch Himalaya photo on the right
- ambient layers from T12 (`ambient.js` / `ambient.css`: a panning Himalaya band, contours, sheen)

You work in a **git worktree** (isolation). Touch only:
- the `#contact` section markup
- `src/styles/contact.css`
- a new `src/js/circle.js` and `src/styles/circle.css` (if needed)
- the contact branch of `ambient.js` / `ambient.css`
- one import and one call in `src/js/main.js` and `src/styles/main.css`

Another crewmate is editing `#sectors` and `vite.config.js` in parallel. Don't touch those.

## Spec
1. **The people ring.** Draw an original circle of about 10–14 stylised people holding hands.
   - Each figure is an elegant, simple, flat SVG silhouette: head, torso, legs and arms reaching out to clasp the neighbours' hands. Use varied heights and postures (some taller, a few in a skirt or kurta-like silhouette) so it feels like a diverse group of Nepali people. Keep it tasteful and premium, not clip-art.
   - **Colour:** palette tones, using gold #C8A05A, deep gold #7A5C26, champagne and graphite, perhaps with alternating tones. A fine gold hairline joins the hands so the ring reads as continuous.
   - **3D:** the figures stand on a ring in 3D, the same trig placement approach as the drum in `src/js/band.js`, viewed from slightly above (rotateX about −14°). The whole ring **rotates slowly**, one turn about every 40–60s.
   - Every figure stays upright and faces outward from the centre, so the ones at the back show their backs. Alternatively they always face the viewer, flipped by side; use whichever reads better. Scale and depth fade come from depth, so figures at the back are smaller and dimmer.
   - The figures are flat SVG cards in 3D space, using transform and opacity only.
   - **Animated people:**
     - a subtle idle per figure: a gentle sway and bob with phase offsets
     - the joined arms rise slightly in a "wave" that travels around the ring every few seconds, like a ripple of raised clasped hands
     - optionally, a tiny step bounce
   - A soft elliptical gold glow sits on the "ground" under the ring, with a faint shadow per figure.
2. **The middle: "Let's work together".**
   - Set it large, centred inside the ring, in the site type: "Let's work" in Cormorant and *together* in Cormorant italic deep gold.
   - **Text animation:** on entry, the letters rise through a mask with a stagger. "together" gets a gold underline that draws in, then a slow glint or shimmer loop.
   - Optional: the words shift very slightly with the pointer.
   - The text must sit visually **in front of** the front half of the ring and **behind** nothing. Figures in front may pass in front of the lower part only if the text stays legible. Prefer to set the ring's vertical centre so the text sits in the open middle.
3. **Contact details stay.** Keep the telephone, address and "Call us" button under the ring, centred, with the existing reveal. Remove the arch photo and the panning-band ambient layer, and keep the contours if they still suit. Keep the existing `sec-label` "05 Contact" and the `h2` semantics: the heading text is the centre title. **Nav anchors still land at 72px.**
4. **Mobile (≤820):**
   - Use a smaller ring with about 8–10 figures, and the title centred and scaled.
   - The details sit below.
   - No overflow.
5. **Accessibility and fallbacks:**
   - The ring is `aria-hidden`, with one visually hidden sentence: "Illustration: a circle of people holding hands."
   - The heading is real text.
   - **Reduced motion:** a static ring at a pleasing angle, no rotation or wave, and the text visible.
   - **No JS:** a static ring and all text visible.
   - Contrast AA on the title and details (sample it).
   - The WRG cursor shows no label over the ring.
6. **Performance:**
   - Transform and opacity only.
   - One ticker, paused off-screen or when the tab is hidden.
   - At most 14 figures, each a single small inline SVG `<use>` of shared symbols.
   - Lighthouse: a11y 100, perf ≥ 90 desktop, and mobile no worse than the current (~0.96).

## Context
- **Tooling:** Playwright is at `/private/tmp/claude-501/s/805779937403/scratchpad/t3/node_modules` (`channel:'chrome'`). Use scratch `/private/tmp/claude-501/s/869784648547/scratchpad/t21` and port 5180.
- **HEADLESS ONLY.** Never open a visible window or run `open`.
- **Ports:** never kill 5199, 5173, 5192 or 5193.
- **Files:** never modify `source/`.
- **Worktree setup:** run `npm ci` in your worktree if `node_modules` is missing.

## Assistant's advice
Follow every point below; they override the Spec where they conflict.
VERDICT: change

Brief is sound; fix path errors, make the art/3D approach explicit, and fence shared files.

1. Paths: the entry is `src/main.js` (not `src/js/main.js`). Contact ambient is CSS-only: `ambient.js` has no contact branch (it builds only the values dust), the panning band lives in `ambient.css` lines ~73-86 (`.amb-contact .amb-band`, `::after` veil). Say "edit ambient.css and drop the band markup; leave ambient.js untouched." Keep `.contact .contours` (z-index 1).
2. Shared-file conflict with T22: both add one line to `src/main.js` and `src/styles/main.css`. Tell T21 to append its import/init AFTER the `initPartners()` line and its CSS import at the END of main.css; tell T22 to put its lines elsewhere (sectors already imported, so T22 likely needs none). The first mate merges T22 first, T21 second; conflicts are then trivial one-liners.
3. Art quality (the main risk): do not hand-draw 12 unique silhouettes. Build 3 to 4 base `<symbol>`s (adult, tall, kurta/skirt, child-height scale) with the arms as part of the symbol, mirror and scale for variety, tone via `fill` classes (gold / deep gold / champagne / graphite). Hands: draw arms as one gold hairline path per pair, positioned in 3D between neighbours, not baked into each card, so clasps never gap as the ring turns.
4. 3D approach default: `rotateX(-14deg)` tilt wrapper, inner `rotateY(angle)`, each figure `rotateY(i*step) translateZ(R)` then counter-face outward (do not billboard). Flat cards seen edge-on at the sides vanish and look broken; default to BILLBOARD (counter-rotate each figure by -angle so it always faces the viewer, flip scaleX by side). Depth scale and opacity from sin/cos per frame; sort via z-index, not preserve-3d on 14 cards.
5. Ticker: reuse `gsap.ticker` like ambient.js, gate with IntersectionObserver plus `document.hidden`, and write transforms only. The wave: one travelling phase `sin(t - i*k)` driving arm lift (translateY 2-4px), never layout props. Pause pointer-parallax on coarse pointers.
6. Title: keep `h2#contact-title` with `data-reveal="chars"` (reveals.js already supports it), centred over the ring with `z-index` above and `pointer-events:none`. Pointer shift is optional; default skip it. Sample contrast of the title against ring figures behind it; put a soft ivory radial veil behind the title if any figure crosses it.
7. Fallbacks: figures static in HTML at a fixed angle (no JS); reduced motion = same static (check `reduced` from smooth.js); 8 figures at <=820 via CSS `display:none` on extras plus a smaller radius token. `data-cursor=""` on the ring so the WRG cursor shows no label. Keep the `contact` anchor scroll-margin at 72px.
8. Perf/verification: figures `loading` is not an issue (inline SVG), but keep each symbol under ~1.5 KB and total ring markup under ~12 KB. `will-change: transform` only on the 14 cards, removed in reduced motion. Screenshot check should include a frame at wave peak and one at 180 degrees rotation (back view).

## First mate
Accepted all points. (Stand-in Sonnet reviewer.)

## Definition of done
- **Screenshots** at 1440×900 and 390×844, saved in `.firstmate/reports/t21-shots/`:
  - entry at 0.5s and 1.5s
  - settled
  - after 8s (ring rotated)
  - the hand-wave moment
  - reduced motion
  - no-JS

  Look at them and iterate until it reads unmistakably as people holding hands in a slowly turning 3D circle.
- **Checks:** no console errors, 404s or overflow at 1440, 1024 and 390. Run Lighthouse.
- **Build:** `npm run build` passes.
- **Commit on your worktree branch** by exact paths: "contact: 3D ring of people holding hands around Let's work together".
- **Report:** write STATUS to `.firstmate/reports/t21-contact-circle.md`, and include your branch name.

## Rules
- No push, merge or deploy.
- No protected files and no new npm deps.
- Use recommended defaults and fix minor issues yourself.
- Leave no background processes running.
