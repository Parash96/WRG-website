# T20: Partnerships orbit, with the WRG mark at the core and partner logos orbiting on SVG connectors (crewmate, skilled, sonnet)

## Captain's intent (verbatim)
"For strategic partnerships WRG's mark sits at the core; partner logos orbit around it with thin SVG connector lines. Hovering or tapping a partner highlights its connector line and displays a quick card (partner role, region, or what they do together). Use animations on each partner and WRG as well."

The captain typed "WTG", meaning WRG. This replaces the T19 cloud layout (commit 07a1011, `src/js/partners.js`, `src/styles/partners.css`, `#partnerships` in `index.html`). Read `.firstmate/reports/t19-partners-cloud.md` first, then reuse what helps: the ticker and IO pause pattern, the connector maths, and the light pulse.

## The partners (from the PDF, pages 13 and 17; keep the copy free of dates and figures)
1. **Asia Pacific Daily (APD).**
   - Role: media partner.
   - Region: Asia-Pacific.
   - Together: a strategic alliance to grow APD's presence in Nepal as a news and media source, and to promote collaboration between Nepal and other Asia-Pacific countries.
   - Logo: `.firstmate/context/partner-logos/p13-0-Im52.png` (225×225, black "APD" with a teal signal mark).
2. **Shanghai Pharmaceuticals (SPH).**
   - Role: healthcare partner.
   - Region: Shanghai, China.
   - Together: bringing high-quality Chinese medical equipment, services and medicines to Nepal, combining SPH's pharmaceutical expertise with WRG's market knowledge.
   - Logo: `.firstmate/context/partner-logos/p13-1-Im53.png` (366×138, blue SPH and Chinese characters, "SHANGHAI PHARMA").
3. **Carnival Group UK/Beijing.**
   - Role: joint-venture investment partner.
   - Region: UK and Beijing.
   - Together: a joint-venture investment company for hospitality, urban development, financial services and digital payments. Carnival brings large-scale hospitality and entertainment experience.
   - No logo in the PDF.
4. **Far East Credit Rating Agency.**
   - Role: joint-venture investment partner.
   - Region: Far East / Asia.
   - Together: the same joint venture. It contributes financial structuring, risk analysis and regional market intelligence.
   - No logo in the PDF.

**Logos.**
- **APD and SPH:** use the PDF logos as they are. Don't redraw or alter them. Clean them up only by trimming and removing a white background if needed. Export them as WebP or PNG at 2× display size; upscale gently with sharp (sharp is in `/private/tmp/claude-501/s/805779937403/scratchpad/t1b/img-tools`, or install it into scratch).
- **Carnival and Far East:** use a neutral **name badge**: the partner name set in the site's type inside the same roundel style. **Do not invent or imitate their real logos.**
- **Credits:** add a line to `CREDITS.md` saying the partner logos are trademarks of their owners, reproduced from the WRG company profile to identify the partnerships.

## Spec
1. **Core: the WRG mark.**
   - Use the gold sun-and-peaks mark from `src/assets/wrg-mark.svg` (ids sun, peak-1, peak-2, shard-1, shard-2), large, in the centre. It may sit on an ivory disc with a fine gold ring.
   - **Animations:**
     - **Entry:** the sun scales and fades in, then the peaks rise into place, then the shards glint.
     - **Idle:** a soft breathing glow ring (opacity and scale) and a slow light sweep across the sun.
     - **Pointer:** a slight tilt toward the pointer.
     - **Hover:** when a partner is hovered, the mark pulses once and turns slightly toward it.
   - It must look premium, not cartoonish.
2. **Orbit.**
   - Show one or two faint concentric orbit rings, as dashed gold hairlines. The four partners sit on the orbit at even spacing and **revolve slowly around the core**, about one revolution every 60–90s.
   - Each partner is a white or ivory roundel, a circle or soft squircle about 128–150px on desktop, holding its logo or badge. It has a fine gold border and a soft shadow.
   - The roundels stay upright while orbiting: counter-rotate them, or position them by maths with no rotation.
   - Use a slight 3D feel: the orbit tilted in perspective (an ellipse, rotateX about 55–62°), so partners at the back are a little smaller and dimmer. Keep the logos readable; the front ones are crisp.
