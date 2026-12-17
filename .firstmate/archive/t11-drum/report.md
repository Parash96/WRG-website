STATUS: DONE (branch fm/t11-drum, worktree /Users/parash/.claude/worktrees/agent-af9ee6c18afd7eeac)

What shipped
- Word band replaced by a 3D picture drum between hero and #about: 30 two-sided cards (13 distinct photos, up to 3 crops each, hero once) on a cylinder, R derived from the belt circumference (~1040px at 1440), perspective 1800 (1200 on phones), tilt -7deg, belt centred at translateZ(-R) so the front row sits at z=0.
- Entrance (once, when 35% on screen): flat line glides in, then bends into the cylinder (true arc-length bend, curvature 0 -> 1/R) while spinning in; then switches to the settled mode.
- Run: ~3.4deg/s turn; lenis.velocity boosts it up to 3x, easing back over ~0.4s decay; fine-pointer hover nudges yaw/tilt up to 4deg (lerped); touch/pen drag with inertia (touch-action: pan-y; verified in Chrome via CDP touch: yaw follows finger, coasts after release, page does not scroll horizontally).
- Per frame: one belt transform plus opacity on the visible face only (front/back faces are separate, backface hidden, so the far side reads upright). Far cards fade 1 -> 0.26 by angle; no filter anywhere. gsap.ticker is the only loop; paused when off-screen (IO, 80px margin) or document.hidden.
- Init is lazy: initBand (still exported as `init` from band.js, main.js untouched) sets an IO with 50% rootMargin and only builds when the drum is near; entrance IO after that.
- Reduced motion / no JS: static wrapped row of the 13 distinct pictures (duplicates data-dupe hidden), no overflow. Whole block aria-hidden, images alt="".
- Caption above: "Across Nepal · Energy · Engineering · Manufacturing · Healthcare · Trade" (sector names already on the site, no new facts).
- Images: public/img/drum/ 30 webp thumbs at 240px high (1.7-19KB each, 304KB total), warm grade baked in with sharp, all eager at fetchpriority=low.

Files
- index.html (drum block only, replaces the .band div; hero </section> line and <section class="about"> line unchanged)
- src/js/band.js (rewritten as drum), src/styles/drum.css (new, imported in main.css right after hero.css), src/styles/fx.css (only the band block deleted), src/styles/main.css (one import line), public/img/drum/*.webp, .firstmate/reports/t11-shots/*

Verification (Chrome via Playwright, vite dev on 5190, now stopped)
- npm ci + npm run build pass; no console errors at 1440/1024/390.
- Frame p95 at 1440 while the drum turns: 16.7ms in 3 of 4 runs (one cold run spiked to 33ms); 1024 and 390: 16.7ms. CLS 0.006 (1440), 0.024 (1024), 0 (390). scrollWidth == clientWidth at 1440, 1024, 390 (3D and reduced).
- Screenshots in .firstmate/reports/t11-shots/: d1440-{1-glide,2-curl,3-curl-late,4-settled,5-rotated}.png, d390-* same set, d1440-static.png, d390-static.png (reduced motion). Compared with the almosthuman strip frames: same belt construction, front row clean, edges curve away, far row faded above.

Notes for the first mate
- p95 with T10's wall merged: PENDING for the integration pass (not measurable here).
- Possible adjacent-hunk conflict in index.html with T10 (about section starts one line below the drum block's last line plus a blank): keep both.
- Taste flag: the drum sits directly above T10's About wall and both animate in one viewport; the drum is one short belt (120-150px cards) with generous ivory, full colour vs the wall's muted tiles. Flag to the captain if it reads busy.
- Drum is bigger/slower than the old marquee; R is ~1040px (reference ~1490) because 30 cards is what the 13 photos support without repeating a view three times. More photos would flatten the curve toward the reference.
- Minor: on phones the caption wraps with a trailing diamond at line ends.
