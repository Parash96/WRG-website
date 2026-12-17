# Assistant review — t15-wrg-letters
VERDICT: go (with these defaults)
1. The geometry can't be met side by side. Three ~570px letters (1710px) cannot each be ≥ 80% visible in a 1440 width that also holds a 460px column (x 740–1200). Default plan: shorten the column to the upper ~60% of the hero, with its bottom fade raised. Set the letters in the lower band across the full width, with small tilts (≤ 8°) and about 15% edge overlap between neighbours. The thin text glyphs over the letters' upper parts are acceptable.
2. Measure with a flag colour, not the champagne tone (#E4D7BE is too close to the gradient and the card borders for a colour threshold). In Playwright, inject a test-only style that fills the letters with #FF00FF, show one letter at a time, and count magenta pixels with the column shown against hidden. Do this at the 4 sizes and give the table per letter. Also count the edge crop from the rotated bounding box.
3. "Clearly visible" is also about tone. Allow one small darkening of the letter colour (e.g. toward #DCCBA9) if the shapes still read weakly in the screenshots. Then re-sample the lede, eyebrow and labels where they sit over a letter (AA for body text, 3:1 for large).
4. Poses: put the per-breakpoint custom properties in media queries for ≤ 1024 and ≤ 1366 at short heights (`max-height: 820px`), so 1280×800 gets its own pose and doesn't inherit the 1440 one. Keep the same `--lh` formula so the size stays within ±8%. Keep the fall code; only the end poses change.
5. Mobile: letters as a row below the column, sized to fit 390 with each letter ≤ 5% cropped. Scrolling slightly below the first screen is fine.
6. For the deploy (first mate): the site uses root-absolute `/img/...` paths, so serve it at a domain root on Cloudflare Pages (`dist/`, no subpath). Run a quick 404 check on the deployed URL.

## First mate
Accepted all points.
