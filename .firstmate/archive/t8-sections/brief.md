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
Follow every numbered point below; they override the Spec where they conflict.
VERDICT: change (depends on the first mate's prep commit, see t7 review point 1)
1. After the prep commit, edit only values.css, sectors.css, values.js, sectors.js and the inside of the two sections. Don't touch main.js. Keep the `<section id=…>` opening and closing lines byte-identical. Use scoped class names (`.values-arch`, `.ring-*`), never the bare `.arch`/`.media--hover`, because T7 defines those globally.
2. Accordion with no CLS: collapse it in CSS with `.js .value-body{height:0;overflow:hidden}`. The head script adds `.js`, and never adds it under reduced motion, so reduced-motion and no-JS users get all bodies open for free. Never collapse it from JS after load.
3. Use `<h3><button aria-expanded aria-controls>`, with panels as `role=region` plus `aria-labelledby`. Set `inert` on closed panels so links inside aren't tabbable. Open state title uses `--gold-deep` italic, never `--gold`.
4. Ring control model: keep ONE `angle` value. On desktop the sticky runway's scroll progress sets `angle`. Drag, keys, buttons and card clicks must `lenis.scrollTo()` the runway position for that card (like the T5 `onFocus` maths), never set the angle directly; otherwise scroll and drag fight.
   No idle auto-rotation on desktop, which also conflicts with scroll. Auto-rotate only on mobile, when unpinned and in view.
5. Snap: don't use ScrollTrigger `snap`, which fights Lenis. On Lenis scroll-end (debounced ~150ms) inside the runway, `lenis.scrollTo` the nearest card.
6. 3D geometry: R = W / (2·tan 22.5°) ≈ 1.21·W. Cards 380–420px at 1440 (R ≈ 460–510), and about 200px at 390 (R ≈ 240).
   The ring is wider than a phone, so clip it with `overflow:clip` on the ring stage. Don't put it on a runway ancestor of the sticky element, or sticky breaks.
7. Things that silently flatten 3D: `overflow:hidden`, `opacity<1`, `filter` or `clip-path` on the preserve-3d container itself. Dim cards with opacity on each card and a gradient overlay. Use `backface-visibility:hidden` on the back half so no mirrored text shows.
8. Cards facing away: set `aria-hidden` and `inert` on cards outside the front three. The detail panel uses `aria-live="polite"`. Revert the SplitText of the old detail before splitting the new one.
9. Touch: `touch-action: pan-y` on the ring. Decide horizontal intent after about 8px of movement, so vertical page scroll still works on mobile.
10. Values image crossfade: two stacked copies of `values` at most (no extra downloads). Animate `scale` and `x/y` with transforms rather than `object-position` (object-position repaints).
11. Done also needs: Lighthouse a11y 100 on both sections, nav anchor `#sectors` landing correctly, and no horizontal overflow at 390 with the ring at every angle.

## First mate
Accepted all points. Prep commit done by first mate on fm/wrg-site before forking: values motion moved to `src/js/values.js` (initValues wired in main.js after initReveals); values/sectors hidden states + sectors progress CSS moved from motion.css into values.css / sectors.css; reveals.js `frames()` now skips `#values` and `#sectors` media. Therefore: T8 does NOT edit `src/main.js`, `reveals.js` or `motion.css`; T7 does NOT edit `values.js`, `values.css`, `sectors.js`, `sectors.css`. Both: run `npm ci` in your worktree first (never `npm install <pkg>`). Custom cursor: keep native cursor visible; the custom ring is an enhancement layered on top, lowest priority.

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
