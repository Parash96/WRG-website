# T16 STATUS: DONE

The picture ring is now its own section, `#ring`, between `#hero` and `#about`. It has an original line-art background, the "Building Nepal. Together" motto, and click-to-open photos. Nav and the 01-05 numbering are untouched. Branch fm/wrg-site; no push. `npm run build` was the final step and passed.

## What was built
- **Section:** about 100svh tall (min 640px). A small visible h2 eyebrow "Our work across Nepal" sits above the drum, and the motto below it. The old sector caption line is gone and its CSS removed.
- **Illustration** (inline SVG, about 11KB, no filters, hairlines in #7A5C26 / #5E5A52 / #C8A05A on an ivory-to-champagne ground):
  - Himalaya ridge, moon, city skyline, hydropower dam, four lattice pylons with sagging transmission lines, four layers of contour hills, and a track with a sleek train.
  - Drawn from the description, original; no Shutterstock file used as a base. CREDITS notes this.
- **Animation:**
  - Draw-in plays once on entry, using `pathLength=1` and dashoffset (CSS transitions).
  - The train glides along the track and two soft lights travel the wires, via GSAP MotionPathPlugin (transform only).
  - The moon halo breathes (CSS opacity and scale), and the far and near layers have a slight scroll parallax.
  - Loops pause when the section is off-screen or the tab is hidden (IntersectionObserver plus `visibilitychange`).
- **Motto:** the words rise one by one through line masks. "Building Nepal." is in Cormorant ink; "Together" is in Cormorant italic, deep gold. A gold underline draws under it, with a slow glint idle shimmer. It is real text.
- **Click to open:**
  - The drum stays `aria-hidden`.
  - Native `<dialog>` with `showModal()`, a transparent `::backdrop`, `cancel` (Esc) animated, and backdrop click to close.
  - Lenis stops and restarts around it; focus returns to the opener.
  - FLIP flight from the card's projected rect to the centre. The thumbnail swaps for the larger file (loaded only on open) with a crossfade.
  - The drum goes up to the top (translate computed to sit under the nav), scales to 0.8 and fades to .26. The motto goes to the lower half at .26.
  - Eyebrow fades; the background illustration stays as it is.
  - Prev/next buttons and arrow keys step through photos, and the drum rotates to match (`drumApi.turnTo` in `band.js`).
  - The caption overlays the photo on desktop and sits in a card below it at 390.
  - The portrait stupa gets a portrait frame (no crop).
- **Accessibility:** a `nav.rg-index` of 13 real buttons, visible on focus only, opens the same dialog. Cards in the drum have no focus.
- **Click vs drag:** a click needs under 6px of movement and under 300ms. Only front-hemisphere cards (cos > .34, about |theta| < 70°) get pointer events.
- **Cursor:** cards show the logo-cursor "View" label. While the dialog is open the logo cursor is hidden and the native cursor shows (the dialog is in the top layer, above the logo cursor).
- **Reduced motion:** nothing animates (no draw-in, train, parallax or rotation). Opening is a crossfade, with opacity-only dimming of the drum and motto. **No JS:** the static photo row, the static illustration and the motto all show.

## Files
- `index.html`
- `src/js/ring.js` (new)
- `src/js/band.js` (pointer-events gating, `drumApi.turnTo` / `setRate`)
- `src/main.js`
- `src/styles/ring.css` (new)
- `src/styles/main.css`
- `src/styles/drum.css` (caption CSS removed)
- `src/data/ring-captions.json` (13 captions, editable)
- `public/img/stupa-1200.webp` (1200×1800, from `source/profile/p01_1_Im2.jpg`; the source is untouched)
- `CREDITS.md`
- `.firstmate/reports/t16-shots/`

## Captions and web facts
Captions come from the PDF only, with no dates or figures. Carnival is "a joint-venture investment partnership", with no status. `.firstmate/context/web-facts.md` appeared while I worked. I did not use it, as per the advice; the first mate can fold facts into `ring-captions.json`.

## Checks
- **Console and network:** 0 console errors and 0 HTTP 4xx in every run.
- **Overflow:** none at 1440, 1024, 390 and 820 (scrollWidth equals the viewport). The no-JS 390 and 1440 screens were checked on the built page.
- **Keyboard pass** (headless): Tab reaches the index at stop 9, and the strip appears on focus. Enter opens the dialog with focus on the close button. Arrow keys step. Tab stays in the dialog. Esc closes, focus returns to the opener, and Lenis restarts.
- **Touch (390, CDP touch events):** a 140px drag spins the drum and does not open; a tap opens.
- **Backdrop click and the close button** close it. The logo cursor shows "View" over a card and goes back to nothing off it.
- **About wall** still turns on at about 30% visible at 1440 and 1024. Off at the ring and at 20%, on at 35%. At 390 it did not turn on at 35% visible; that rule is the existing `about.js` logic and is unchanged.
- **Contrast** (pixel sampling, settled draw state, text pixels vs the same pixels with the text hidden, so strokes are included):

| Viewport | "Building" | "Nepal." | "Together" (gold italic) |
|---|---|---|---|
| 1440 | 14.6 | 14.5 | 5.24 min |
| 390 | 14.5 | 14.5 | 5.20 min |

- **Contrast while the dialog is open:** the motto is deliberately ghosted at opacity .26 (about 1.8:1 for the ink). It is decorative behind a modal, so it fails 3:1 by design, as the brief specifies. Raise `opacity` in `openScene()` if it should read more.
- **Lighthouse** (headless, before = HEAD build, after = this build, interleaved; the machine load was 9-50, so noisy):
  - Desktop: perf 97 / 97, a11y 100 / 100, CLS 0.
  - Mobile: perf 99 and 98 after (80 and 99 before; the 80 was a load spike), a11y 100 / 100, CLS 0.
- **Main thread** (Chrome trace, per BeginMainThreadFrame, 1440):

| Run | Metric | Before | After |
|---|---|---|---|
| Full-page scroll at 1200px/s | main p50 | 8.8 ms | 8.9-9.2 ms |
| | main p95 | 16.3-16.9 ms | 17.8-18.1 ms |
| | cpu per frame | 9.8-9.9 ms | 10.2-10.4 ms |
| | long tasks over 50ms | 0 | 0 |
| | layers | 227 | 246-248 |
| Sitting on the ring, 6s | main p50 | 6.1-6.2 ms | 6.3-6.9 ms |
| | main p95 | 9.1-9.3 ms | 10.4-10.9 ms |
| | cpu per frame | 11.1-12.1 ms | 12.3-13.3 ms |
| | layers | 149 | 171 |

  The T13 reference was p50 12-16 ms and p95 28-47 ms, so these are all at or below the T13 numbers. The ring section adds about 1.2 ms per frame while it is on screen (train, lights, SVG repaint).

## Screenshots (`.firstmate/reports/t16-shots/`)
1440 and 390: 1 entry 0.4s, 2 entry 1.2s, 3 settled, 4 open mid-flight (GSAP slowed to 8% in dev), 5 open settled, 6 next photo, 7 portrait (stupa), 8 closed again, 9 reduced motion, 10 reduced-motion open, 11 no-JS. All viewed.

## Caveats
- The headless Chrome tests used a dev-only hook, `window.__gsap` (set only when `import.meta.env.DEV`), to slow time for the mid-flight shots. It is stripped from the production build.
- The no-JS overflow I saw at first was only in dev (CSS is injected by JS there); on the built page it is clean.
- When the dialog is open on very short viewports (under about 640px high) the caption may crowd the frame. I did not tune that case.
- No visible browser was opened, only port 5185 was used, nothing in `source/` changed, and no background process is left (dev and static servers stopped).
