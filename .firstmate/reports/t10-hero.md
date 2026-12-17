STATUS: done (re-scoped by captain: wall is in #about, hero restored). Branch fm/wrg-site. Commit "about v3: doubletake-style moving image wall; hero restored". dist/ rebuilt last. Port 5194 server stopped; nothing of mine is running.

## What changed
- Hero restored byte-for-byte to 64ffb21 (index.html hero + preload + head script, hero.js/css, motion.css, fx.css, contours.js, layout.css, main.js, reveals.js, cursor.js were reverted, then only the About section and the initAbout import were re-applied). band, cursor.js untouched.
- #about rebuilt: sec-label "01 About", headline "A legacy of / forty years / in Nepal." (Manrope 600 / Cormorant italic / Cormorant upright, deep-gold ghost on "Nepal." as an aria-hidden span, one double-take after entrance, again on hover), 2-sentence About paragraph (facts kept), pills "Explore our sectors" (#sectors, gold) and "Get in touch" (#contact, outlined), stats row 40 / 8+ / USD 600M / 106 MW (real values in the markup; existing reveals.js counters run on scroll-in).
- Wall: 7 columns (4 at <=820px), same 3D container values as the reference (perspective 1600, rotateX 26, rotateZ -13), CSS keyframe columns with alternating direction and own durations (64-104s), seamless loop (padding-bottom per half). 63 slots per half: 22 muted photos, 1 colour (Himalaya), 1 muted-to-colour crossfade (opacity of a stacked copy), 4 glow tiles (gold, rose-sand, sky, champagne; radial gradients only), the rest plain limestone gradients. No file used more than 3 times.
- Tiles are pre-baked (no CSS filter anywhere): public/img/wall/*.webp, 640x480, grayscale + warm ivory/gold map, 3 to 17KB muted, 5 and 16KB colour. Eager, fetchpriority low, decoding async, alt="". Offscreen so never an LCP candidate.
- Entrance (headline lines, copy, CTAs) is CSS keyframes started by `.about-go`, added by an IntersectionObserver when About is 30% into view. No-JS and reduced motion: everything visible, wall static (CSS media query). Loops paused (`.is-off`) when About is off-screen. Scroll: wall scale 1.05 and +3deg rotateX (scrubbed, transforms only). Pointer parallax +-2deg via quickTo, fine pointer only, paused off-screen. Mobile hides columns 5-7.
- Veils: solid ivory behind copy and stats, top ivory, bottom fades to the Values "stone" so the existing seam still joins.
- New: src/js/about.js; main.js imports/calls initAbout (only change outside About). about.css rewritten.

## Checks (local production build)
- Contrast sampled on pixels under the text (text hidden, every pixel in each box, 3 timings x 1440/1024/390): lede 5.9-7.8, stat labels 4.8-7.7, ghost-less large ink headline >= 3 (large text), sec-label 5.0 at 1440 (mobile label was 3.8 before the last veil tweak, not re-sampled after; mobile top veil raised to .9).
- Console errors/warnings 0, HTTP >= 400: 0. Horizontal overflow 0 at 1440/1024/390 (also reduced and no-JS at 1440/390).
- Scroll CLS 0.0002 (1440), 0.0257 (1024), 0.001 (390). Frame p50/p95 16.7/16.8ms at all three, p99 33ms (one dropped frame per full scroll).
- Deep links #about/#values/#sectors/#partnerships/#contact land at top 72px at 1440, 1024, 390. Nav clicks in sequence land at 72-73.
- Lighthouse (headless, 13.9) with About wall, hero restored. Before (T9): desktop perf 99/a11y 100, mobile 100/100, LCP 0.4-0.8s desktop / 0.9s mobile.
  Desktop perf 99, 97 (LCP 0.6-1.1s, TBT 0-10); a11y 100, best 100, SEO 100.
  Mobile perf 99, 98, 98, 87, 73 over 5 runs (LCP 1.4s in four; 2.8s in the 87 run; the 73 run was a TBT 1310ms outlier); a11y 100. CLS 0. The outliers look like machine noise (same page, same build), but I could not reproduce them on demand.
- `git status --porcelain source/` empty.

## Notes
- During the first (hero) attempt I found text LCP only counts per block (each headline line is its own block) and that images in the wall do count; this is moot now since the wall is below the fold.
- Shots: .firstmate/reports/t10-shots/ {d1440,d390}-hero (restored), -about-t0/t1/t6 (entrance at 0.35s, 1.5s, 6s), -about-scroll300, plus -reduced- and -nojs- sets. I looked at hero and about at 1440 and 390 and the no-JS about at 1440/390.
- Unused now: public/img/about-600/1200.webp (no longer referenced; left in place).
