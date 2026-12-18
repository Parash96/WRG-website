# T27: Interactive cursor (crewmate, skilled, sonnet, worktree)

## Captain's intent (verbatim)
"change the current cursor wih interactive cursor. Choose the best type based on thewebsites aesthetics"

## First-mate design decision: the "gilded lens"
The site is ivory, gold and ink, with Cormorant and Manrope, classy, and heavily animated. Replace the WRG-logo pointer (`src/js/cursor.js`, styles in `src/styles/ambient.css` under `has-logo-cursor`, wired from `src/main.js` and `src/sector-page.js`) with a two-part interactive cursor.

1. **Dot.** A 6px ink (#1C1B19) dot that is the exact pointer. It moves 1:1, with the transform written in the pointermove handler and never lerped, so clicks land exactly.
2. **Ring.** A 36px hairline gold (#C8A05A, 1px) ring that trails the dot with a smooth lerp (about 0.16–0.2 per frame, normalised to frame time so 120Hz and 60Hz feel the same).
   - **Squash and stretch.** It stretches slightly along the direction of travel with speed (max about 1.25× by 0.85×) and relaxes at rest.
3. **States** (morph with GSAP, about 0.35s, ease power3.out):
   - **Links and buttons** (`a, button, [role=button], summary, label`, and existing action selectors): the ring grows to about 56px and fills with champagne #EFE6D6 at about 0.55 alpha behind a gold border, and the dot shrinks to 0. Magnetic: the ring centres on small targets (bounding box under about 80px), pulled about 30% toward the target centre. Reuse or align with `src/js/magnet.js` so the two don't fight.
   - **`[data-cursor="Label"]`**: the existing contract (View, Go, Drag, Next, Prev). The ring grows to about 84px, with ink-on-champagne fill and the label in Manrope 10.5px, letter-spacing 0.18em, uppercase, centred inside the ring. The label crossfades when it changes. For Drag, show small ‹ › chevrons either side of the label. `data-cursor=""` means hide the label and use the plain hover state. Keep all 62 existing `data-cursor` usages working on the home page and all 8 sector pages.
   - **Text** (paragraphs, headings, inputs: the existing TEXTY selector): the ring collapses to a 2×22px gold caret bar and the dot hides.
   - **Media without a label** (img, picture, .media, .arch): the ring grows to about 64px with a faint backdrop (no blur, for performance) and a 1px border. Optional.
   - **Mouse down**: the ring scales to 0.82. On release it springs back.
   - **Leaving the window**: both parts fade out. Entering: they fade in at the pointer, with no fly-in from (0,0).
   - **Over dark imagery**: the gold and ink must stay visible. Give the dot a 1px ivory halo (box-shadow) and the ring a soft drop shadow, rather than mix-blend-mode, for Safari consistency.
4. **Scope and safety** (keep the existing rules):
   - Only on fine pointers with hover, at least 820px wide, and without reduced motion. Hide the native cursor only after a real mouse move, and restore it on leave, blur, touch or pen input, and tab hide.
   - Native cursor stays for text inputs (none exist, but be safe).
   - `pointer-events: none`, z-index above everything including the dialogs (the ring `<dialog>` and the hero pop-up). The cursor must render above a modal `<dialog>` top layer. If a top-layer dialog is open, append the cursor elements into that dialog, or fall back to the native cursor while the dialog is open. Pick the reliable option and test it.
   - One rAF loop that idles (stops) when the ring has settled and the mouse is still. Transform and opacity only. `will-change: transform` on the two elements.
5. **Remove the old logo cursor** completely: its SVG mark, CSS and the `has-logo-cursor` class. Rename the class to `has-cursor`. Keep the `init()` export name so `main.js` and `sector-page.js` need no change; if they must change, keep the change minimal. Leave other pages' behaviour intact.

## Context
- **Playwright:** `/private/tmp/claude-501/s/805779937403/scratchpad/t3/node_modules` (`channel:'chrome'`; webkit and firefox are installed).
- **Scratch:** `/private/tmp/claude-501/s/869784648547/scratchpad/t27`. Disk space is tight: save shots as JPEG and delete scratch at the end.
- **Port:** 5177.
- **HEADLESS ONLY:** never open a visible window and never run `open`.
- **Ports:** never kill 5199, 5173, 5192 or 5193.
- **Protected:** never modify `source/`, `package.json` or `package-lock.json`.
- **Setup:** run `npm ci` if `node_modules` is missing.
- **Allowed files:**
  - `src/js/cursor.js`
  - `src/js/magnet.js` (only if needed)
  - `src/styles/ambient.css` (the cursor part) or a new `src/styles/cursor.css` imported where `ambient.css` is
  - `src/main.js` and `src/sector-page.js` (an import line only)
  - cursor-related CSS lines in other style files that reference `has-logo-cursor`

## Assistant's advice
Follow every point below; they override the Spec where they conflict.
VERDICT: change

Facts checked: ring.js opens its dialog with dlg.showModal() (top layer; no z-index can beat it, and html.rg-open is set). The hero pop-up is a non-modal element (pop.hidden toggled, not showModal), so it is not top layer and z-index 300 is enough. The old cursor already falls back to the native cursor in the ring dialog (ring.css lines 94-96, keyed on has-logo-cursor). Only ring.css references the old class outside ambient.css/cursor.js.

1. Top-layer dialog: take the fallback, do not re-parent. While html.rg-open (or dlg.open / dlg 'close' event), hide both cursor parts (opacity 0, loop idle) and let the native cursor show. Keep the ring.css rules, renamed to has-cursor.rg-open. Re-parenting into the dialog fights the dialog's own transforms and focus handling. The brief's "cursor visible over the open ring dialog" screenshot should show the native arrow, and the DoD wording should say so.
2. Rename in ring.css too: lines 94-96 still say has-logo-cursor. A missed rename silently hides the native cursor inside the modal, which is a hard fail. Grep src/ for has-logo-cursor and lc- afterwards and expect zero hits.
3. rAF idling: use gsap.ticker only while moving. Start it from pointermove, then remove it (ticker.remove) once abs(dot - ring) < 0.1px and the scale and stretch deltas are under 0.002. Never run a permanent ticker callback. Pause it on hide, on visibilitychange and while rg-open.
4. Lerp: use a = 1 - Math.pow(1 - 0.18, dt / 16.667). Clamp dt to 50ms so a tab-resume or lag spike does not teleport the ring. Do the same for the stretch and scale easing.
5. Text caret precedence: TEXTY includes p, li and h1-h3, which also match inside a, button and label (card titles, buttons with a p). Evaluate in this order: data-cursor, then ACTION, then TEXTY, then MEDIA. TEXTY applies only when closest(ACTION) is null and no label is set, as the old code does. Use the same order in the CSS native-cursor rules. Do not add span, div or a to TEXTY.
6. Caret and state refresh: pointerover alone does not fire when content scrolls or changes under a still mouse, so a stale state sticks, for example after Lenis scroll or the dialog closing. Re-resolve with document.elementFromPoint at most once per scroll end (debounced) and when the dialog closes. On first pointermove, snap the ring to the pointer (no fly-in) and set opacity after that. Handle both pointerleave and mouseleave on documentElement. Firefox and Safari do not reliably fire pointerleave on document.
7. Magnet: magnet.js moves only .contact .btn, with gsap x/y, up to 10px. The cursor's 30% magnet on small targets would compound with it. Skip the ring pull on .is-magnetic, or read the target rect each frame only while hovering and cap the ring pull at 6px. Do not call getBoundingClientRect on every frame. Cache it on pointerover and invalidate it on scroll. Leave magnet.js unchanged.
8. Safari, Firefox and touch: no mix-blend-mode, which matches the brief. Set will-change: transform only on the two elements. Keep the existing guards: any-pointer: coarse, forced-colors and reduced motion. On pointerType !== 'mouse', remove the class and hide. Add pointercancel. Use :is() selectors for the native-cursor CSS. Firefox needs cursor: none on the inner elements, so keep the `*` rule. Safari ignores cursor: none inside iframes (the rg-frame keeps the native cursor, as ring.css already does). Keep the 4 existing keyboard-click guards and drop the ripple unless the brief wants it. The cursor mount should not use backdrop-filter.

## First mate
Accepted all points (stand-in Sonnet reviewer). Native cursor inside the modal ring dialog is the reliable choice.

## Definition of done
- **Screenshots.** Take them headless with a mouse moved over each state: rest, link hover, "View" label over a hero card, "Drag" over the values or ring section, the text caret, mouse down, and the cursor visible over the open ring dialog. Do this on the home page and one sector page at 1440×900, in `.firstmate/reports/t27-shots/`. Look at them and iterate.
- **Checks.**
  - A hotspot accuracy check: the dot centre equals the mouse position exactly, within 0.5px, after a move.
  - All 9 pages have no console errors and no overflow at 1440 and 390.
  - The cursor elements are absent or inert on touch emulation (iPhone, Pixel).
  - A WebKit and Firefox pass of the hover states.
  - Lighthouse performance is not worse than the base commit.
- **Build and commit.** `npm run build` passes. Commit on your worktree branch with the message "cursor: gilded lens interactive cursor".
- **Report.** Write STATUS to `.firstmate/reports/t27-cursor.md`, including the branch and worktree path.

## Rules
- No push, merge or deploy.
- No protected files and no new npm deps.
- Use recommended defaults and fix minor issues yourself.
- Leave no background processes.
