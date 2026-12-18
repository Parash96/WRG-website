VERDICT: change

The brief is sound. One fix is needed before dispatch (default 1), and the rest are recommended defaults to paste into "Assistant's advice".

1. KEEP the partner photos. The brief says to delete `partner-*-800/1600.webp` and their CREDITS rows only if unused, but they are used. The ring section uses them: `index.html` lines 65-69 (`.hc` cards), `src/data/ring-captions.json` (d02, d07, d09) and `src/assets/images.json` (partner-sph, partner-apd, partner-carnival). Delete nothing: no webp files, no CREDITS rows 17-19, no JSON entries. Remove only T19's own markup, CSS and JS (clouds, `.wrg3d*`, `.pconn`, the old `partners.js` body, the `ambient.js` fragments if any remain). Keep `#partnerships`, its heading ("04 Partnerships" / "Strategic *partnerships*") and the `main.js` import of partners.js. Add `src/assets/wrg-mark.svg` as the core by inlining its paths (ids sun, peak-1, peak-2, shard-*). Do not edit the file itself, and keep its mask ids unique on the page.

2. Orbit by maths, not CSS 3D. Compute each partner's position per frame: x = cx + rx*cos(a), y = cy + ry*sin(a), with ry/rx about 0.45 (equivalent to rotateX of about 58deg). Scale = 0.82 + 0.18*(sin(a)+1)/2 and opacity 0.7 to 1 by depth. Set z-index by depth, and set only `translate3d` plus `scale` on the roundel. The roundels stay upright and un-skewed, so the logos stay crisp, with no preserve-3d and no Safari sorting risk. Use one revolution per 75s. Pause by easing the angular speed to 0 over about 0.4s on hover, focus or open, and ease it back up on leave. An abrupt stop would look broken.

3. Connectors. Use straight lines, which are four `<line>` elements or short paths from the core centre to each roundel centre. Per frame, write only x2 and y2 (four setAttribute calls, trivial cost). Start the lines at the core's ring radius and stop at the roundel edge, so no gold shows through the white roundel. Compute the pulse as a lerp along the line, and do not call `getPointAtLength`. Hot state: toggle a class (opacity and stroke-width change, 2px). Do not animate any filter. Reuse the T19 ticker and IntersectionObserver pause, and also skip when `document.hidden`. Read geometry in `measure()` only. Do not read layout per frame.

4. Logos. The PDF rasters are small and not worth fighting over: APD is 225x225 and SPH is 366x138. At a roundel of 140px, the logo area is about 90px for APD and about 110x42px for SPH. At 2x DPR that needs 180px and 220px, so both sources are enough with no upscaling beyond about 1.0 to 1.25. Use them as they are (trim, flatten onto white, export as PNG or WebP quality 90+, sized at 2x display). Run sharp with lanczos3 and no sharpening or AI upscaling, and do not redraw them. Put them on a white roundel, so there is no need to remove the background. If a source has a white box, it disappears on the white roundel. Keep at least 14px of padding inside the roundel. Give width and height attributes and `loading="lazy"`.

5. Trademark handling. Use APD and SPH as they are, with alt text equal to the partner name. Add the CREDITS.md line from the brief. Build the Carnival and Far East badges as live text (site display font, small caps, in a roundel with a gold monogram-free ring). Add no icon, colour or lettering that imitates their real marks. Keep the card copy to the PDF's wording, with no dates or figures, and no wording like "official" or "endorsed". The core is WRG's own mark.

6. Card and interaction. Use one shared card element and one `aria-live="off"` panel, moved and filled by JS. Do not build four hidden cards. Place it on the outer side of the roundel (away from the centre) and clamp it inside the stage. On mobile (below 820px), pin it below the stage, centred, full width up to 320px. Give the card `pointer-events:none` on desktop, so hover has no flicker between roundel and card, and pause the orbit while it is open.
   - Hover is mouse only (`pointerType==='mouse'`). Check pointerType, because tap sends mouse-compatibility events.
   - Tap toggles. A second tap or a tap outside closes it, and Esc closes it.
   - Focus opens it. Blur closes it, unless focus moved to another partner.
   - Roundels are `<button aria-expanded aria-controls=card>`, in a `ul`, with the card's text in a `role="region"` or `aria-describedby`.
   - Give each roundel a visible `:focus-visible` gold ring.
   - Set a 44px minimum hit area on mobile. At 84-96px it is already met.
   - Orbiting targets are moving targets for pointers and for the WCAG 2.2 target-size rule, so the pause-on-hover is mandatory. Also pause when focus is inside the stage.

7. Mobile, reduced motion, no-JS, and CLS.
   - Mobile (below 820px): ellipse rx about 38% of the stage width and ry about 0.5 of rx; the core about 30% of the stage width; roundels 84-92px; the stage `aspect-ratio` fixed (about 1/1.05) so the card below it sits in a reserved slot, with a min-height reserved for the card (about 150px).
   - Reduced motion: angles fixed at 45/135/225/315deg, lines drawn, no bob, pulse or revolution. Hover, focus and tap still show the card.
   - No-JS: the markup is the static ring (four roundels on a fixed ellipse via CSS custom props) plus a visible list of the four partners' details. Hide the entry states only under `html.js`, so no-JS never shows empty content.
   - Do not duplicate the details in a sr-only block as well as the card text. Use one visible `<dl>` or list that is `.sr-only` only when JS is live, or simply put the details in each button's `aria-describedby` target. Avoid double reading.
   - The stage height at 1440x900 is about 680px and uses `aspect-ratio`, so CLS is 0.

8. Cursor, checks and process.
   - Cursor: `data-cursor="View"` on the roundel buttons (the existing contract in `src/js/cursor.js`), none on the core. "View" is slightly generous for a non-link, but the brief asks for it, so keep it.
   - Checks to add: sample AA contrast on the gold tag (the T19 value `#7A5C26` on ivory was 6.2:1) and on the dimmed back roundels, since dimming must not push the logo below readable. Keep the back opacity at 0.7 or above.
   - Lighthouse: mobile performance was 0.86 on T19 and was flagged noisy, so make the mobile bar "no worse than 0.84", not an absolute 0.9.
   - Test a WebKit screenshot if it is available, headless only.
   - Process: the port 5181 plan, the scratch path and the headless rule are fine. The commit message and exact-path commit are fine. Do not touch `.firstmate/context/` or `source/`.

## First mate
Accepted all points. (Stand-in Sonnet reviewer.)
