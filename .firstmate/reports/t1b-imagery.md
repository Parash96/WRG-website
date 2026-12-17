STATUS: done

## What changed (all committed on fm/wrg-site: "add imagery, logo svg, credits")
- `src/assets/wrg-mark.svg`: mark only. Ids: `sun` (circle, masked by `peak-1` / `peak-2` inside `#wrg-peaks-mask`), `shard-1`, `shard-2`. Real transparency, no white fills. Animate by moving or scaling `sun`, drawing the shards, or morphing the mask polygons.
- `src/assets/wrg-logo.svg`: mark (`#mark` group, same ids) plus `<text>` wordmark (`#word-white` #9C9C9C, `#word-rock-group` #C8A05A, fixed width via textLength).
- `.firstmate/reports/t1b-logo-compare.png`: original on the left, SVG on the right.
- `public/img/`: 12 Unsplash stock images, 3 profile images, 2 profile insets, 16 logos in `logos/`. Stock and profile images are WebP at two widths. The hero also has an AVIF.
- `src/assets/images.json`: every requested slot, each with src, srcset, width, height, alt and credit. It also has `logos[]` with native width and height, and the extra slots `sector-energy-inset` and `sector-energy-inset-2`.
- `CREDITS.md`.

## Slot sources
- Stock (Unsplash, free licence, none premium or Unsplash+): hero, contact, sector-energy, sector-engineering, sector-manufacturing, sector-distribution, sector-trading, sector-healthcare, sector-automobile, partner-sph (lab), partner-apd (newspapers), partner-carnival (hotel lounge).
- Profile images: `about` (Swayambhu stupa, 1419px source, portrait), `values` (Kathmandu temple roofs, from the 3000px source), `sector-representation` (city skyline, 2200px source). Insets: `sector-energy-inset` is p08_0 (a powerhouse cavern, not construction), 480px. `sector-energy-inset-2` is p07_1 (a substation), 342px.
- I didn't use the small p11 to p16 shots. They are 430 to 946px and the 1.5x rule rules them out.

## For T2 / T3
- Wordmark: an SVG loaded through `<img>` falls back to Eurostile, Orbitron, Montserrat or Arial, and the real font won't load. Inline the SVG to get the page font. The mark is exact either way.
- The profile's logo has a faint gloss highlight at the top of the sun. I left it out on purpose, so the mark is flat gold.
- Logos are transparent PNGs, trimmed, at native size. Cap display height at the `height` in images.json (METTA 179, KEC 98, ZTE 41, and so on). For greyscale use CSS `filter: grayscale(1)` with reduced opacity.
- Unusually small logos: Huaxin Cement is 28px tall (its text is tiny), Huawei is 76px, PowerChina is 77px. Keep them modest in the marquee.
- `sector-representation` is an unnamed city skyline. It looks like Chicago, so don't caption it as Nepal.
- `sector-trading` and `partner-carnival` are interior renders. They are calm and on-palette, but they are not photographs.
- Spirits and tobacco images and logos are excluded. p09_0 (bottles) and the p12 product photos are not used.
- Full-bleed sizes: hero 167KB, contact 42KB, values 351KB. Sector images are 76 to 196KB at 1600px.
- Permission to show third-party logos is still open. CREDITS.md says so.

## Verified
- Rendered the SVGs in headless Chrome and compared them side by side with p01_2_Im3.png. The mark matches, and the wordmark is slightly lighter than the original (the font is the fallback).
- Opened every stock image on contact sheets, and the profile images and logos on sheets over ivory, before accepting them.
- images.json parses and has every required slot. All 49 referenced paths exist on disk.
- `git status --porcelain source/` is empty. Only copies in the scratch dir were processed.
- Committed with exact paths only. T1a's files and `.firstmate/vault/` were not touched.

## Open
- Confirm permission to display the principals' logos before any publish.
