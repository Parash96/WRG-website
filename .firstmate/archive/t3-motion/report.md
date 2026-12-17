STATUS: done

## What changed (commit "add motion layer: lenis, reveals, pinned sectors, marquee, intro")
- New: src/js/hero.js, src/js/magnet.js, src/styles/motion.css. Filled: smooth, intro, background, reveals, sectors, marquee. Wired in src/main.js (sectors init before reveals so pin spacing is right; ScrollTrigger.sort; refresh on load and fonts).
- index.html: inline head script adds `.js` (never under reduced motion) and `.intro-pending` (first visit in session, no hash); fail-safe removes `.js` after 6s if main.js never ran. `data-reveal="lines"` added to the h2s and contact title.
- Hidden start states live in motion.css under `.js` + no-preference, so no flash. No JS, or reduced motion: everything visible (verified by screenshot).
- layout.css: grain lost `mix-blend-mode: multiply` (it cost ~100 ms/frame over the moving gold light). nav.css: scrolled nav is now 94% ivory with no backdrop-filter (blur made the pinned section janky).
- Used `gsap/SplitText` (ships inside the gsap package, no new dep) for h2 line reveals.
- No new deps in package.json.

## Built per spec
Lenis (lerp .1, driven by gsap.ticker, lagSmoothing 0, lenis.resize on ST refresh, anchors via Lenis; nav .is-scrolled at 24px); intro (sun rises, peaks rise, wordmark, wipe up; 1.23s total, hero entrance starts at the wipe; sessionStorage `wrg-intro`; hero image decode runs during it); hero (masked lines, eyebrow/lede fade-up, image clip-wipe + scale 1.18 to 1, scroll parallax and headline drift); gold light drift + pointer lerp (max 40px), static grain; line reveals, word scrub, counters, media wipes + parallax, values rules; pinned horizontal sectors (matchMedia, `.is-horizontal` toggled, ease none, containerAnimation parallax, gold progress bar, "01 / 08"; stacked + reveals on mobile/touch); two-row marquee using the markup duplicate, velocity boost to 3x, direction follows scroll, paused off-screen; magnetic contact button (<=10px, elastic return).

## Deliberate deviations
- Velocity skew REMOVED. Implemented (picture, img and frame variants, <=1.5deg); in real Chrome every variant cost 2x to 8x frame time (50 to 260 ms/frame while scrolling with skew on, 16.7 ms off). Not shippable for a "barely noticeable" effect. Trivial to revisit with a GPU-friendlier approach.
- Background colour shift between sections not added: Values and Partnerships already carry an opaque stone band, so a fixed overlay would be hidden or redundant. No mix-blend anywhere.
- Panel text reveals inside the pin skipped (restraint); panels get image parallax only.

## Verified (Playwright, channel chrome, headless:false, vite preview)
- build passes; 0 console errors/warnings at 1440 and 390 (dev and preview paths exercised on preview). scrollWidth == innerWidth at 1440 and 390.
- Screens in .firstmate/reports/t3-shots/: intro-hero-sequence.png (screencast frames), 1440-*.png and 390-*.png (hero scroll, about, values, sectors intro/pin-start/mid/end, partners, marquee, contact), anchor-contact.png, focus-panel6.png, reduced-motion-full-1440.png / -390.png (all content visible, no pin, no marquee, final numbers), no-js-full.png (content visible).
- Anchors from top: #contact, #partnerships, #sectors, #about all land with section top at 72px (nav clear), including across the 8000px pin. Focus on panel 6 title while pinned: sectors.scrollLeft stays 0, page scrolls so panel 6 is on screen.
- Frame timing (headed Chrome 159, rAF deltas during scripted whole-page scroll, machine busy with other work, so treat as indicative, not a 60fps claim):
  - 1440 @1200 px/s: 737 frames, p50 16.7, p95 18.4, p99 18.7, max 19 ms, 100% <=20ms
  - 1440 @2400 px/s: 367 frames, p50 16.7, p95 18.4, max 19 ms
  - 390 @1500 px/s: 512 frames, p50 16.7, p95 18.3, max 19 ms
  - Display is 60 Hz so 16.7 is the floor; earlier builds measured 33 to 200 ms (blend, blur, un-promoted track, word spans), fixed.
- LCP (localhost, 1440): first visit (intro plays) 1584 ms, element is the hero lede; repeat with sessionStorage flag 1004 ms. Hero image decode starts during the intro. Not run: Lighthouse, 820/320 widths.

## Notes for first mate
- Pin length is ~8000px at 1440 (8 panels at 1:1 scroll to translate). Long but smooth; shorten by scaling `end` in sectors.js if wanted.
- Marquee direction flips with scroll direction and stays flipped until the next scroll the other way.
- Scratch tools: /private/tmp/claude-501/s/805779937403/scratchpad/t3/*.mjs.
