# T18: Values book v2: text only, older and more realistic manuscript, stronger background (crewmate, skilled, sonnet)

## Captain's intent (verbatim)
"The images provided are not relevant to the values. Just include values title on left page and description on the right side. Also don't use '-' to connect same words from 2 different lines. Just write the word in either upper line or lower. Make the book more realistic and old like a manuscript. Use attractive text style and adjust the font accordingly. Also, the background image can barely be seen. Make it slightly opaque. Remove the image from this section."

## Current state
T17 (commit f794524) built `#values` as a 3D page-turning book. Read these first:
- `.firstmate/reports/t17-values-book.md`
- the screenshots in `.firstmate/reports/t17-shots/`
- the code in `index.html` `#values`, `src/js/values.js`, `src/styles/values.css`

Keep the page-turn engine (hinged strips, shadows, arrows, keys, swipe, corner peel, reduced-motion crossfade, no-JS stack). It works.

## Spec
1. **Remove the photo plates entirely.**
   - Delete the six Unsplash value images from `public/img/` and their markup, preload and `CREDITS.md` rows.
   - Remove any other `<img>` inside `#values` too. The only image left in the section is the background skyline.
2. **New page layout for each spread (one value per spread, 6 spreads):**
   - **Left page:** the value title only, set as an illuminated manuscript title page.
     - "Value I of VI" in small rubricated caps.
     - The title large and centred.
     - A big illuminated initial letter: gold leaf with a red and blue (lapis) ground, plus vine or acanthus flourishes in SVG.
     - Ornamental rules and a border with corner flourishes.
     - The roman folio at the foot.
   - **Right page:** the full value description from the PDF (same text as now).
     - Body type with a small rubricated drop cap or versal.
     - A line-filler ornament at the end and the folio at the foot.
     - Vertically balanced on the page.
3. **No hyphenation anywhere in the book:**
   - Set `hyphens: none` and `-webkit-hyphens: none`.
   - Remove any soft hyphens (`&shy;`) or JS hyphenation.
   - Words must wrap whole.
   - Use `text-align: left` with `text-wrap: pretty`, or justify only if the word spacing still looks even with no hyphens. Prefer left or ragged-right for an authentic look and no rivers.
   - Check every spread at 1440, 1024 and 390 for any "-" at line ends. Scan the rendered text with a Range-based line-end check in Playwright and report the result.
