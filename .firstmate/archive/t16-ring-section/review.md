# Assistant review — t16-ring-section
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
