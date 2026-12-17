# T8 — Values accordion + 3D sectors ring (crewmate, skilled, sonnet)

## Captain's intent
"What we stand for part needs just the titles and open description when clicked. Also use animation to showcase these options. The where we work section can be a round 3d animation." Classy, light background.

## Spec
Read `.firstmate/context/design-v2.md` (shared direction; T7 implements the global parts in parallel on another branch). You own ONLY `<section id="values">` and `<section id="sectors">` in `index.html`, `src/styles/values.css`, `src/styles/sectors.css`, `src/js/sectors.js`, a new `src/js/values.js`, and the values/sectors import+init lines in `src/main.js`. Don't edit anything else (T7 is changing it).

### A. Values — animated accordion
- Show only the six titles (large serif, numbered 01–06, with a +/× icon). Description hidden until clicked; clicking opens it (GSAP height:auto tween ~.6s power3.inOut, text lines fade/rise in), and closes any other open item (one open at a time; clicking open item closes it).
- Showcase animation: on scroll-in, titles stagger in (char/line rise), gold rules draw; the icon rotates +→×; the number flips; the open item's title shifts to gold italic; a left-side arch image (use existing `values` image, Kathmandu temple roofs) gets a subtle zoom/pan change per opened item (e.g. different object-position + scale per index, crossfaded) so opening feels alive. Hover on a closed title: slight x-shift and gold underline draw.
- Accessible: `<button aria-expanded aria-controls>` headings, `role="region"` panels with `aria-labelledby`, keyboard (Enter/Space; optional arrow up/down between headers). No-JS and reduced-motion: all descriptions visible (no hidden content), static.

### B. Sectors — round 3D ring
- Replace the horizontal sticky runway with a **3D carousel ring**: 8 sector cards placed on a cylinder (`transform-style: preserve-3d`, each card `rotateY(i*45deg) translateZ(R)`), perspective ~1600–2000px, slight X tilt of the ring (e.g. rotateX(-6deg)) for depth. Front card is full opacity/scale; back cards dimmed (opacity by angle, computed each tick) and `backface-visibility` handled.
- Card content: image (or the existing typographic frame for 01 & 08, `media--type`), number, sector name, companies, key figure. Below/beside the ring: an **active sector detail** panel (name, companies, description, figure) that crossfades/char-reveals when the front card changes, plus "01 / 08" counter and prev/next buttons.
- Interaction: section is pinned on desktop (sticky runway, NOT ScrollTrigger `pin`, to keep CLS 0 — see t5 report), and vertical scroll rotates the ring through all 8 (snap to nearest card at the end of scroll); also **drag/swipe** to rotate (pointer events with inertia, snap), arrow keys and prev/next buttons; clicking a side card brings it to front. Gentle idle auto-rotation only when not interacting and in view (pause on hover/focus).
- Mobile (≤820px): ring smaller (R scaled), not pinned; swipe + buttons to rotate; detail panel below.
- Reduced motion / no-JS: plain stacked list of all 8 sectors (current stacked layout), fully readable.
- Performance: transforms only; update opacity/zIndex via gsap.quickSetter; images `loading=lazy` with decode; no filter on cards (use opacity + a pre-rendered gradient overlay for dimming).

## Context
- `.firstmate/crew.md`, `.firstmate/reports/t5-fixes.md` and `t6-trim.md` (current sectors implementation + typographic frames + perf lessons), `.firstmate/context/motion-catalog.md` (reference "02 The Band" ring: drag/swipe/scroll to turn the ring; front figure clickable; Enter key).
- T7 will export `revealChars(el)` / `revealLines(el)` from `src/js/reveals.js` and `.arch`, `.media--hover` classes — but since you run in parallel, implement your own small local reveal helpers inside values.js/sectors.js (GSAP + SplitText) so you don't depend on T7's code.
- You are working in your own git worktree/branch; first mate merges into `fm/wrg-site`.

## Assistant's advice
(filled after review)

## Definition of done
- `npm run build` passes; no console errors/warnings.
- Playwright (channel:'chrome'): values closed state, one open item, and keyboard toggle; ring at 3 rotation states at 1440 + 390; drag test (pointer down/move/up rotates and snaps); reduced-motion + no-JS screenshots of both sections → `.firstmate/reports/t8-shots/`. You looked at them; ring reads as a premium 3D showcase, not a gimmick.
- Frame timing while rotating the ring at 1440: p95 ≤ 20ms; scroll CLS < 0.05; no horizontal overflow at 1440/1024/390.
- Commit on your branch with exact paths: "values accordion + 3D sectors ring".

## Rules
- Do not merge, push, publish, or delete anything outside your worktree/scratch.
- Never edit protected files (.firstmate/crew.md, package.json, package-lock.json, README.md, source/). No new deps.
- Ports 5173/5192/5193 belong to other projects, 5199 is the captain's preview — use 5196 and kill only your PID.
- Do not ask the captain; if blocked, return BLOCKED: <decision, options, recommendation>.
- End with STATUS block; write it to .firstmate/reports/t8-sections.md too (in your worktree). Leave no background processes.
