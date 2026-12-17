# T15: Make the hero W, R and G letters all clearly visible (crewmate, skilled, sonnet)

## Captain's intent
"The letter WRC on hero doesnt show W fully. The size is fine but make sure W, R and C is clearly visible."
The captain means the hero's falling letters W R G. Keep the letter size and keep G; don't change it to C.

## Problem
At 1440×900, `--lh = min(62vh, 40vw)` is about 558px. The letters together are about 1710px wide, more than the 1440 viewport.
- `.wl-w` sits at `--lx:-11vw; --ly:-9vh`, so it is cut off at the left and bottom edges.
- R and G largely sit behind the picture column (cards span roughly x 740–1200).

The relevant code is in `src/styles/hero.css` lines 21–31 (desktop poses) and 75–78 (mobile), plus `src/js/hero.js` (the fall).

## Spec
- Keep the letter height about the same as now, within ±8%.
- **W, R and G must each read clearly at 1440×900, 1280×800, 1024×768 and 390×844.**
  - **Edges:** no letter is cropped by the left or right viewport edge by more than about 5% of its width. The bottom crop is at most about 12% of its height, so the letter shape stays whole.
  - **Visibility:** each letter is at least about 80% visible, meaning not covered by the picture column or the text. Measure it, don't estimate. Render the hero once with `.hero-col` hidden and once shown, then compute the share of letter-coloured pixels that remain.
  - **Overlap:** the letters may overlap each other a little at their edges, as in the reference, but each must stay identifiable.
- **Allowed levers:**
  - Re-pose the letters (x, y, rotation, with smaller tilts if needed).
  - Narrow the picture column's cards and move the column right.
  - Shorten the column's vertical extent or raise its bottom fade so the lower part of the hero shows the letters.
  - Put some vertical stagger between the letters.
  - Keep the column's look and behaviour, and keep the left text block exactly where it is.
- **Contrast:** text contrast must stay AA. Pixel-sample the eyebrow, lede, scroll cue, label and index again; large text needs at least 3.
- **Mobile:** all three letters should be clearly visible within or just under the first screen. Placing them below the column is fine.
- **Reduced motion and no JS:** they still show the settled pose.

## Context
- **Report and shots:** `.firstmate/reports/t14-hero.md` and the `t14-shots` folder. The last commit is 02f542f.
- **Playwright:** /private/tmp/claude-501/s/805779937403/scratchpad/t3/node_modules (channel 'chrome').
- **Scratch:** /private/tmp/claude-501/s/805779937403/scratchpad/t15
- **Port:** 5186.
- **HEADLESS ONLY.** Never open a browser window or run `open`.
- Never kill 5199, 5173, 5192 or 5193.

## Assistant's advice
Follow every point below; they override the Spec where they conflict.
VERDICT: go (with these defaults)
1. The geometry can't be met side by side. Three ~570px letters (1710px) cannot each be ≥ 80% visible in a 1440 width that also holds a 460px column (x 740–1200). Default plan: shorten the column to the upper ~60% of the hero, with its bottom fade raised. Set the letters in the lower band across the full width, with small tilts (≤ 8°) and about 15% edge overlap between neighbours. The thin text glyphs over the letters' upper parts are acceptable.
2. Measure with a flag colour, not the champagne tone (#E4D7BE is too close to the gradient and the card borders for a colour threshold). In Playwright, inject a test-only style that fills the letters with #FF00FF, show one letter at a time, and count magenta pixels with the column shown against hidden. Do this at the 4 sizes and give the table per letter. Also count the edge crop from the rotated bounding box.
3. "Clearly visible" is also about tone. Allow one small darkening of the letter colour (e.g. toward #DCCBA9) if the shapes still read weakly in the screenshots. Then re-sample the lede, eyebrow and labels where they sit over a letter (AA for body text, 3:1 for large).
4. Poses: put the per-breakpoint custom properties in media queries for ≤ 1024 and ≤ 1366 at short heights (`max-height: 820px`), so 1280×800 gets its own pose and doesn't inherit the 1440 one. Keep the same `--lh` formula so the size stays within ±8%. Keep the fall code; only the end poses change.
5. Mobile: letters as a row below the column, sized to fit 390 with each letter ≤ 5% cropped. Scrolling slightly below the first screen is fine.
6. For the deploy (first mate): the site uses root-absolute `/img/...` paths, so serve it at a domain root on Cloudflare Pages (`dist/`, no subpath). Run a quick 404 check on the deployed URL.

## First mate
Accepted all points.

## Definition of done
- A per-letter visibility table at all 4 sizes, before and after.
- Screenshots of the settled hero and the hold frame at the 4 sizes, in `.firstmate/reports/t15-shots/`. Look at them.
- No console errors, no overflow, CLS < 0.05.
- `npm run build` passes and runs as the final step.
- Commit with exact paths: "hero: W R G letters fully legible".
- STATUS block written to `.firstmate/reports/t15-wrg-letters.md`.

## Rules
- No push, merge or deploy.
- No protected files and no new dependencies.
- Use recommended defaults and fix minor issues yourself.
- Leave no background processes running.
