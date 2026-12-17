# T13 — Integration pass: performance budget + polish after T10/T11/T12 (crewmate, skilled, sonnet)

## Captain's intent
Drum marquee (almosthuman-style), About as doubletake-style moving wall, WRG logo cursor, livelier backgrounds — "the website right now is plain and boring" — while staying classy, light and smooth.

## State
All merged on `fm/wrg-site` (HEAD after "merge T12 logo cursor + ambient backgrounds"). Reports: `.firstmate/reports/t10-hero.md`, `t11-drum.md`, `t12-cursor-bg.md` (in the main worktree after merge). Build passes, 0 console errors, no overflow at 1440/390.

## Spec
1. **Performance budget with everything stacked.** Measure frame time in headed Chrome (`channel:'chrome'`, headless:false if possible), scripted full-page scroll at 1440 at 1200px/s, 3 runs, and record the machine load (`uptime`). Also measure with each heavy layer toggled off in turn: About wall, drum, sectors ring, ambient layers, aurora canvas, cursor. That gives the attribution. Target: p95 ≤ 20ms on a quiet run.
   - Fix the top offenders. Make sure only on-screen layers tick, with exactly one rAF/ticker per system.
   - Use `content-visibility:auto` or IntersectionObserver gating for off-screen sections where safe (it must not break ScrollTrigger measurements or anchors).
   - Remove any per-frame style or layout reads, and keep canvas DPR ≤ 1.5.
   - Make sure nothing animates `filter`, `background-position`, `box-shadow` or `backdrop-filter`.
   - If the machine is loaded, also report a `performance.now()`-based CPU-time-per-frame metric (scripting + rendering from a Chrome trace).
2. **Drum and wall back to back.** The drum sits directly above the About wall, so both move in one viewport. Add breathing room: generous spacing or a soft ivory seam between them. The wall's columns should not be running while the drum is the dominant element; start them once About is about 30% in view. Keep both.
3. **Mobile About wall.** At 390 it is barely visible behind the veil. Show more of the wall: a visible band of tiles above or below the copy, with the veil only behind the text, while keeping AA contrast (pixel-sample).
4. **Contact label contrast** at 390 is 4.21 and at 1440 is 4.30 on the worst pan frame. Raise it to ≥ 4.5: local veil or text backing, or a darker label colour.
5. **Drum mobile caption.** Some line ends get a trailing diamond. Use separators that never orphan, e.g. hide separators at line wraps or split into two centred lines.
6. **Unused assets.** Remove `about-600/1200.webp` if no markup uses them, along with their `images.json` and CREDITS entries if they're unused everywhere.
7. **Cursor sanity across sections.** The cursor must be visible and correct over the drum, wall, ring, values, partnerships, contact and footer. Labels: "Drag" on the ring, nothing misleading on decorative layers.
8. **Final checks:**
   - Lighthouse desktop and mobile: a11y 100, perf ≥ 90.
   - CLS < 0.05.
   - No overflow at 1440/1024/390.
   - Deep links and nav clicks land at 72px.
   - Reduced-motion and no-JS full pages show all content.
   - `git status --porcelain source/` is empty.

## Context
- Playwright is at /private/tmp/claude-501/s/805779937403/scratchpad/t3/node_modules.
- Scratch is /private/tmp/claude-501/s/805779937403/scratchpad/t13. Use port 5188.
- Never kill 5199, the captain's preview, which serves dist/. Rebuild dist/ only as the final step. Also leave 5173, 5192 and 5193 alone.

## Assistant's advice
Follow every numbered point below; they override the Spec where they conflict.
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

## Definition of done
- A frame-time table, before and after, with per-layer attribution and the load average.
- Screenshots at 1440 and 390 in `.firstmate/reports/t13-shots/`: hero, drum, the drum→about transition, about, values, sectors ring, partnerships, contact, footer, plus reduced-motion and no-JS full pages. You have looked at them.
- Commit exact paths: "integrate T10-T12: perf budget, drum/wall spacing, mobile wall, contrast, polish".

## Rules
- No merge, push or publish.
- No edits to protected files and no new dependencies.
- Don't ask the captain; report BLOCKED if needed.
- STATUS block → `.firstmate/reports/t13-integrate.md`. Leave no background processes running.
