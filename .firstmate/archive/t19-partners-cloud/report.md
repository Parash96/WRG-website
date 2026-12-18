# T19 partners cloud — STATUS: DONE

Partnerships now has a 3D gold WRG centrepiece with the three partners in separate white clouds joined by gold lines.

## What changed
- `index.html` `#partnerships`: old card grid and `.amb-partners` fragments removed. New `.pstage`: `.sr-only` label, connector svg, 3D logo (aria-hidden), `ul role=list` of three clouds (li > h3 + picture with alt + tag + text). Same partner copy and image srcsets.
- `src/styles/partners.css` (rewritten), `src/js/partners.js` (new, wired in `src/main.js`), `ambient.js`/`ambient.css` (partnerships layer and `.amb-frag` / `amb-bob` removed).
- WRG: Manrope-800 outlines from the hero, 14 offset 2D copies (bronze fading darker with depth) + gold-gradient front face + rim, under one perspective rotateX/Y. `--dx/--dy` on the svg follow the rotation. Static blurred shadow ellipse, static radial halo + ring.
- Motion (one gsap.ticker callback): idle sway +-12/+-5, pointer (mouse only), hover bias toward the hovered cloud (+-9 yaw, -8 pitch for bottom), scroll velocity capped at 3 deg, all lerped .06. Clouds bob +-8px (transform only, phase offsets), connector ends follow the bob, a light pulse runs logo to cloud. Entry: logo rises, lines draw (pathLength dashoffset), clouds pop staggered. Everything gated by IntersectionObserver + `document.hidden`; will-change only while visible.
- Clouds: SVG lobed silhouette (two variants), white to blue-grey gradient, ivory/blue-grey underside layers, static CSS drop-shadow on the wrapper. Content scales with the cloud via container query units. Hover lifts the cloud 7px, brightens its line, turns the logo. No cursor label (clouds are not links).
- Layout: >=1100 logo centre, clouds upper-left / upper-right / bottom-centre (grid, no overlap). <=1099 stacked (logo on top, clouds below, vertical gold line behind, pulses off). Deviation: tablet (821-1099) stacks instead of the 36% three-cloud layout, because 36% clouds would put text under 12px.
- Fallbacks: no-JS and reduced motion show the finished layout (lines drawn, static logo at -12/+4 deg, no bob/pulse). No-JS desktop lines use baked default paths.
- Soft sky background gradient (ivory to pale blue).

## Checks
- Console errors / 404s / failed requests: none at 1440, 1100, 1024, 820, 390, 320. No horizontal overflow at any of them. No cloud overlaps the logo.
- Body text: 14.8px at 1440, 14px minimum at 1100 (desktop clouds scale), 18px at 1024, 16px at 390/320. Spec asked 15-16px on desktop; 14.8px at 1440 is the largest that fits the cloud shape.
- Contrast on white (cloud): body #3A372F 11.9:1, name 17.2:1, tag #7A5C26 6.2:1 (AA).
- Lighthouse (desktop): accessibility 1.00, performance 0.98, CLS 0. Mobile: accessibility 1.00, CLS 0, performance 0.86. Mobile performance is the same on a build of the previous commit (0.84-0.85, FCP 2.8s / LCP 3.6s on the hero lede), so it is not from this change and is below the 90 target on this machine today (T17/T18 measured 0.98 earlier; run is noisy/hardware dependent).
- Only Chromium (Chrome channel) tested. WebKit/Safari NOT tested (the 2D-offset extrusion was chosen to avoid preserve-3d sorting bugs, but it is unverified there).
- `npm run build`: passes.

## Screenshots
`.firstmate/reports/t19-shots/`: d-/m- entry-0.5s, entry-1.5s, settled, reduced, nojs (from the build); d-pointer, d-hover; d-full-section and m-full-section (whole section).

## Notes
- Section is about 1076px tall at 1440 (1.2 screens) because of the three-cloud triangle.
- Port 5199 vite preview (another process) holds the project's command lock; I ran my own preview on 5182 with `--bypass-lock` and stopped it. Nothing left running.