4. **More realistic, older manuscript:**
   - **Pages:** vellum or parchment with:
     - stronger tonal variation and darker, toasted or burnt edges
     - subtle water stains and tide-marks
     - foxing
     - a faint laid-paper or vellum texture, from a small baked WebP or an SVG `feTurbulence` baked to an image (no live filter)
     - slight page-edge irregularity
   - **Ink:** a warm iron-gall brown-black, very slightly uneven, for example a static faint text-shadow bleed. Rubrication in vermilion (#9B2A1E-ish) and gold.
   - **The book:**
     - Thicker stacked page block on both sides, with visible layered edges.
     - A worn leather cover showing past the pages, with scuffed corners and tooled gilt lines.
     - The page bow near the spine, plus a deeper gutter shadow.
     - Keep the ribbon.
   - **Look:** it should read as a centuries-old book, not a new one.
5. **Attractive type, adjusted to suit:**
   - Choose historically flavoured but readable OFL fonts. Suggested defaults:
     - "IM Fell English" (with its italic) for body text
     - "IM Fell English SC" or "Cinzel Decorative" for titles and small caps
     - optionally "UnifrakturMaguntia" only for the single illuminated initial, if it reads well
   - `package.json` is protected, so **don't add npm deps**. Self-host woff2 files, Latin subset, in `src/assets/fonts/` with `@font-face` and `font-display: swap`. Download them from the Google Fonts static CSS (fonts.googleapis.com/css2 with a modern UA) or the google/fonts GitHub repo, and record them as OFL in `CREDITS.md`.
   - Keep the total added font weight at or below about 120KB.
   - Body text is at least 17px on desktop and at least 16px on mobile, with line-height around 1.6. Titles are sized to sit well on the page.
   - These fonts apply only inside the book. The rest of the site keeps Cormorant and Manrope.
6. **Background more visible:**
   - The PDF skyline behind the section is currently about 15% opacity, which is too faint. Raise it to about 0.32–0.4 so it is clearly seen but still behind everything.
   - Keep the edge fade.
   - Make sure the section heading and the area around the book stay calm, and sample the heading contrast (AA).
7. **Mobile:** one page at a time. For each value, the title page is followed by its description page, so on mobile the sequence is title, description, next title, and so on. Alternatively, a single page with the title on top and the description below; pick whichever reads better. No internal scrolling. Body text at least 16px.

## Context
- **Playwright:** `/private/tmp/claude-501/s/805779937403/scratchpad/t3/node_modules` (`channel:'chrome'`). If it is gone, install into `/private/tmp/claude-501/s/869784648547/scratchpad/t18`.
- **Scratch and port:** use scratch `/private/tmp/claude-501/s/869784648547/scratchpad/t18` and port 5183.
- **HEADLESS ONLY.** Never open a visible browser window and never run `open`.
- **Never kill** ports 5199, 5173, 5192 or 5193.
- **Never modify** `source/`.

## Assistant's advice
Follow every point below; they override the Spec where they conflict.
VERDICT: change

1. Fonts: self-host Latin-subset woff2 of IM Fell English (roman + italic) for body and IM Fell English SC for titles and kickers. Skip Cinzel Decorative and Unifraktur: the Fell family has one consistent period voice, and Unifraktur adds weight for one glyph. Draw the initial in SVG (or a Fell English SC glyph inside a gold-on-lapis SVG tile). Get the files from the google/fonts GitHub repo (ofl/imfellenglish, ofl/imfellenglishsc), subset with `pyftsubset` or `fonttools` if installed (U+0020-007E, U+00A0-00FF, U+2018-201D, U+2013-2014, U+2026), else use the Google CSS `latin` woff2. Put them in `src/assets/fonts/` and import them by URL from `values.css`, so Vite hashes them. Use `font-display: swap`, `size-adjust` on the fallback to keep CLS under 0.05, and preload only the roman body face. Record OFL, the source URL and the date in `CREDITS.md`. Keep the total at or below 100KB.
2. Fix the brief's own conflict: the book's type scales with `font-size: calc(var(--bw)/62)`. So "17px desktop" must be a clamp: `font-size: max(17px, calc(var(--bw)/62))` on the description text. Check the longest description fits the right page at 1024 with no overflow. If it does not, drop the title page's ornament weight, not the type size. Mobile stays `1rem` minimum (16px) with line-height 1.55.
3. No hyphenation: the current `.v-text` has `hyphens: auto` and `text-align: justify`. Replace them with `hyphens: manual; -webkit-hyphens: manual; overflow-wrap: normal; word-break: normal; text-align: left; text-wrap: pretty`. Also set `hyphens: none` on `.book`. No `&shy;` exists in `index.html`, so nothing to strip there. Titles keep `text-wrap: balance` and `hyphens: none`. Add the Range line-end check for every spread at 1440, 1024 and 390 and fail on a trailing "-" or on any `lang`-driven hyphenation. Also check that no word is cut mid-word by `overflow-wrap: anywhere` (do not use it).
4. The illuminated initial cannot be `::first-letter`, which cannot hold SVG or a gold and lapis ground. Use a real `<span class="versal" aria-hidden="true">` SVG on the left title page. On the right page keep a small CSS `::first-letter` versal in vermilion, with no float hacks that break `text-wrap: pretty`. Do not duplicate the letter for screen readers: the `h3` text stays whole and intact.
5. Realism, with no live filters: bake one parchment tile as a 512px WebP of at most 40KB. Use stains, foxing, laid lines and burnt edges, generated offline (feTurbulence rendered once in headless Chrome, or a Node canvas script in the scratchpad). Use it as a `background-image` on `.page` with a CSS radial-gradient burn at the edges. Ink is `#2b1d12` with a `text-shadow: 0 0 .5px rgba(43,29,18,.5)` bleed. Use no SVG `filter`, `backdrop-filter` or `mix-blend-mode` on moving pages. Blend modes are fine on the static background only. The cover's leather is also a baked tile. Keep the layered page edges as repeating-linear-gradients. Leave `will-change` as T17 set it.
6. Background: set `.values-bg img` opacity to .36 and keep `mix-blend-mode: multiply` and the mask. Add a soft radial parchment-cream veil behind `.values-head` only (a static gradient, not a filter) so the h2 keeps AA contrast, and sample it. Remove `.book` plate styles and the `values-*` plate preloads from `index.html` `<head>`. Also remove the `.plate` CSS, the plate corner styles and the `sizes` references, and delete the images with `git rm` and the CREDITS rows. Check that the Vite image manifest (`src/assets/images.json`) has no entries for them.
7. Mobile: do the sequence title page, then description page, as two separate leaves per value, so 12 mobile pages. Keep the existing turn engine, with the arrow counter "Value 2 of 6". Do not stack title over text on one page: at 16px with the borders, the longest description will not fit without scrolling. The live region should announce the value name on both pages. Update the spread count, dots and keyboard logic to treat a spread as two mobile pages, and keep deep-link and no-JS behaviour unchanged.
8. Missing from the brief: update the `aria-label` ("six spreads" stays true on desktop), remove the `has-js` plate lazy-load code from `values.js` if any, and give the description page a visible reading order (title page first in the DOM). Add the check that `prefers-reduced-motion` and no-JS still render both pages, and that the baked textures do not add more than 150KB of requests in total (target performance 90 or higher on mobile).

## First mate
Accepted all points. (Stand-in Sonnet reviewer.)

## Definition of done
- Screenshots at 1440×900 and 390×844 in `.firstmate/reports/t18-shots/`, covering:
  - spreads 1, 3 and 6
  - forward mid-turn at 50%
  - back mid-turn at 50%
  - reduced motion
  - no-JS (from the production build)

  Look at them and iterate until the book looks convincingly old.
- **Checks:**
  - The hyphen line-end check passes.
  - No console errors or 404s, and no overflow at 1440, 1024 or 390. CLS under 0.05.
  - Contrast sampled.
  - Lighthouse desktop and mobile: accessibility 100 and performance at least 90.
- **Build:** `npm run build` as the final step.
- **Commit** by exact paths with the message "values book v2: text-only manuscript, period type, stronger background".
- **Report:** write the STATUS to `.firstmate/reports/t18-values-book2.md`.

## Rules
- No push, merge or deploy.
- No protected files and no new npm dependencies.
- Use recommended defaults and fix minor issues yourself.
- Leave no background processes running.
