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
Follow every numbered point below; they override the Spec where they conflict.
VERDICT: change
1. Commits: stage only your own paths, using `git commit -m "add imagery, logo svg, credits" -- public/img src/assets CREDITS.md`. Never `git add -A` or `git add .`: that would sweep in T1a's half-written scaffold and the untracked `.firstmate/vault/`. If `.git/index.lock` exists, wait and retry.
2. Protecting source/profile/: `sips -s/-Z/-c` edits files IN PLACE. Copy each file to scratch before any sips or sharp step, and never name a source file as the output. Definition of done must include: `git status --porcelain source/` is empty.
3. sharp: run `cd <scratch>/img-tools && npm init -y && npm i sharp`, and run scripts from there with absolute paths. Never run npm inside the project, because T1a owns package.json at the same moment.
4. Unsplash without a browser: `curl 'https://unsplash.com/napi/search/photos?query=...&orientation=landscape&per_page=30'` works (returns 200). From the JSON take `urls.raw`, `width`, `user.name` and `links.html`. Reject anything with `premium:true` or hosted on `plus.unsplash.com`: that is Unsplash+, which the free licence doesn't cover. Open every download with Read and look at it before you accept it. Never guess photo IDs.
5. The profile images are small: the p07 hydro shots are 342–360px, construction is 480px, and p11–p16 are 430–946px. Only p18_0 (3000px), p01_0 (2200px) and p01_1 (1419px) can fill large frames. Rule: the source must be at least 1.5× the display width, because frames scale to 1.18. So raise stock to about 10–12 images, since about 15 slots need imagery. Use small profile shots only as secondary/inset images or not at all.
6. Partner slots: sph = lab/clinical stock (no pill or bottle glamour), apd = newsroom or press stock, carnival = hospitality or skyline stock. Don't use third-party logos as card images.
7. Logo files are 94–190px wide, so don't upscale them. Export lossless WebP or PNG and record their native height in images.json so T2 can cap the display height. Skip any logo that is blurry or still has a matte.
8. Wordmark: an SVG loaded through `<img>` can't use page fonts. Use a common font stack and say in your report that T2 should inline the SVG to get the real font. Spend your fidelity effort on the mark. Render to compare with qlmanage or headless Chrome (installed).
9. Scope: timebox the logos to the best 12–16.

## First mate
Accepted all points. Rulings: (a) `--gold-deep` token is darkened to **#7A5C26** project-wide (crew.md updated); (b) the headline numbers row drops "NPR 7B Highland revenue" — use four figures: 40 years · 8+ sectors · USD 600M · 106 MW (labelled "across three hydropower projects"); Highland revenue may appear once, quietly, inside the Manufacturing panel; (c) commits: stage exact paths only, `git commit -- <paths>`, never add .firstmate/vault.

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
