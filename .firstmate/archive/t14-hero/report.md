# T14 STATUS: DONE

Hero v4 on fm/wrg-site: left copy unchanged; auto-moving vertical curved picture column (12 cards, rotateX drum, centre card flat, top to bottom, glide-and-hold: 3.5s cycle, power3.inOut step down over 1.1s, then a hold with one card exactly filling the brackets) with gold corner brackets and a crossfading label (Himalaya, Energy & Hydropower, Kathmandu, ... existing sector/partner names) plus "NN / 12"; WRG letters are inline SVG outlines of Manrope 800 (extracted once with opentype.js in scratch, no new dep), hand-posed per breakpoint (CSS), dropped by a GSAP timeline per letter (power2.in fall from above, 5% + 1.6% bounce, 0.18s stagger, after intro hand-off). Settled pose is the CSS default, so no-JS and reduced motion get it for free. Static ivory->champagne gradient, letters #E3D5BA. Removed: arch image and scroll-open logic, hero preload, hero avif/2400 images (images.json updated), hero contour job, hero-media hooks. No dust layer.

Behaviour: one gsap.ticker callback; paused when hero off-screen, tab hidden, or .drum >= 50% in view (verified). Pointer tilt +-3deg lerped. Lenis velocity nudges speed (max 2.2x). Transform and opacity only (mask is static). Cards: first 3 eager low priority, rest lazy. Mobile (<=820): copy first, shorter curved column below, label under it, letters at the bottom behind/below the column (partly hidden by cards on a phone; first screen shows only their tops).

## Checks (headless Chrome, vite preview of dist on 5187)
- Console errors / 404s: none (1440, 390).
- scrollWidth == viewport at 1440, 1024, 390. CLS 0.0002 / 0.005 / 0.004 (< 0.05); Lighthouse CLS 0.
- Direction: all card angles decrease 12.9deg in 1.5s (cards move down).
- Contrast (background sampled with copy hidden, worst pixel under each text box): eyebrow #6B4F1E 6.6, lede 7.6, scroll cue 11.9, label 9.5, index 7.1; H1 ink on the darkest letter ~11; gold italic line is large text on the letter tone, ~4.4+ (>=3 needed). No veil needed.
- Cursor: [data-cursor=""] on .hero-bg and .hero-col, so cards/letters show no label; drum IO gating still works; nav clicks land at 72px for all 5 sections.
- Lighthouse (headless): mobile perf 99 / a11y 100, desktop perf 100 / a11y 100 (T13: 99/100 and 97/100). LCP is the H1 text (0.6s desktop, 1.6s mobile sim).
- Main-thread per frame, hero idle with pointer moving (Chrome trace, 3 runs): p50 2.7-3.1ms, p95 3.8-4.1ms; T13 (full-page scroll) was p50 12-16 / p95 28-47.
- git status --porcelain source/ is empty.

## Screenshots: .firstmate/reports/t14-shots/
d-/m- (1440x900, 390x844): fall-300/900/1600 (jpg, measured from first letter movement), settled, col-after4s, reduced, nojs.

## Caveats
- On a phone the letters are mostly under/below the column; they read as WRG only at the hero bottom.
- On desktop the R sits behind the column, so it reads partly through card gaps.
- A vite preview server and dev server were used on 5187 and have been stopped.

## Round 2 (coordinator fixes)
- Framing: ticker now uses phase -> step n + power3.inOut(glide) with a 2.4s hold. Frame brackets are the centre card plus 12px; label and "NN / 12" swap (200ms crossfade) during the glide and are visible at every hold (checked opacity 1 at hold: 03 / 12 Kathmandu). Reduced motion/no-JS: card 01 framed, label "Himalaya 01 / 12" static. Direction, pauses unchanged. d-hold.png / m-hold.png show a hold.
- WRG desktop: letters 62vh/40vw cap height, W -11vw, R 32vw (about 60-65% of R visible between text and cards, rest behind the column; R is a slightly deeper tone #DECEAE so it separates from W), G 68vw. 1440 and 1024 re-sampled: eyebrow 6.6, lede 7.1, cue 11.9+, label 9.4+, index 7.1+; H1 ink on the darkest letter 11.1; gold italic line 4.0 on the R tone (large text, >= 3). Mobile 390: letters 50vw tall, raised so their tops start about y=710 (inside the first 844px screen); text is clear of them, column cards still cover most of their middles.
- Re-checked: no overflow at 1440/1024/390, CLS <= 0.007, no console errors, nav landings 72px.
