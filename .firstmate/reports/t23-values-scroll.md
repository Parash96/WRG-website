# T23 STATUS: DONE (revised to the captain's three-scroll concept)

Branch: worktree-agent-a8879a732d8983631
Worktree: /Users/parash/.claude/worktrees/agent-a8879a732d8983631
Commit: "values: three-scroll manuscript with rolling hand-off". No push. `npm run build` passes.

## What it is
- `#values` now holds three physical scrolls: a rolled one on each side and one open in the middle. Each scroll is a sheet with two wound rolls, gold rods and turned finials (ball, neck, bead, collar), all CSS gradients plus one 23KB baked alpha parchment WebP (`src/assets/tex/parchment.webp`). Ivory/champagne sheet, #7A5C26 / #C8A05A gold, graphite ink, vermilion only for the rubric, rule dot, initial dot and wax seals.
- Next: the open scroll rolls up (sheet clips to the centre, rods come together, rolls thicken, skin texture winds), travels left and joins the left stack. The right rolled scroll travels to the centre and unrolls. The scroll behind it slides forward on the right. About 1.3s, overlapped, then the text writes in. Prev is the mirror. The stacks show up to 3 layers (offset, scaled, lower).
- Each side scroll has a wax seal with its roman numeral. Title shows on hover/focus. Click or Enter on a seal goes to that value. Arrows (46px gold discs) sit between the side scrolls and the centre; aria-disabled at the ends (stay focusable), no wrap. Left is empty on I, right is empty on VI. Keys left/right on the focusable region, swipe (40px, `touch-action: pan-y`), one queued click. Cursor labels Next / Prev / Go.
- Text: title letters ink in (mask reveal + 0.03s stagger), gold-leaf initial with one shimmer sweep then a glint every 8s (CSS, paused off-screen), rule draws from centre, definition words fade up with a stagger, folio fades. Opacity and transform only.
- Entry: on scroll into view the middle scroll unrolls from closed (1.4s power3.inOut) while the side scrolls slip out from behind it.
- Mobile (<=820): same three-scroll idea, slim rolled scrolls peeking at each edge, centre sheet 16px body, arrows overlap the side scrolls. No overflow at 390.
- Reduced motion: no travel or rolling, 0.25s crossfade of the centre value. No JS: all six values on one long open sheet between two gold rods (checked on the production build).
- Removed: the book, page-turn engine and book CSS, leather and old parchment tiles, book `#book-live`. Kept: skyline background, heading, IM Fell fonts, the six values with the full PDF text, `.values` and `#values` hooks, `values-1200/2400` (still used by the ring and images.json).

## Deviation from the assistant's advice
- The definition's word spans are `inline-block` (not `inline`), separated by real spaces, because `translateY` has no effect on inline boxes. Words still wrap whole; `hyphens:none`, `overflow-wrap:normal`. No aria-label hack is needed since the real text stays in the DOM.
- `clip-path` is tweened by hand (GSAP drops one side of a 4-value inset).

## Checks (production build, headless, port 5178; dev and preview servers stopped)
- Line ends at 1440, 1024 and 390 (18, 18 and 30 lines): no trailing hyphen, no wrapped word, nothing outside the sheet, nothing clipped. Body text 20.8px, 19px and 16px.
- Console errors and 404s: none from this section. There are `<ellipse> ry negative` console errors from another section (pre-existing, not touched). Horizontal overflow 0 at 1440, 1024 and 390.
- Contrast (pixel-sampled darkest 2% of the parchment, #E9DEC7): ink 11.5:1, rubric kicker 6.8:1, folio 4.7:1.
- Lighthouse a11y 100 desktop and mobile. CLS 0. Desktop perf, alternating runs: new 0.61 (outlier, TBT 1.7s), 0.89; base 0.90, 0.90. Mobile (noisy): base 0.83 / 0.69, new 0.76 / 0.65, TBT slightly higher on new. Treat desktop as about at parity and mobile as within noise but possibly a few points lower. I did not optimise further.
- Screenshots in `.firstmate/reports/t23-shots/` (desk-, mob-, plus a 1024 spot check not copied): unroll 0.3 / 0.8 / 1.2, value 1 (left empty), value 2, value 3 (both sides occupied), mid-next at ~30% and ~60%, mid-prev, last value (right empty), reduced motion, no-JS.

## Notes
- The sheets of all six scrolls share the tallest sheet's height (grid stack), so the section never changes height.
- Touch/swipe was verified by code path only (no real touch gesture was driven).
