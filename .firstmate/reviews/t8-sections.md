# Assistant review — t8-sections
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
