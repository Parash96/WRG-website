STATUS: done. Branch fm/wrg-site. Commit "integrate v2: labels, seams, ring presence, wrap fix, QA". No blockers. dist/ rebuilt last. Port 5195 server stopped; nothing of mine is running.

## Fixes (the 7 items plus extras)
1. Wrap: sectors detail title uses SplitText `words,chars` (`.rd-word` is inline-block + nowrap); the old split is reverted before the next one. All 8 titles checked at 1440, 1024 and 390 (offsetTop of every char in a word identical during the animation). No word breaks, no overflow.
2. Labels: Values and Sectors are now `<p class="eyebrow sec-label">` (02 Values, 03 Sectors). One h2 per section is kept. 01 to 05 now run consecutively.
3. Seams: fixed-height gradient pseudo-elements (`--seam`, 5 to 9rem) at z-index -1, so they sit above the aurora and under all content. About to Values (into stone), Values to Sectors (out of stone), Sectors to Partnerships. No section-wide gradients and no overflow on runway ancestors.
4. Cursor: ring stage `data-cursor="Drag"`. Linear neighbour cards get "Go". The cue on value headers sits on the +/x icon only ("Open"/"Close"), so the label never covers a title. Over `.value-body`, `.ring-detail`, `.about-lead`, `.lede`, `.hero-lede`, `.stat-label`, `.card p` and `.contact-info` text, the ring shrinks to a dot (`is-dot`). The native grab cursor is kept. Verified with real mouse moves.
5. Ring: cards are sized from min(33vw, height left after detail and chrome). Cards are 475px at 1440x900 and 338px at 1024x768. The ring spans about 70% of the width. The tilt is offset so the ring is no longer pushed down. Perspective is 2.8R. Back cards are dimmer (steeper falloff). The floor is a static radial-gradient shadow ellipse (no reflection, no filter). Detail panel bottom: 861/900 at 1440x900, 730/768 at 1024x768. No overflow.
6. Hero: sizes changed to `(min-width: 821px) max(1260px, 100vw), 165vw` (preload imagesizes too). Measured: the cover-scaled image is about 1310 css px wide at 1440 (x1.18 entrance and x1.16 scroll scales on top). Now 2400w AVIF is picked at DPR 1 and DPR 2 at 1440, 1920 and 1024, and at 390 DPR 3. Before, 1200w was picked at DPR 1, so it was upscaled. DPR 2 at full open still needs about 2900px, so it tops out at 2400w; reported rather than upscaled (no new images allowed).
7. QA below.

Extras:
- Lede contrast: eyebrow, lede and scroll cue now enter by clip-path + y only (CSS keyframe on phones, GSAP on desktop). Opacity stays 1; sampled every frame at 1440 and 390: 0 frames with opacity < 1.
- Ring init is lazy (IntersectionObserver, rootMargin 100% either side, and `refresh()` after). Cursor, band and others stay in the idle chain. The runway height is pure CSS, so nothing moves.
- Pre-existing bug found and fixed: at 390, `.card-media` had height 0 until its lazy image loaded (partnerships grew 1058 to 1845px after load). `/#contact` on phones landed one screen short (contact top at 860px). Fix: `.card-media { width:100%; flex:none }`. Now `/#contact` lands at 72px at 390.
- Linear runway: clicking the wrapped neighbour (card 08 beside 01) used to jump 7 cards. It is now ignored on desktop.

## Scores, before to after (local production build, Lighthouse 13.9, headless)
| | before | after |
|---|---|---|
| Desktop perf (x3) | 99/99/99 (TBT 10/10/0) | 99/99/99 (TBT 10/0/0) |
| Desktop a11y (x3) | 100/100/100 | 100/100/100 |
| Mobile perf | 98 (TBT 150) | 100/100/100 (TBT 80/80/90); one cold first run gave 89 (TBT 450), not reproduced in 3 reruns |
| Mobile a11y | 100 | 100 |
| best practices, SEO | 100, 100 | 100, 100 |
| LCP desktop / mobile | 0.8s / 1.6s | 0.4 to 0.8s / 0.9s |
| CLS | 0 | 0 |
Note: this machine is faster than T7's (T7 measured desktop TBT 240 and perf 91). The lazy ring init removes its init cost from load either way.

## Other QA (production build on 5195)
- Console errors/warnings: 0. HTTP >= 400: 0. Overflow: 0 at 1440, 1024 and 390 (also reduced-motion and no-JS at 1440 and 390).
- Scroll CLS (full-page wheel scroll): 1440 0.0002, 1024 0.0029, 390 0.0057.
- Frame timing: scroll p50 16.7 / p95 16.7 / p99 16.8 at 1024 and 390. At 1440 p99 33ms (one frame, around scrollY 700 to 800). Ring wheel rotation, 447 frames: p50, p95, p99 and max all 16.7 to 16.8ms. Ring drag and keys work.
- Deep links at 1440 and 390 (#about, #values, #sectors, #partnerships, #contact): top = 72px each. Nav clicks in sequence (including after the ring) land at 72. `#values` by hash with an accordion item open lands at 72 and stays open.
- Keyboard: accordion Up/Down/Home/End, Enter and Space toggle (one open at a time, inert follows). Ring: Arrow keys, Home/End, prev/next buttons and drag all work. Mobile menu: Enter opens, Tab moves inside, Esc closes and returns focus to the toggle. A menu link click lands at 72.
- Reduced motion and no-JS: full pages render with everything visible (screenshots; lazy images show as placeholders in the no-JS fullPage shot only because nothing scrolls).
- `git status --porcelain source/` is empty.

## Shots
.firstmate/reports/t9-shots/: {1440,390}-hero, about, values-closed, values-open, ring-a/b/c, partnerships, contact, reduced-full, nojs-full. I looked at them (hero, about, values closed/open, ring a/b/c, mobile ring, hero, values-open, no-JS).

## For the first mate
- Menu numbers (01 About, 02 Sectors, 03 Partnerships, 04 Contact) don't match the section labels, because Values isn't in the nav. I left it alone (copy/nav out of scope). Adding "Values" to nav, menu and footer would fix it.
- Unverified: a real headed mouse and DPR 2 visual sharpness (only the chosen source file was verified).
