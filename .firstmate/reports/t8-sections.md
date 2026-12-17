# T8 sections

STATUS: done. Branch `fm/t8-sections`, worktree /Users/parash/.claude/worktrees/agent-a048b2268444c92a7, commit "values accordion + 3D sectors ring". No blockers.

## What changed (only index.html inside the two sections, values.css, sectors.css, values.js, sectors.js; main.js/reveals.js/motion.css untouched, both `<section>` open/close lines byte-identical)
- Values: six numbered serif titles, all closed; `<h3><button aria-expanded aria-controls>` + `role=region aria-labelledby` panels, `inert` while closed (set by JS), one open at a time, click again closes, Up/Down/Home/End move between headers. Collapsed in CSS via `.js .value-body{height:0}` so no CLS; no-JS and reduced motion (no `.js`) show every body open, icon hidden. Open: GSAP height:auto 0.6s power3.inOut, lines mask-rise, icon + to x (back.out), number flips on rotationX, title gold-deep italic. Scroll-in: rules draw, titles rise by char (rotateX), icons pop. Hover on closed title: x shift + gold underline draw. Arch image (existing `values`, two stacked copies, no extra download) crossfades and pans/zooms with transforms to a different focus per open item; arch clip wipe + gold outline.
- Sectors: 8 existing `.panel` articles become cards of a CSS 3D ring (preserve-3d on nested tilt + ring elements, perspective 1900, rotateX -7deg, R = 1.32 x card width, cards 396px at 1440 / ~200px at 390, `overflow:clip` on the stage only). Ring geometry is pure CSS under `.js` (no layout change after load); no-JS/reduced = the old stacked list (ring UI is display:none). One `angle`: desktop it comes only from the sticky-runway ScrollTrigger progress (no pin, no ScrollTrigger snap); drag, arrows, Home/End, prev/next and side-card click all call `lenis.scrollTo` (drag = immediate scrollTo, release = inertia + snap). Lenis scroll-end debounce (150ms) snaps to the nearest card. Opacity per card by angle (quickSetter), `backface-visibility:hidden`, no filter; far cards get `inert`, non-front `aria-hidden`; `aria-live=polite` detail panel crossfades with char/line reveals (old SplitText reverted first). Entrance: ring sweeps in once. Counter 01 / 08 + hairline progress.
- Mobile (<=820 or coarse): not pinned, smaller R, swipe with ~8px horizontal-intent rule (`touch-action: pan-y`), buttons, step auto-turn every 4.6s only when in view, not hovered/focused, stops on first interaction, with a pause/play button.
- sizes attr on sector images now `(min-width: 821px) 30vw, 60vw`.

## Evidence (shots in .firstmate/reports/t8-shots/)
- values-closed/open-1440, values-open-390, values-keyboard-1440; ring-1440-a/b/c (cards 1, 4, 8), ring-1440-drag-mid, ring-390-a/b/c; reduced-motion + no-JS: values-/sectors-{reduced,nojs}-{1440,390}; anchor-sectors.
- Keyboard (values): Enter opens 1; ArrowDown + Space opens 2 and closes 1 (inert follows); Space again closes. Ring: drag 264px left -> card 02 (one card), side-card click, ArrowRight/ArrowLeft, next button, 200px wheel snapped to exactly card 04. Mobile CDP touch swipe advances, buttons work.
- Frame timing rotating the ring by scroll over 4s at 1440 (headless Chrome): p50 16.7ms, p95 16.7ms, max 16.8ms.
- CLS on a production build, full-page scroll: 1440 = 0.0025, 390 = 0.018. (The vite dev server shows 0.57 at first paint from late CSS injection; that is dev-only.) Detail panels have fixed height (desktop clamp, mobile min 22.5rem, measured worst case 347px) so changing sector shifts nothing.
- scrollWidth == innerWidth at 1440, 1024, 390 (also at 820x1180 touch), ring at every state tested.
- Lighthouse a11y: mobile 100, desktop 0.97. The only failure is `.hero-lede` colour contrast while the hero entrance animation is mid-fade (hero, not my sections; T7 area). Nothing flagged in values/sectors.
- `#sectors` nav click lands with section top at 71.5px (scroll-padding 72). `npm run build` passes; 0 console errors/warnings in all runs.

## Notes for first mate
- Custom cursor untouched (native cursor shown; stage uses grab/grabbing).
- Ring is linear on desktop (01 to 08 over the runway, 62svh per card, runway 7x62svh + 100svh); the ring itself wraps visually (card 08 sits beside 01).
- Dev server and preview on 5196 killed; nothing left running.
