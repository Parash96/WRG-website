# T12 STATUS: DONE (needs merge check with T10/T11)

Worktree: /Users/parash/.claude/worktrees/agent-a4ab1573105cedc84   Branch: fm/t12-cursor-bg (from c9455d5)

## Built
- Logo cursor (src/js/cursor.js, init name kept): single fixed element, WRG mark ~26px. Hotspot = 4px ink point at the element origin, written 1:1 in pointermove (no lerp); mark hangs 5px down-right. Decoration only lags: mountain cut-outs parallax with velocity, tilt, rise on links, breathing sun (scale 1.03, 3s), ring draws on links/labels, grows 1.6x on links, label pill under mark for [data-cursor] and default "View" over media, press squash, gold click ripple (400ms). Deep-gold variant over .btn.
- Native cursor hidden only via html.has-logo-cursor, added after first mouse pointermove; removed on document pointerleave, mouseleave, blur, visibilitychange, touch/pen pointers. Skipped entirely: reduced motion, <=820px, any-pointer:coarse hybrids, forced-colors. Text (p, li, h1-h3, dd, dt) and inputs keep the I-beam (mark fades beside it). If JS fails the class is never added.
- Cursor CSS moved from fx.css (only the cursor block deleted) to src/styles/ambient.css (imported after contact.css).
- Ambient (src/js/ambient.js + ambient.css, inited via a new line in main.js after the idle chain; the idle-chain line is untouched): Values wash + faint (11%) sector-energy Ken-Burns far from the arch + 22 gold dust particles (canvas, DPR<=1.5, ~30fps) + slow rotating contour rings. Sectors (inside .ring-stage, js only): breathing spotlight + two counter-rotating contour rings. Partnerships: wash + 3 sector-photo fragments (engineering, healthcare, trading) with scroll+pointer parallax and slow bob. Contact: mirrored contact photo panning 70s under champagne veil, gold sheen, contours drift (CSS translate property) and lighter strokes. Footer: gold sweep on the top hairline.
- Pause logic: IntersectionObserver per section toggles .amb-paused (CSS animations pause, ticker skips); document.hidden skips; one gsap.ticker callback; layers built lazily (100% rootMargin). Reduced motion: no cursor, CSS animations off, layers visible and static, dust drawn once.
- Files: src/js/cursor.js, src/js/ambient.js, src/styles/ambient.css, src/styles/main.css (+1 import), src/styles/fx.css (cursor block removed), src/main.js (+1 import, +1 call line), index.html (5 decorative aria-hidden blocks).

## Verified
- npm ci, npm run build pass; console errors: none (1440, 1024, 390, reduced). Overflow 0 at 1440/1024/390.
- Lighthouse (localhost): desktop a11y 100 / perf 99, CLS 0; mobile a11y 100 / perf 98, CLS 0.
- Click accuracy: .lc transform equals pointer coords exactly after move and click.
- Contrast, worst-case pixels (text hidden, 1st-percentile darkest bg under every text box; contact at both ends of the pan), gold-deep 13px labels vs baseline without ambient: values 4.82 (base 5.13), sectors 4.64 (4.61), partnerships 4.98 (4.98) at 1440; 390: values 4.94, sectors 4.91, partnerships 4.50, contact 4.69/4.21. Contact 1440: 4.91 frame 0, 4.30 worst pan frame, versus 4.34 baseline: the shortfall is the existing 1px gold contour lines crossing a glyph, not the photo. Body/title text (graphite/ink) is well above AA everywhere.
- Frame time, headed Chrome, 1200px/s full-page scroll, machine loaded (load avg ~5, other crew running): p95 50ms with layers vs 36-50ms with layers hidden (A/B, 2 runs each, noisy), p50 17ms. Does NOT meet p95 <= 20ms standalone in this environment, and the baseline without my layers did not either under this load; the delta is within noise. Real budget must be re-measured after T10/T11 merge on a quiet machine.
- Screenshots: .firstmate/reports/t12-shots/ (cursor-idle/link/image/press/ripple/btn, values/sectors/partners/contact at 1440 and 390, footer-1440, reduced-full). Looked at all of them.

## Notes / risks
- Contact band uses the same photo as the contact arch (per the brief); mirrored and heavily veiled so it reads as atmosphere.
- Sectors ambient is hidden when .js is absent (reduced motion shows the plain list, no stage to attach to).
- reduced-full.png shows blank lazy images because a full-page shot does not scroll; not a bug.
- Not run: Windows/forced-colors visual check, 820 width screenshots.
