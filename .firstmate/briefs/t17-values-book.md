# T17: The Values section as an old illuminated manuscript book, with realistic page turns (crewmate, skilled, sonnet)

## Captain's intent
"For the values section use the image from core values section of the pdf in the background. Make sure the image is translucent and doesn't disturb the front section. Make the options appear in a book already opened with each page containing different values and relevant image. You can search high quality images relevant to the values in the page selected at that time. Also the book turns its page with each click of a arrow like button situated at the left and right side of the page. We can either turn the page from right to left or vice versa if we want to go back to the previous values. Make the book as realistic as possible. The book should be like an old manuscript in terms of design."

## What exists
- `#values` is at `index.html` around line 193. It has an arch photo (Durbar Square pagodas), an accordion with 6 values, `src/js/values.js`, `src/styles/values.css`, and the T12 ambient layers (gold dust, contours) in `ambient.js` and `ambient.css`.
- The six values, with their full text in the accordion bodies and in the profile's page 5:
  1. People, capital and reputation
  2. Professional quality
  3. Teamwork
  4. Dedication
  5. Fair competition
  6. Integrity and honesty
- **Background image:** the PDF's "The Company Values" page uses a watercolour Kathmandu skyline in reds, oranges and golds on white. It is 900×600 and has been copied to `.firstmate/context/values-bg/pdf-p5-kathmandu-skyline.png`.

## Spec
1. **Background.**
   - Use that skyline image as the section's background.
   - Make it translucent and quiet, with an opacity of about .12–.2. Its white ground should melt into the ivory or parchment section, for example with `mix-blend-mode: multiply` on a static layer, or by baking it into the image file.
   - It can be slightly warmed toward the gold palette. Encode it to WebP and AVIF, and use a soft upscale, since the source is only 900px.
   - It must never compete with the book or the heading.
   - It may have a very slow parallax using transform only.
   - Remove the old arch photo and the accordion. Keep or trim the ambient dust and contour layers so the section stays calm.
   - Keep the heading area, label "02 — Values", and the H2, and restyle them to suit the manuscript.
2. **The book.** It sits already open in the centre of the section: two pages, a spine and a visible block of page edges.
   - **Old-manuscript styling:**
     - The parchment is aged and warm, with a faint vignette, foxing spots and darker edges. Use CSS gradients plus a small subtle noise or paper texture, either a baked tiny WebP or an SVG, not an animated filter.
     - Page edges are slightly deckled or irregular, with a stack of page edges visible at each side.
     - A tooled leather cover edge shows behind the pages. A ribbon bookmark is optional.
     - There is gutter shading at the spine.
     - The text is a dark iron-gall brown ink in Cormorant, with an illuminated drop cap in gold and deep red: one initial letter per value, drawn in CSS or SVG.
     - There are thin ruled margins, a roman-numeral folio (I–VI) and small ornament flourishes.
   - **Content of each spread (one value per spread, 6 spreads):**
     - The **left page** has the numeral, the title and the full value text from the PDF, with the drop cap.
     - The **right page** has a "plate", a relevant high-quality photograph for that value, set like a tipped-in print in an old book. It has a thin printed border, a slightly sepia or warm duotone grade baked into the file, and a small italic caption.
   - **Realism:**
     - The book has perspective: a slight rotateX tilt and a soft shadow on the "table".
     - The pages bow slightly where they curve into the spine.
3. **Page turning.**
   - Put arrow buttons in manuscript style, such as engraved gold arrows in a circle, at the outer left and right edges of the book. They must be real `<button>`s with aria-labels.
   - **Right arrow (next):** the right page lifts and turns right to left over the spine, revealing the next spread.
   - **Left arrow (previous):** the reverse turn, left to right.
   - **Make the turn as realistic as possible:**
     - Use a 3D rotateY about the spine with `transform-style: preserve-3d`.
     - The front and back faces are the current right page and the next left page.
     - The page bends or curls through the turn, for example as 2–4 strip segments with progressive rotation, or a bend simulated with a skew or scale on the segments.
     - Moving shadow and highlight gradients cross the turning page and the page beneath it, using opacity only.
     - Ease about 0.9–1.1s.
     - The arrows are disabled at the first and last spread; the book doesn't wrap.
     - Fast clicks queue at most one turn.
   - Also support keyboard ← and → when the book has focus, a swipe on touch, and clicking a page's outer corner. The corner peels slightly on hover.
   - The page turn is optional to sound, so add **no sound**.