3. **Connectors.**
   - A thin gold SVG line (1–1.25px) runs from the core to each partner. Update it every frame from positions, using one shared ticker.
   - Resting state: low opacity. A small light pulse travels out along each line in a slow loop with staggered timing.
   - **Highlight:** on hover, focus or tap, that partner's line brightens to full gold and thickens slightly to 2px, with a brighter pulse. The other lines and partners dim.
4. **Quick card.**
   - On hover or focus (desktop) or tap (touch), a small card appears beside the partner, on the outer side so it doesn't cover the core.
   - It shows:
     - the partner name
     - the role, as a gold small-caps tag
     - the region
     - one line of what they do together, from the copy above
   - Use an ivory card with a hairline border, a soft shadow and a short arrow toward the partner. It animates in with a fade and a 6px rise.
   - **The orbit pauses while a partner is hovered or open**, so the card and line stay put, and resumes on leave.
   - On touch, a second tap or a tap outside closes it. Esc closes it.
   - Only one card shows at a time.
5. **Partner animations.**
   - **Entry:** the partners pop out from the core along their lines to their orbit positions, staggered. The lines draw in first.
   - **Idle:** each roundel bobs gently with an offset phase.
   - **Hover:** the roundel lifts and scales up by about 1.06, and its gold ring brightens.
6. **Layout.**
   - **Desktop:** the section heading stays, "04 Partnerships" and "Strategic *partnerships*". The orbit stage sits centred below it, at about 640–760px tall, so it fits in one screen with the heading where possible.
   - **Below about 820px:** shrink to a smaller orbit with roundels of about 84–96px. Tapping shows the card below the stage, centred, so it never goes off-screen.
   - Remove the T19 clouds, the 3D extruded WRG text and their CSS and JS.
   - Remove the unused partner photos (`partner-*-800/1600.webp`) and their `CREDITS.md` rows **only if** nothing else uses them; check the ring section's captions and images first.
7. **Accessibility and fallbacks.**
   - Partners are a `ul` of real `<button>` elements, with each logo's alt text set to the partner name. The card is linked with `aria-describedby` or as a disclosure with `aria-expanded`.
   - Provide visually hidden text with all four partners' details, so screen readers get everything without hovering.
   - Esc closes the card.
   - **Reduced motion:** a static orbit (no revolution, bob or pulse), lines drawn, and the cards still appear on hover or focus.
   - **No JS:** a static ring of the four partners, with their details listed below in a simple readable list.
   - Contrast is AA. Sample it.
   - **Cursor:** the WRG cursor shows the label "View" over the partners. The core shows no label.
8. **Performance.**
   - Transform and opacity only. No animated filter or blend modes.
   - One ticker, paused when off-screen or when the tab is hidden.
   - Lighthouse accessibility 100. Performance ≥ 90 on desktop; on mobile, no worse than the current ~0.86.
   - CLS < 0.05.

## Context
- **Playwright:** `/private/tmp/claude-501/s/805779937403/scratchpad/t3/node_modules` (`channel:'chrome'`). If it's missing, install into `/private/tmp/claude-501/s/869784648547/scratchpad/t20`.
- **Scratch and port:** scratch is `/private/tmp/claude-501/s/869784648547/scratchpad/t20`. Use port 5181.
- **HEADLESS ONLY.** Never open a visible browser window, and never run `open`.
- **Ports:** never kill 5199, 5173, 5192 or 5193.
- **Never modify** `source/`.

## Assistant's advice
Follow every point below; they override the Spec where they conflict.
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

## Definition of done
- **Screenshots** at 1440×900 and 390×844, in `.firstmate/reports/t20-shots/`. Look at them and iterate until it looks premium and the logos are crisp. Capture:
  - entry at 0.5s and 1.5s
  - settled
  - orbit after 10s, showing it has moved
  - hover on each of the four partners on desktop, with the card and highlighted line
  - tap on mobile, showing the card
  - reduced motion
  - no-JS from the build
- **Checks:**
  - No console errors or 404s.
  - No overflow at 1440, 1024 or 390.
  - A keyboard pass: Tab to a partner shows its card, and Esc hides it.
  - Contrast sampled.
  - Lighthouse run.
- **Build and commit.** Run `npm run build` as the final step. Commit by exact paths with the message "partnerships: WRG mark core with orbiting partner logos and quick cards".
- **Report.** Write the STATUS to `.firstmate/reports/t20-partners-orbit.md`.

## Rules
- No push, merge or deploy.
- No protected files and no new npm deps.
- Use recommended defaults and fix minor issues yourself.
- Leave no background processes running.
