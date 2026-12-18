# T18 STATUS: DONE

`#values` is now a text-only, aged illuminated manuscript. Branch fm/wrg-site, no push. `npm run build` was the final step and passed.

## Changes
- Photos removed: 12 value image files `git rm`'d, plate markup and CSS removed, CREDITS rows deleted. `images.json` had no entries for them. The only image left in the section is the skyline.
- Left page: "Value I of VI" in vermilion small caps, a baked-in SVG illuminated initial (gold leaf on lapis and vermilion, vine flourishes), the title in IM Fell English SC, an ornamental rule, the roman folio, a ruled border with corner flourishes. Right page: running head, ornament, description with a rubricated versal (inline `::first-letter`, no float), a line-filler flourish, and a folio. The text block is vertically centred.
- Type: IM Fell English roman and italic plus IM Fell English SC, Latin subsets in `src/assets/fonts/`, 101KB total (38+32+31). Only the roman is preloaded. A size-adjusted Georgia fallback is set. The rest of the site is unchanged. Description text is `max(17px, 1.62em)` on desktop and 1.0625rem on mobile.
- No hyphenation: `hyphens: none` on `.book`, `manual` on text, no `overflow-wrap:anywhere`, `text-align:left`, `text-wrap: pretty`. The last two words and the filler are kept together so there is no lone-word last line.
- Realism: a baked 512px parchment WebP (12KB: laid lines, fibres, foxing, tide marks), a baked leather tile (3KB), toasted edges, per-page stains and smudges, iron-gall ink with a faint bleed, a deeper gutter, a layered grubby page block, a worn leather cover with rubbed corners and gilt tooled lines, and the ribbon. No live filters.
- Background: skyline opacity .36 with multiply and the mask kept, plus a static cream veil behind the heading.
- Engine: turn, arrows, keys, swipe, corner peel, reduced-motion fade and no-JS stack all kept. Mobile is now 12 leaves (title page, then description) with a spread-aware index. The live region says "Value N of 6: Title, title page/description". Arrow labels switch between page and spread. Resizing across the breakpoint maps the index.

## Checks (production build, headless, port 5183)
- Range-based line-end check on every page at 1440, 1024 and 390 (6, 6 and 12 pages, 153 lines): PASS, no trailing hyphen and no mid-word break. No overflow and no clipped text. scrollWidth equals the viewport. No console errors or 404s.
- CLS 0.0002. Lighthouse desktop: performance 0.99, accessibility 1. Mobile: performance 0.98, accessibility 1.
- Texture requests: 15KB. Fonts: 101KB, of which 38KB is preloaded.
- Contrast: heading 14.4:1 on the veil. Body ink on the darkest 2% of sampled parchment is 4.6:1, and on typical parchment about 9:1. The kicker, running head and folio were darkened (rubric kicker now #6a150b) after the first sample showed 3.3:1.
- Screenshots in `.firstmate/reports/t18-shots/`: values 1, 3 and 6 at 1440 (spread) and 390 (title and description); forward and back turn at 50% at both sizes; reduced motion; no-JS (from the build).

## Notes
- The italic face is only used for the running head. It could be dropped to save 32KB.
- A Vite preview from another session was already on port 5199, so I used `--bypass-lock` on 5183. I did not touch 5199 and nothing of mine is left running.
- Lighthouse was installed in the scratchpad only. `package.json` is unchanged.