4. **Pictures.**
   - Find a high-quality photo for each value from **Unsplash** (Unsplash License), the same source the site's other stock photos use:
     - People, capital and reputation: for example hands, a handshake, or people at work.
     - Professional quality: for example a craftsman with precision tools.
     - Teamwork: a team or rope team on a mountain.
     - Dedication: for example a climber or an early-morning worker.
     - Fair competition: for example a chessboard or runners.
     - Integrity and honesty: for example a balance scale or an open hand.
   - Prefer Nepali or Himalayan subjects where that works.
   - Use real Unsplash photo pages. Get each image from `images.unsplash.com`, about 1600w, then make 800w and 1200w WebP files with the warm or sepia grade baked in. Use sharp, which is installed in `/private/tmp/claude-501/s/805779937403/scratchpad/t1b/img-tools`.
   - Add each photo to `CREDITS.md` (slot, photographer, page, licence) in the existing table format.
   - The pictures load lazily, and the next spread's picture is preloaded.
5. **Mobile (≤820px).**
   - The book shows a single page at a time, with the plate stacked above the text on the same page.
   - The turn works the same way as on desktop, with arrows at the sides, and swipe also works.
   - Keep it readable: the body text is at least 16px.
6. **Accessibility and fallbacks.**
   - The book is a labelled region, and each spread is an article.
   - The current spread number is announced with `aria-live` set to polite.
   - Hidden spreads are inert.
   - The text passes AA on parchment; verify by pixel sampling.
   - **Reduced motion:** a short crossfade instead of the turn.
   - **No JS:** all six spreads stack vertically as pages, all readable.
   - **Cursor:** the WRG cursor shows the label "Turn" over the arrows and corners.
7. **Performance.**
   - Transform and opacity only, with no animated filters.
   - Layers apply only during a turn (`will-change` on and off).
   - Keep the main-thread budget as in T13.
   - Lighthouse: accessibility 100 and performance at least 90. CLS under 0.05.

## Context
- **Project docs:** `.firstmate/crew.md` (palette, quality bar) and the reports `t13`, `t16-ring-section.md`.
- **Playwright:** in `/private/tmp/claude-501/s/805779937403/scratchpad/t3/node_modules`, with `channel` set to `'chrome'`.
- **Scratch:** `/private/tmp/claude-501/s/805779937403/scratchpad/t17`. Use port 5184.
- **HEADLESS ONLY.** Never open a visible browser window and never run `open`.
- **Ports:** never kill 5199, 5173, 5192 or 5193.
- **Never modify** `source/`.
- **Skills:** use design-taste-frontend and ui-ux-pro-max.

## Assistant's advice
Follow every point below; they override the Spec where they conflict.
VERDICT: change

