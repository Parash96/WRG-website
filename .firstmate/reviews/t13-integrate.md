# Assistant review — t13-integrate
VERDICT: change (small)
1. The measurement gate needs redefining. Load is 3.5–5.6 right now, and T12 got p95 ~50ms *with or without* its layers, so wall-clock frame time is measuring the machine, not the page. Make the gate a Chrome trace (CDP `Tracing`, categories devtools.timeline): main-thread time per frame p95 ≤ 8ms, no long task over 50ms during the scroll, plus the layer count from CDP `LayerTree` (target < ~40). Report the p95 frame time too, with `uptime`, but don't chase it on a loaded box.
2. Don't use `content-visibility:auto`. It changes section heights until they render, which breaks ScrollTrigger start/end values, the ring's sticky runway maths, anchor landing at 72px and Lenis limits, and it adds CLS. Use IntersectionObserver gating only.
3. Loops to fold: `background.js` runs its own rAF (lines 49/54) while ambient, band (the drum), cursor and Lenis use `gsap.ticker`. Move the aurora onto the ticker, with IntersectionObserver and `document.hidden` gating. Each ticker callback should return early when its system is off-screen, rather than being only "paused" by state.
4. The drum ships 27 separate files (`d01-energy`, `d14-energy`, `d25-energy`… are the same photo three times). Dedupe to one file per photo (~13) and reuse the URLs: half the requests and decodes, same look.
5. CREDITS: the wall and drum thumbnails are derivatives of the Unsplash photos, so their credits must stay. Remove `about-*` (or any entry) only if no derived file comes from that photo either.
6. Wall gating: pause the columns with `.js` scoping, e.g. `.js .about-wall:not(.is-live) .wall-col{animation-play-state:paused}`. Under no-JS the CSS animation then either runs or stays static, but never ends up hidden. Toggle `.is-live` from an IntersectionObserver at about 30% visible, and also pause when it leaves.
7. Contact label: use a darker label colour (ink or graphite on the veil) rather than another veil layer. That's simplest, costs nothing and keeps the photo visible. Re-sample at the brightest pan frame.
8. Drum caption on mobile: separators in CSS can't know where a line breaks. Render two explicit centred lines at ≤ 820px, or drop the separators and use a middle-dot-free list with `gap`.
9. Cursor check, done by code as well as by eye: at 20 random interactive targets, move the mouse to the element's edge and assert that `document.elementFromPoint(x,y)` is the target and that the click fires, to prove the hotspot is 1:1. Also check `has-logo-cursor` is removed on mouseleave and under `(any-pointer:coarse)`.
10. Mobile wall: if you show more of it at 390, keep it to 4 columns or fewer with ~50% photo tiles, so mobile Lighthouse perf stays ≥ 90. Rebuild dist/ last, as the brief says.

## First mate
Accepted all points.
