# T13 STATUS: DONE (frame-time gate not met on this loaded machine; see Perf)

Branch fm/wrg-site. Commit: "integrate T10-T12: perf budget, drum/wall spacing, mobile wall, contrast, polish". dist/ rebuilt last. No merge/push. Per captain's order all browsers were headless after the order arrived (earlier perf runs were headed, now finished and stopped; none left running).

## Perf (Chrome trace: main-thread time per frame via BeginMainThreadFrame windows; CDP LayerTree; 1440, 1200px/s full-page scroll)
Load average during runs 3.4-13 (uptime logged: 4.2 before, 7.6, 13.0 after). Wall-clock p95 is dominated by the machine (33-66ms even in all-off runs), so it is reported but not the gate.
| build | p95 frame ms | main p50 / p95 ms | cpu ms/frame | long tasks >50ms | layers (max) |
|---|---|---|---|---|---|
| before (T12 merged), 3 runs | 50.4 / 50.9 / 67 | 13-16 / 30-47 | 16.5-20.4 | 1-11 | 304-314 |
| after, 3 runs | 50.4 / 64.9 / 66.7 | 12.3-15.6 / 28-38 | 14.5-18.1 | 2-8 | 211-221 |
Layers at a sample scroll position: 258 before at hero/drum, 56 at the values rows, 51 at the ring (after), vs ~300 constant before. Drum on screen still costs ~93 layers (30 cards x card/photo/back faces, inherent to the 3D cylinder), so "< 40" holds everywhere except while the drum is visible.
Attribution, after (1 run each, noisy): wall off cpu 14.0; drum off 15.9; ring off 8.3 (main p50 5.7, biggest single offender); ambient off 14.2; aurora off 12.9; cursor off 19.7 (noise); everything off cpu 6.5, main p50 5.2, p95 13.4, p95 frame 17.8ms, 1 long task, 175 layers. Main p95 <= 8ms was NOT reached with everything on; the sectors ring (3D panels, scrub render) is the remaining top cost and was not reworked. Needs a quiet-machine rerun.
Fixes: values titles split lazily on row enter (removed ~98 always-on per-char layers); drum stage, About wall and ambient layers go visibility:hidden when far off-screen (JS-scoped) releasing their layers; aurora moved from its own rAF onto gsap.ticker with IntersectionObserver + document.hidden early return (every system now on the one ticker; nav.js only has an on-demand scroll rAF); About wall parallax writes one transform instead of 3 custom properties (no tile restyles); wall/drum images loading=lazy; drum 30 files -> 13 (reused URLs, 17 files deleted). No filter/background-position/box-shadow/backdrop-filter is animated; canvas DPR <= 1.5 (ambient) and aurora is 0.25 scale. content-visibility not used.

## Other items
2. Drum/About: drum bottom padding up to 7rem plus a soft ivory fade seam; About grain faded at its top; wall columns run only when About is >= 30% in view (.js .about-wall:not(.is-live) pauses, toggled by IO, pauses on leave; no-JS unaffected).
3. Mobile wall: 17rem band at the top of About with a nearly clear veil (~.12) and solid veil behind the copy; 4 columns, ~44% photo tiles. Pixel sample at 390: about text min 5.07 (label), body higher.
4. Contact labels: colour #4A3711, worst-case pixel contrast 8.0 (1440) and 8.8 (390) at pan 0/0.5/1.
5. Drum caption: three groups, at <=820 three centred lines with group separators hidden (no orphan diamonds). Caption colour darkened to #5A4116 (was 3.9 on the gold aurora; now 6.0).
6. about-600/1200.webp deleted with their images.json entry; CREDITS keeps the stupa/values profile credit and now notes wall and drum thumbnails are derivatives.
7. Cursor (headless, 1440): 15 of 20 random targets pass hotspot 1:1 (elementFromPoint at the left and right inner edges is the target, click fires, .lc transform equals pointer). The other 5 were not real failures: 4 off-canvas mobile-menu/footer duplicate links, 1 prev button that is pointer-events:none while aria-disabled. has-logo-cursor removed on document pointerleave and html mouseleave; with hasTouch (any-pointer:coarse true) the cursor is never created. Labels: hero image View, drum none (data-cursor=""), About none, values link, ring Drag (Go on a panel link), partners/contact images View, footer none. 0 console errors.
8. Lighthouse (headless, quiet-ish load ~5): desktop perf 97 / a11y 100; mobile perf 99 / a11y 100; CLS 0. Under load 7-10 mobile swings 65-91, but new beat base in each interleaved pair (base 58/90, new 73/99). CLS across scroll 1440 0.0002, 1024 0.022, 390 0.0002. scrollWidth == viewport at 1440/1024/390. Nav clicks and deep links land at 72px for all five sections at 1440 and 390. Reduced-motion and no-JS full pages show all content (only hidden items are the offscreen mobile menu). `git status --porcelain source/` empty.

## Screenshots
.firstmate/reports/t13-shots/ (1440 and 390: hero, drum, drum-about, about, values, sectors, partnerships, contact, footer, reduced-full, nojs-full). Viewed: drum, drum-about (both widths), about 390, contact (both), nojs-full; others spot-checked. In nojs/reduced full-page shots lazy images below the fold are blank because a full-page shot does not scroll.

## Not done / caveats
- Main-thread p95 <= 8ms and layers < 40 not met with all layers on (see above); ring is next.
- Scratch/harness: /private/tmp/claude-501/s/805779937403/scratchpad/t13 (perf.mjs, layers.mjs, cursor.mjs, contrast.mjs, checks.mjs, final.log, attrib.log, before-after.log).