1. Turn construction (feasible without libraries): build each leaf as a div with preserve-3d, transform-origin at the spine edge, front and back faces with backface-visibility hidden. Bend with 4 vertical strips per leaf, each nested inside the previous and rotated by a small increment about its own left edge. Drive strip angles from one GSAP progress value (0 to 1) with a curve so the bend peaks near 45-60% and flattens at the ends. Set perspective (about 2200px) on the book, never on the strips. Add one shadow gradient layer and one highlight layer per turning leaf, animated by opacity only. Duration 1s, ease power2.inOut. Cap at 4 strips, and keep text in the strips as plain DOM (no canvas, no screenshots).
2. Layout and CLS: reserve the book box with a fixed aspect-ratio (about 3:2 desktop, one page 3:4 mobile) so nothing shifts when images or fonts load. Plates need explicit width/height and a placeholder parchment tone. Wait for document.fonts.ready before measuring, and size the text with clamp() so the longest value (Professional quality or People, capital and reputation) fits without scrolling inside the page. Never let a page scroll internally.
3. Do not render all six spreads as 3D layers. Mount only the visible spread, the turning leaf and the next or previous spread. Hide the rest with visibility:hidden plus inert. Set will-change: transform only for the turn's duration, then remove it. Pause the dust canvas while a turn runs. Keep the ambient dust but drop the amb-photo, amb-rings and washes in #values (the Energy photo in the amb-photo layer must go), because ambient.js builds only the dust for .values and needs the .amb-dust host to remain.
4. Background image: yes, use it, but apply the same plain treatment everywhere. It is from WRG's own company profile, which the client supplied, so it is the client's own material. It is fine to use on their own site, but do NOT assume it is cleared for third parties. Flag in the status report and CREDITS.md as "WRG company profile, artwork provenance unconfirmed; replace if the captain cannot confirm WRG owns it". Treat the 900px file as a soft texture: render at 100% width with background-size cover, blur-free, opacity 0.14, multiply blend on a static layer, and fade its edges with a mask-image gradient so the low resolution never shows. Bake the warm tint and the ivory-matching white point into the WebP/AVIF with sharp, and keep the final file under 60KB.
5. Photos: a licensing check per photo is needed, so use only real Unsplash photo pages (record photographer and URL in CREDITS.md in the existing table format), and avoid any recognisable faces or brand marks in plates. Prefer Himalayan scenes for Teamwork and Dedication. If a search returns nothing suitable for Fair competition or Integrity, use the defaults chess board (Fair competition) and balance scale (Integrity). Bake sepia at about 35% so photos stay recognisable and the plate caption can still be read at AA.
6. Accessibility: render the arrows and corner peel zones as real buttons (corner zones as visually minimal buttons with aria-labels "Next page" and "Previous page"), 44px minimum target, visible focus ring in deep gold. Use aria-disabled with a lowered opacity rather than the disabled attribute where it would drop focus from the control just used (move focus to the other arrow if the pressed one becomes disabled). Announce "Spread 2 of 6: Professional quality" in a polite live region. Keep the text of non-visible spreads inert but present in the DOM, so no-JS and reading order work. Keyboard arrows only fire when focus is inside the book, and never hijack page scroll or Lenis. Swipe must be horizontal-dominant (dx > 1.5 x dy, 40px) and use touch-action: pan-y on the book so vertical scroll still works.
7. Mobile and reduced motion: on 820px or less show one leaf; the same turn works with a single front and back face and 3 strips. Stage the book at 100% width with 16px minimum body text, and make sure the longest value fits at 390x844 without internal scrolling by shrinking the plate to about 38% of the page height. Reduced motion: opacity crossfade of 250ms only, no strips and no tilt. The static rotateX tilt should be at most 6 degrees and removed on mobile so text stays crisp. The no-JS fallback stacks six articles, each with plate and text, using a .no-js class on html (check the repo's existing no-JS convention rather than inventing one).
8. Verification and process: keep the same checks as listed, plus: capture screenshots at 25, 50 and 75% by pausing the GSAP timeline (tl.progress(x)) rather than by timing, test a rapid triple click (queue of one), a turn interrupted by resize, and a turn interrupted by scrolling away (kill and reset to a clean state). Remove old values.js accordion code, arch CSS and now-unused /img/values-*.webp files only if nothing else references them. Leave package files and source/ untouched. Include the bare ScrollTrigger reveal of the heading and a once-only entrance of the book (fade and rise, 0.9s) so the book does not simply pop in.

## First mate
Accepted all points. (Stand-in Sonnet reviewer: the Opus assistant is at its weekly limit until Dec 23.)

## Definition of done
- **Screenshots** at 1440×900 and 390×844 in `.firstmate/reports/t17-shots/`:
  - section settled
  - mid-turn forward at 25%, 50% and 75%
  - spread 2
  - mid-turn back
  - the last spread with the next arrow disabled
  - reduced motion
  - no JS
  
  Look at every screenshot, and iterate until the turn looks like a real page.
- **Checks:**
  - No console errors or 404s, and no overflow at 1440, 1024 or 390.
  - A keyboard pass.
  - Contrast sampled.
  - Lighthouse run before and after.
- **Build:** run `npm run build` as the final step.
- **Commit** by exact paths, with the message "values: illuminated manuscript book with page turns".
- **Status:** write it to `.firstmate/reports/t17-values-book.md`.

## Rules
- No push, merge or deploy.
- No protected files and no new dependencies, so no page-flip library.
- Use recommended defaults and fix minor issues yourself.
- Leave no background processes running.
