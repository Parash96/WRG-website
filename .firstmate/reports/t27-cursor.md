# T27 STATUS: gilded lens cursor (done)
- Branch: worktree-agent-a72ec28db4e930ef4
- Worktree: /Users/parash/.claude/worktrees/agent-a72ec28db4e930ef4
- Files: src/js/cursor.js (rewritten), src/styles/ambient.css (cursor block replaced), src/styles/ring.css (rename + .gc hide). main.js / sector-page.js untouched. magnet.js untouched (ring skips .is-magnetic targets).
- grep for has-logo-cursor / lc- in src, index.html, sectors: 0 hits. `npm run build` passes.
- Design: 6px ink dot (1:1, written in pointermove), 36px gold ring (lerp 0.18, dt-normalised, dt clamped 50ms), stretch along travel, press spring to 0.82. Modes: plain, link (56px, champagne .55, dot 0, 30% magnet for targets <80px, rect cached, invalidated on scroll), label (84px, Manrope 10.5px, crossfade, Drag with chevrons, data-cursor="" is plain), text (2x22 caret), media (64px, no label). Precedence data-cursor > ACTION > TEXTY > MEDIA. Form fields keep native cursor and hide the lens.
- Top-layer dialog: lens hides (opacity 0, ticker stopped) while html.rg-open; native cursor shows in the ring dialog (verified opacity 0, .rg-x cursor pointer). On close, state re-resolved via elementFromPoint; also re-resolved 140ms after scroll end.
- Loop: gsap.ticker callback added on move, removed once settled (<0.1px, deltas <0.002); ring transform verified static at rest.
- Note: ring morph animates width/height (not transform only) on a fixed 0-size container, since scaling would distort the 1px border and label.
- Dropped the click ripple.
## Results
- Chromium: shots in .firstmate/reports/t27-shots/ (home: rest, link, view, text, down, drag, dialog; sector: rest, view(media), link). Hotspot: dot centre equals mouse exactly (3 positions incl. fractional). 
- 9 pages x (1440, 390): no console errors, no overflow; cursor elements absent at 390.
- Touch emulation (iPhone 14, Pixel 7): no .gc element, no has-cursor class.
- WebKit and Firefox: view label (84px), link (56px), text caret (2px) states, dot exact at the pointer, no errors.
- Not done: Lighthouse comparison (no lighthouse in the environment). Cursor init is deferred in idle callbacks and adds ~4KB, so no load-path impact expected. Native cursor in the dialog is not visible in headless screenshots (home-dialog.jpg shows no lens, as intended).
