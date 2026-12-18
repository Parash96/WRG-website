# T16: The picture ring gets its own section, with a line-art background, the "Building Nepal. Together" motto and click-to-open images (crewmate, skilled, sonnet)

## Captain's intent
"Give the ring animation of images right below the hero section its own section. Use the PDF for information about WRG, and search relevant information on the web. Use the animated image in the table of contents section for the background of the new section with ring images. Write the motto 'Building Nepal. Together' with animated words right below the ring animation on the same page. Every image in the animation, if clicked, opens the image in the centre of the screen. The ring animation moves towards the top of the page and becomes translucent, blending with the background image. The motto moves to the lower half and does the same."

## What exists
- **The ring:** the circular 3D picture drum (T11) sits right after `#hero` inside a `.drum` block (`index.html` around line 75). It is `aria-hidden` and wired by `src/js/band.js` (exports `init`; T13 changed the asset dedupe and visibility gating) and `src/styles/drum.css`. Its 30 cards come from 13 photos in `public/img/drum/`. The caption line above it lists sectors.
- **The PDF:** `/Users/parash/Downloads/WRG Profile 2026.pdf`. Its text is extracted at `/private/tmp/claude-501/s/805779937403/scratchpad/wrg/profile-2026dl.txt`; it matches the profile already used. The last page ends with "BUILDING NEPAL TOGETHER".
- **The "animated image":** the contents page of the PDF (page 2) uses a blue-and-white line-art illustration: contoured hills, power pylons and transmission lines, a city skyline, a moon and a high-speed train. It is extracted at `/private/tmp/claude-501/s/805779937403/scratchpad/toc/p2-1-Im4.png`, but it is only 781×280 and carries a Shutterstock stock ID ("2397361259") in its corner.
  - **First-mate decision:** don't ship that raster file. It is too small for a full-screen background, and the stock licence for web use is unknown.
  - **Instead:** hand-draw an **original SVG line illustration in the same composition and spirit**: rolling contour-line hills in the foreground, three or four lattice power pylons with sagging transmission lines, a city skyline in the middle distance, a moon, and a sleek train gliding along a track through the hills. Use a hydropower dam or Himalaya ridge in place of anything that wouldn't suit Nepal. **It must not be a trace of the stock image.**
  - **Colour:** it follows the site theme: deep-gold and graphite hairlines (#7A5C26, #5E5A52 at low opacity, and gold #C8A05A) on an ivory-to-champagne gradient, instead of white on blue.
- `.firstmate/crew.md` (palette, quality bar), `.firstmate/context/design-v2.md`, and the latest reports `t13-integrate.md`, `t14-hero.md` and `t15-wrg-letters.md`.

## Spec
1. **New section, `#ring`**, placed between `#hero` and `#about`. Move the drum into it, so the old `.drum` block between the sections goes away. Give it a proper heading for structure: a visually-hidden h2 "Our work across Nepal", or a small eyebrow label if it fits the design. Don't add it to the nav, and keep the existing numbering 01–05.
   - The section is about 100vh tall (min 640px) and is laid out top to bottom: an optional small eyebrow, the drum around the vertical centre, then the motto below it.
   - **Background:** the line illustration fills the section, sitting low behind the drum and motto, clearly visible yet quiet.
2. **Animate the background illustration**, using transform, opacity and stroke-dashoffset only:
   - The lines draw themselves in once on entry.
   - The train glides along the track in a slow loop, and a soft light travels along the transmission lines.
   - The moon glows gently, and there is a very slight parallax on scroll.
   - Pause everything off-screen or when the tab is hidden, using the shared `gsap.ticker` and IntersectionObserver pattern from T13.
3. **Motto: "Building Nepal. Together"**, right below the drum.
   - Set it large, mixing the site's two type styles: "Building Nepal." in Manrope or Cormorant, and *Together* in Cormorant italic, deep gold.
   - **Animated words:** each word rises through a line mask in sequence on entry. A gold underline or hairline draws under "Together", and it has a subtle idle shimmer or breathing.
   - It is real text and AA contrast holds, verified by pixel sampling.
4. **Click to open.** Every card in the drum is clickable.
   - **Opening:**
     - The clicked photo animates from its card position to the centre of the screen: a FLIP-style scale and translate, then a swap to a higher-resolution source (≥1200w) once loaded. It sits at about min(72vw, 960px) by min(70vh, 640px), object-fit cover, rounded and with a soft shadow.
     - It carries a short caption: the sector or partner name and 1–2 lines taken from the PDF, plus web facts if the scout supplies them (see Context).
   - **While open:**
     - The **drum** moves up to the top of the section (about translateY −30vh to −34vh) and scales to about 0.8. It becomes translucent (opacity about .22–.28) so it blends into the background illustration. It keeps turning slowly.
     - The **motto** moves into the lower half and becomes equally translucent.
     - The background stays as it is.
   - **Closing:** a close button (×), Esc, a click on the backdrop or a tap outside all close it. Everything reverses smoothly and focus returns to the card that was opened.
   - **Behaviour:**
     - The open state is a modal dialog (`role="dialog"`, `aria-modal`, labelled) with a focus trap.
     - Lenis is stopped while it is open and restarted after.
     - Left and right arrow keys and buttons step to the previous or next photo, and the drum rotates to match.
   - **Accessibility:**
     - The drum stops being `aria-hidden`. Expose one focusable button per distinct photo (13) with good alt text and aria-labels.
     - Duplicate and back-facing cards are `aria-hidden` and `tabindex=-1`, but still clickable with the mouse.
     - Touch: a tap opens a photo, and a drag still spins the drum. Tell the two apart by movement distance.
   - **Cursor:** the WRG logo cursor shows a "View" label over the cards and stays hidden over the open image.
5. **Reduced motion:** no draw-in, train or rotation. Opening is a crossfade with no flight. Everything keeps working.
   **No JS:** the static row of photos (as now), the static illustration and the motto all show.
6. **Mobile (390):** the same experience. The drum moves up and becomes translucent when a photo opens. The photo is about 88vw wide, and the caption sits below it. Keep at most 4 wall columns elsewhere untouched.
7. **Performance:**
   - Transform and opacity only, plus the dashoffset draw done once.
   - The SVG stays under about 40KB, with no filters.
   - The high-resolution photo loads only on open. Reuse the existing 1200w files in `public/img/` where they exist.
   - Main-thread time per frame stays at or below the T13 numbers.
   - Lighthouse: accessibility 100 and performance at least 90 on desktop and mobile. CLS below 0.05.

## Context
- **Facts from the web:** a separate scout is collecting verified web facts and will write them to `.firstmate/context/web-facts.md`. If that file exists when you write the captions, use it, but keep the captions free of specific dates or figures that go stale (a captain rule from earlier). Otherwise write the captions from the PDF only.
- **Store the captions** in one small data file, such as `src/data/ring-captions.json`, so the first mate can edit them later.
- **Tooling:** Playwright is in `/private/tmp/claude-501/s/805779937403/scratchpad/t3/node_modules` (`channel:'chrome'`). Use `/private/tmp/claude-501/s/805779937403/scratchpad/t16` as scratch and port 5185.
- **HEADLESS ONLY.** Never open a visible browser window, and never run `open`.
- **Ports:** never kill 5199, 5173, 5192 or 5193.
- **Skills:** use design-taste-frontend and ui-ux-pro-max.

## Assistant's advice
Follow every point below; they override the Spec where they conflict.
VERDICT: go (with these defaults)
1. Accessibility default: keep the moving 3D drum decorative (`aria-hidden`, mouse/touch click only) and add a separate **index of 13 real buttons**: a small visible thumbnail strip, or visually hidden but shown on focus. Each button opens the same dialog. Focus on rotating 3D cards (cards turning away while focused, a focus ring in perspective, duplicates) is fragile. One index is robust and also gives a clean tab order.
2. Dialog: use a native `<dialog>` with `showModal()`. That gives the focus trap, Esc, inert page and top layer for free. Call `lenis.stop()`/`start()` around it, and return focus to the opener on `close`. Make `::backdrop` transparent, so the drum/motto blend stays visible.
3. Open choreography: if the section isn't fully in view when a card is clicked, first `lenis.scrollTo('#ring')` (~.4s), then fly. Take the FLIP start rect from the card's `getBoundingClientRect()` (its projected box). The flying image is a fixed clone inside the dialog, never the 3D card itself.
4. Click vs drag: treat it as a click under ~6px of movement and under 300ms. Only front-hemisphere cards (|θ| < 70°) get `pointer-events`; back cards get `none`, so a click never lands on a card seen through the drum.
5. Images: every subject has a ≥1200w file **except the stupa** (only `drum/d13-about`). Copy `source/profile/p01_1_Im2.jpg` out (never modify it) to `public/img/stupa-1200.webp` (1419×2128, portrait). In the lightbox, use `object-fit: contain` (or a portrait frame) for portrait images, so the stupa isn't cropped badly. Captions in `src/data/ring-captions.json`: write them from the PDF now, and the first mate folds in the web facts later, so don't wait for the scout. No dates or figures. Carnival is "a joint-venture investment partnership", with no status.
6. Illustration:
   - Simple geometric hairlines with `vector-effect: non-scaling-stroke` and `preserveAspectRatio="xMidYMax slice"`.
   - Use `pathLength="1"` so the draw-in uses dashoffset 1→0 once.
   - Move the train and the "light" dot along paths with GSAP **MotionPathPlugin** (part of the `gsap` package, no new dep), using transform only rather than looping dashoffset.
   - Don't use any Shutterstock file in scratch as a tracing base. Draw it from the description.
7. Remove the old sector caption line above the drum (the motto replaces it). Keep the drum's T13 visibility gating, and re-check that the About wall still starts at ~30% now that a 100vh section sits before it.
8. Contrast: the motto's deep-gold italic is large (3:1 OK). Sample it against the line-art strokes behind it at the settled draw state, and against the translucent drum when the dialog is open.

## First mate
Accepted all points.

## Definition of done
- **Screenshots** at 1440×900 and 390×844 in `.firstmate/reports/t16-shots/`, and look at them:
  - section entry at 0.4s and 1.2s, plus settled
  - open state, mid-flight and settled
  - next photo
  - closed again
  - reduced motion and no-JS
- **Checks:**
  - No console errors or 404s, and no overflow at 1440, 1024 or 390.
  - A keyboard pass: Tab to a card, Enter, arrows, Esc, then focus returns.
  - Contrast sampled.
  - Lighthouse before and after, and the main-thread trace.
- **Build:** `npm run build` as the final step.
- **Commit** by exact paths: "ring section: line-art background, motto, click-to-open photos".
- **Status:** STATUS goes to `.firstmate/reports/t16-ring-section.md`.

## Rules
- No push, merge or deploy.
- No protected files and no new dependencies.
- Use recommended defaults and fix minor issues yourself.
- Leave no background processes running.
