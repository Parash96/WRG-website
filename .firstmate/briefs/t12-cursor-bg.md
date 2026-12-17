# T12 — WRG logo cursor + livelier backgrounds (crewmate, skilled, sonnet)

## Captain's intent
"make the cursor interactive with wrg official logo as the pointer. Make the background more lively with animations and pictures wherever possible. The website right now is plain and boring." Light, classy, WRG palette.

## Spec
In your worktree (branch from `fm/wrg-site` 64ffb21).
### A. Logo cursor (fine pointers, >820px only)
- Replace T7's dot+ring cursor with the **WRG mark** (inline SVG from `src/assets/wrg-mark.svg`: gold sun disc with mountain cut-outs + shards) as the pointer, ~28–34px, hotspot at the mark's centre-top (document it). Hide the native cursor ONLY where the custom one is active and fully reliable (`cursor:none` on `html.has-logo-cursor`), restoring native cursor on inputs/text selection, when the pointer leaves the window, on touch, under reduced motion, and if JS fails. Keyboard focus must remain visible (cursor is pointer-only decoration).
- Interactive states (GSAP quickTo, lerped):
  - idle: gentle "breathing" of the sun disc (scale 1↔1.04, ~3s);
  - moving: mountains parallax slightly against the sun with pointer velocity, slight tilt with direction;
  - over links/buttons: sun grows ~1.6×, mountains rise, a thin gold ring draws around;
  - over images/media: mark grows and shows a small label below it ("View"), honour existing `[data-cursor="View|Drag|Go"]` attributes (ring stage uses "Drag");
  - mousedown: quick press squash; click: a gold ripple ring expands and fades from the click point;
  - over dark/gold surfaces keep contrast (e.g. deep-gold #7A5C26 version).
- Perf: single fixed element, transform-only, one rAF loop, no layout reads per frame.
### B. Livelier backgrounds with animation + pictures (sections you own: `#values`, `#sectors`, `#partnerships`, `#contact`, footer — NOT hero/about/the band, which other crewmates are rebuilding)
Add tasteful living layers behind content (decorative, `aria-hidden`, behind text with enough ivory veil for AA contrast — verify by pixel sampling):
- **Values**: a slow Ken-Burns crossfade of 2–3 WRG photos (values, about, hero) at very low opacity (~10–14%) in a large soft-masked area behind the list; drifting gold dust/particles (canvas, ≤40 particles, paused off-screen).
- **Sectors (ring stage)**: animated radial "spotlight" glow following the front card + faint concentric contour rings slowly rotating behind the ring (SVG, transform only).
- **Partnerships**: floating parallax photo fragments (3–4 small rounded crops of partner images at different depths drifting on scroll + pointer).
- **Contact**: the contact Himalaya photo as a slow-panning wide background band under a champagne veil, plus animated contour lines (exists — enrich: slow drift + gold line shimmer).
- **Footer**: a subtle animated gold gradient sweep along the top hairline.
- Global: section backgrounds should never be a flat single colour — subtle animated gradient seams are fine. Keep everything transform/opacity only (no animated filter/backdrop/blend), pause off-screen, reduced motion = static versions (still visible pictures, no movement).
Files you own: `src/js/cursor.js` (or whatever T7 named it), new `src/js/ambient.js` + `src/styles/ambient.css` (import in main.css), markup additions inside `#values`, `#sectors`, `#partnerships`, `#contact`, footer (add decorative layers as first children; don't change existing content or section open/close lines), `values.css`/`sectors.css`/`partners.css`/contact CSS for those layers, one import+call in `src/main.js` (after the idle chain). Don't touch hero, about, the band, drum.

## Context
`.firstmate/crew.md`, `.firstmate/context/design-v2.md`, `.firstmate/reports/t9-integrate.md`. Playwright: /private/tmp/claude-501/s/805779937403/scratchpad/t3/node_modules; scratch: /private/tmp/claude-501/s/805779937403/scratchpad/t12; port 5189. Never kill 5199/5173/5192/5193/5194/5190.

## Assistant's advice
(filled after review)

## Definition of done
- `npm ci`, `npm run build` pass; no console errors.
- Screenshots 1440 (cursor idle / over link / over image / click ripple — capture by moving the mouse in headed or headless Chrome) and each enriched section at 1440 + 390, reduced-motion full page → `.firstmate/reports/t12-shots/`; you looked at them; page is visibly livelier yet calm.
- Text contrast AA over every new background (pixel-sample lede/body text areas); a11y Lighthouse 100; frame p95 ≤ 20ms at 1440 scrolling the full page; CLS < 0.05; no overflow at 1440/1024/390.
- Commit in your worktree by exact paths: "logo cursor + ambient section backgrounds".

## Rules
- No merge/push/publish; nothing outside your worktree/scratch. No protected files, no new deps (`npm ci` only).
- Don't ask the captain; BLOCKED if needed. STATUS block → `.firstmate/reports/t12-cursor-bg.md` in your worktree; return it with worktree path + branch. No background processes left.
