# T1b — Imagery + logo (crewmate, skilled, sonnet)

## Captain's intent
Classy, light, animated one-page site for White Rock Group (Nepali conglomerate, 40 years; hydropower, construction, manufacturing, distribution, trading, healthcare, automobile). Effects on pictures need good, large imagery. Captain chose: "profile images where resolution allows + licensed stock for large hero/parallax slots". Spirits/tobacco: no product glamour shots.

## Spec
Working in /Users/parash/orca/workspaces/parash/krill (branch `fm/wrg-site`). Write ONLY to `public/img/`, `src/assets/`, `CREDITS.md`, and your report.

1. **Logo as SVG** → `src/assets/wrg-mark.svg` (mark only) and `src/assets/wrg-logo.svg` (mark + wordmark). Source: `source/profile/p01_2_Im3.png` (gold circle "sun" with white mountain peaks cutting out of its lower part; wordmark "WHITE" in grey #9C9C9C-ish and "ROCK GROUP" in gold, wide geometric sans). Hand-author clean paths: circle + mountain cut-outs as separate `<path>`s with ids (`sun`, `peak-1`, `peak-2`…) so they can be animated (sun rising, stroke draw-on). Wordmark: use `<text>` with a wide geometric font fallback AND a path-free approach is fine; match colours (gold #C8A05A). View your SVG rendered (e.g. convert to PNG with `qlmanage -t -s 800 -o <scratch> file.svg` or a headless browser) and compare side by side with the PNG; iterate until the mark is a faithful match.
2. **Profile images** → pick usable ones from `source/profile/` (see contact sheets `.firstmate/context/profile-images-sheet0.jpg`, `sheet1.jpg`): hydro plant/powerhouse (p07_*), construction (p08_0_Im23), Kathmandu temple roofs (p18_0_Im68, 3000px), Swayambhu stupa (p01_1_Im2), city (p01_0_Im1), interiors (p11_1/p11_2), medtech equipment (p13_2_Im54, p14_*), Kaili vehicles (p16_1, p16_2), skincare (p12_2/p12_3), Kilometer fashion (p11_4). Also principal/partner logos for a greyscale marquee: p06_* (Huawei, PowerChina, ZTE, Harbin Electric, Huaxin Cement, KEC, Andritz Hydro, CISPDR, METTA, and the UWE logo), p12_* brand logos, p14_0 WRG Medtech, p15_* (SWS, MinFound, Jinshan, Comen, Gient), p13 (APD, SPH), p16_0 Kaili. Logos: trim whitespace/grey matte where possible, export as transparent PNG or WebP into `public/img/logos/` with clean kebab names.
3. **Stock imagery** from Unsplash (free Unsplash License) for large slots, 6–8 images, landscape ≥2400px wide, light/airy/warm tones that sit well on ivory: Himalaya ridge in soft morning light (hero), Kathmandu valley/temples, hydropower dam or river gorge, a turbine/powerhouse interior, construction/infrastructure (bridge/tunnel), a calm Nepal landscape for the contact section. Prefer photos with lots of sky/negative space. Use direct `https://images.unsplash.com/photo-...?w=2400&q=80&fm=jpg` URLs from real Unsplash photo pages you have verified exist; record photographer + page URL.
4. **Optimise**: every image → WebP (q≈78) at 2 widths (e.g. 2400 & 1200 for full-bleed; 1200 & 600 for cards), plus AVIF for the hero if tooling allows. Use `npx sharp-cli` or a small node script using `sharp` run from the scratch dir (do not add sharp to the project's package.json). Keep each full-bleed file ≲ 350KB.
5. **Manifest**: `src/assets/images.json` mapping semantic slot names (`hero`, `about`, `values`, `sector-representation`, `sector-energy`, `sector-engineering`, `sector-manufacturing`, `sector-distribution`, `sector-trading`, `sector-healthcare`, `sector-automobile`, `partner-sph`, `partner-apd`, `partner-carnival`, `contact`, plus `logos: [...]`) → `{ src, srcset, width, height, alt, credit? }`. Alt text descriptive and plain. For `sector-manufacturing` use a facility/industrial image, NOT bottles; for trading use interiors/lighting.
6. `CREDITS.md`: each stock image: slot, photographer, Unsplash URL, licence; note profile images are © White Rock Group.

## Context
- Crew file: .firstmate/crew.md (palette, quality bar). Plan: `.lavish/wrg-plan.html`.
- A parallel crewmate is scaffolding Vite (package.json, index.html, src/main.js, src/styles, src/js). Don't touch those.
- `source/profile/` is protected: read and copy out only, never modify.

## Assistant's advice
(filled after review)

## Definition of done
- Both SVGs exist and visually match the original (include a side-by-side PNG in your report path `.firstmate/reports/t1b-logo-compare.png`).
- `public/img/` has optimised files for every manifest slot; `images.json` is valid JSON with real paths that exist.
- `CREDITS.md` complete; no image is a liquor/tobacco product shot.
- Commit on `fm/wrg-site`: "add imagery, logo svg, credits".

## Rules
- Do not merge, push, publish, or delete anything outside this worktree/scratch (scratch: /private/tmp/claude-501/s/805779937403/scratchpad).
- Never edit, move or delete protected files (.firstmate/crew.md lists them).
- Do not ask the captain; if blocked, return BLOCKED: <decision, options, recommendation>.
- End with: STATUS (done|blocked|failed), what changed, how you verified, anything open. Write it to .firstmate/reports/t1b-imagery.md too.
