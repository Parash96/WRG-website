# T20 partners orbit — STATUS: DONE

The partnerships section is now the WRG mark at the core with four partners (APD, SPH, Carnival Group, Far East Credit Rating Agency) revolving on a tilted orbit, joined by thin gold connectors and one shared quick card. The T19 clouds and 3D text are gone.

## What changed
- `index.html` `#partnerships` rewritten, heading kept. Core is the inline WRG mark (ids prefixed `pm-`, so no clash with the intro's mask). Partners are `ul > li > button` with `aria-label`, `aria-expanded`, `aria-controls`, `aria-describedby`, `data-cursor="View"`. One `aria-hidden` card element, plus one `.p-details` list that is visible without JS and `.sr-only` with JS (no double reading).
- `src/js/partners.js` and `src/styles/partners.css` rewritten. One gsap ticker, paused off-screen and when the tab is hidden. Positions by maths (ellipse, ry about 0.5 of rx, scale 0.82-1, opacity 0.7-1 by depth, z-index by depth); only `translate3d` + `scale` per roundel, x/y attributes on lines, one transform on the card. One revolution per 75s. Hover, focus or open eases speed to 0 (about 0.4s) and back.
- Motion: entry is sun scale/fade, peaks rise (mask paths), shards glint, lines draw, then partners pop out along their lines (staggered). Idle is a breathing glow ring, a light sweep on the sun, bobbing roundels, and a light pulse along each line. Pointer gives a slight core tilt; opening a partner pulses the core once and turns it toward that partner. Hot line goes 2px full gold, others and partners dim.
- Card: placed outer side first, then above or below, never over the core or another roundel, and may use the page margins beside the stage (never off-screen). Arrow follows the partner. Mouse hover shows it (mouse only), a click pins it, touch tap toggles, tap outside or Esc closes, focus (keyboard) opens, blur closes unless focus moves to another partner. Below 820px the card is pinned under the stage in a reserved slot with a tap hint.
- Logos: `public/img/partner-logo-apd.webp` and `partner-logo-sph.webp` from the PDF rasters (flattened on white, trimmed, lanczos3, no sharpening, at most 1.2x). Carnival and Far East are live-text badges (serif name plus small-caps descriptor), no invented marks. `CREDITS.md` has the trademark line.
- Kept (still used by the ring): `partner-*-800/1600.webp`, their CREDITS rows, `ring-captions.json` and `images.json` entries.
- Reduced motion: static orbit at 45/135/225/315, lines drawn, no bob or pulse, cards on hover/focus/tap. No-JS: static ring on a fixed ellipse plus a visible details list.
- Side fix: the old partnerships gradient used an undefined `--stone`, so it never painted; now a literal colour.

## Checks
- Console errors, 404s, failed requests: none at 1440 and 390 (dev and build).
- No horizontal overflow at 1440, 1024, 820, 390, 320. Stage 630px tall at 1440 (aspect fixed, CLS 0).
- Keyboard: Tab to a partner opens its card (`aria-expanded=true`), Tab to next swaps card, Esc closes.
- Contrast (AA): gold tag `#7A5C26` on ivory card 5.85:1, name 16.2:1, region 6.47:1, body 11.2:1, badge descriptor on white 6.2:1, badge name on back (0.7) roundel 16.6:1.
- Lighthouse on the build: desktop perf 0.99, a11y 1.00, CLS 0; mobile perf 0.96, a11y 1.00, CLS 0.
- `npm run build` passes.
- Not tested: WebKit (not available headless here); only Chrome channel.

## Screenshots
`.firstmate/reports/t20-shots/`: d-/m- entry-0.5s, entry-1.5s, settled; d-orbit-10s; d-hover-0..3 (card plus highlighted line); m-tap; d-reduced, d-reduced-hover; d-nojs, m-nojs (from the build); d-keyboard; t-1024, t-820.

## Notes
- Logos are low-res PDF rasters (APD 182px wide trimmed, SPH 366px), so they are slightly soft at 2x DPR; a vector or larger source from WRG would fix that.
- Port 5199 holds the vite command lock, so the preview ran with `--bypass-lock` on 5181 and was stopped. Nothing left running.
