# T10: Hero rebuilt in the style of doubletakeideas.com (crewmate, skilled, sonnet)

## Captain's intent
"make the hero page like this reference https://doubletakeideas.com/". This adapts the reference's hero **style and motion** to WRG's content, palette and fonts. It is not a copy of their brand, text or assets.

## What the reference hero does (first mate captured it in Chrome; screenshots in /private/tmp/claude-501/s/805779937403/scratchpad/dt/ — t300.png, t6000.png, scroll1.png)
- **A full-viewport tilted 3D wall of rounded image tiles** behind the text.
  - The container is `position:absolute; left:50%; top:50%; height:190vh; transform: translate(-50%,-50%) perspective(1600px) rotateX(26deg) rotateZ(-13deg)`.
  - Inside are about 7 vertical columns (`flex-col gap 16–20px`). Each column loops vertically with a CSS `marquee-y` keyframe (translateY 0 → -50%, content duplicated). Columns alternate direction (`reverse`), and each has its own duration (`--dur` 48s, 56s, 70s, 88s, 106s…).
  - Tiles are landscape cards with about 18–22px radius.
  - The photos are muted with a **static** filter. Its light-theme value is `grayscale(1) sepia(.1) contrast(.42) brightness(1.5)`.
  - A few tiles are **colour glows** (soft radial gradients: lilac, yellow) instead of photos. One or two photos show in full colour.
  - A soft ivory gradient fades the wall out toward the left (behind the headline) and at the bottom.
  - There is a faint animated grain.
- **The headline** has three lines at `clamp(3.1rem, 9.2vw, 10.4rem)`, leading .84:
  - line 1: bold sans, tracking -0.055em
  - line 2: serif *italic*, tracking -0.03em
  - line 3: serif upright
  - Each line is an `overflow:hidden` mask. Its inner span animates `translateY(108%) rotate(3deg) → 0` over 1.25s, `cubic-bezier(.16,1,.3,1)` (ease-expo), staggered .09s.
  - The last word has a **"ghost word"**: a duplicate (`::before content: attr(data-text)`) in the accent colour, offset behind the real word. It slides out and back, a "double-take".
- **The rest of the hero:**
  - A small monospace meta line top-left ("ISSUE NO. 019 ● UPDATED TODAY", with a pulsing dot).
  - A short lede.
  - Two pill CTAs: one filled in the accent colour, one outlined with an arrow.
  - Three stats bottom-right: big serif numerals with monospace caps labels and a count-up.
  - Other elements rise in with `dt-intro-rise` (opacity + translateY 24px, 1s expo).

## Spec: WRG version
In /Users/parash/orca/workspaces/parash/krill (branch `fm/wrg-site`). Replace the current `#hero` (arch image, contours) with this layout. Keep the nav, the intro overlay and everything below the hero.

**Wall**
- 7 columns on desktop, 4 at ≤820px.
- Tiles use WRG's own images from `public/img/` (smallest widths: about, values, contact, sector-energy, engineering, manufacturing, distribution, trading, healthcare, partner-sph, partner-apd, partner-carnival, hero), repeated as needed. Each image file is used in at most 3 tiles.
- Apply a warm static filter close to the reference's light-theme value, e.g. `grayscale(1) sepia(.35) contrast(.5) brightness(1.4)`, tuned so it reads warm ivory and gold, not grey.
- 3–4 **glow tiles** with WRG colours: logo gold #C8A05A, champagne #EFE6D6, rose-sand, a pale Himalayan sky blue. Use radial gradients only.
- 1–2 tiles in full colour, e.g. the Himalaya hero photo. Optionally one tile slowly cross-fades from muted to colour every ~8s, using opacity of a stacked copy, never an animated filter.
- Same 3D container transform values as the reference.
- Pointer parallax on fine pointers: `--rx/--ry` ±2deg, lerped.
- An ivory fade mask on the left and bottom.
- The faint grain overlay stays.

**Headline**
- "Forty years" in Manrope 600, tight tracking.
- "*of building*" in Cormorant Garamond italic.
- "Nepal's future." in Cormorant upright.
- The ghost word on "future." uses deep gold (#7A5C26). It does one double-take after the entrance (offset about 0.06em x / 0.04em y, then settles), and again on hover.

**Other hero content**
- **Meta line:** `KATHMANDU, NEPAL ● FORTY YEARS OF ENTERPRISE`, in a system monospace stack (`ui-monospace, SFMono-Regular, Menlo, monospace`; no new fonts) with a pulsing gold dot.
- **Lede:** the current hero lede text.
- **CTAs:**
  - "Explore our sectors ↓" → `#sectors`: pill filled with logo gold, ink text.
  - "Get in touch →" → `#contact`: outlined pill.
- **Stats bottom-right:** `40` Years of legacy · `8+` Sectors · `106 MW` Hydropower. Cormorant numerals with mono caps labels, counting up after the entrance. Move these out of the About section: delete the About numbers row so the stats aren't duplicated. USD 600M already appears in the Representation sector card.

**Motion and behaviour**
- On scroll, the hero copy drifts up and fades slightly, and the wall scales about 1.05 with a slight extra rotateX.
- Use transforms and opacity only.
- With reduced motion, the wall is static and all text is visible.
- With no JS, everything is visible, because the wall uses CSS animations.

**Performance**
- The H1 text becomes the LCP. Remove the old hero image preload.
- Load tile images at the small widths, with `decoding="async"` and `fetchpriority="low"`. Only the tiles visible in the first viewport are eager; the rest are lazy.
- No animated `filter`, `backdrop-filter` or `mix-blend-mode`.
- Pause the column animations (`animation-play-state`) when the hero is off-screen.

**Cleanup**
- Remove now-unused hero CSS and JS: the arch scroll opening, the contours in the hero, the hero image entrance. Keep the contours in contact if they're used there.
- Update `hero.js`, `motion.css` and `layout.css` so nothing references removed elements.

## Context
- `.firstmate/crew.md`, `.firstmate/context/design-v2.md`, the T9 report `.firstmate/reports/t9-integrate.md` (current state and perf lessons).
- Use the skills design-taste-frontend and ui-ux-pro-max.
- Playwright is at /private/tmp/claude-501/s/805779937403/scratchpad/t3/node_modules (channel:'chrome'). Scratch: /private/tmp/claude-501/s/805779937403/scratchpad/t10. Use port 5194.
- Never kill 5199 (the captain's preview serves dist/) or 5173/5192/5193. Build into a scratch `--outDir` while working, and run `npm run build` into dist/ only as the final step.

## Assistant's advice
Follow every numbered point below; they override the Spec where they conflict.
VERDICT: change
1. Bake the filter into files, don't run it at runtime. Make muted tile variants with sharp in scratch (grayscale, sepia tint, contrast/brightness, ~640w, q≈70) → `public/img/tiles/*.webp`, each about 15–30KB. Benefits: no CSS `filter` at all, so nothing re-rasterises when the wall scales or tilts; smaller and lighter files than the 1200w originals; one decode each. The colour crossfade tile then stacks the muted file over the colour file and fades opacity. This is the single biggest perf and quality lever.
2. The tile count doesn't add up. 7 columns × ~8 tiles across 190vh needs ~56 slots (the loop duplicate doesn't count), but 13 files × 3 uses = 39. The reference itself is mostly **blank muted cards**. Fill with plain paper/limestone gradient tiles (CSS only), aim for ~35–40% photos, and state the rule as "at most 3 slots per file, excluding the loop duplicate".
3. Don't use `loading=lazy` inside the 3D wall. Lazy loading uses layout boxes, and tiles moved into view by the transform can load late or pop in. With baked ~20KB files, load all tiles eagerly with `fetchpriority="low"` and `decoding="async"`. Repeated URLs download once.
4. Seamless loop: `translateY(-50%)` only works if each half ends with the gap. Use `padding-bottom:<gap>` on each half (not `gap` between the halves), or there's a visible jump every cycle. Put `will-change:transform` on the 7 columns only, never on tiles.
5. LCP: the H1 lines start fully clipped (108% inside overflow:hidden), so LCP waits for the reveal. Drive the entrance from CSS keyframes started by a class the head script sets, not after module load or font promises. On desktop the intro still delays it: measure LCP with the intro and on a repeat visit.
6. Legibility: Lighthouse can't measure text over images, so "a11y 100" won't catch a real failure. Muted tiles are about #C8C8C0, where graphite text gets ~3:1. Make the left fade solid ivory (≥ .92) behind the H1, lede and CTAs, and the bottom fade solid behind the stats and mono labels. Check with a pixel sample on the screenshots, not just by eye.
7. Ghost word: a `::before{content:attr(data-text)}` is read by screen readers ("future. future."). Use a separate `<span class="ghost" aria-hidden="true">future.</span>`, positioned and animated with transform only.
8. Stats: keep the real final values in the text (no-JS shows 40 / 8+ / 106). Keep the 106 MW qualifier (label "MW across three hydro projects"), which the captain agreed earlier. Remove the old About `.num` hooks from reveals.js, so counters don't run twice or target missing nodes.
9. Overflow and mobile: a rotated 190vh wall overflows sideways, so clip it on `#hero` with `overflow:clip`. At 390, check that "Nepal's future." at 3.1rem fits inside the gutters. Use 4 columns on mobile with half the photos, and the reduced-motion `@media` must stop the keyframes without JS.
10. Pointer parallax: one `gsap.quickTo` on CSS vars of the wall's transform, fine pointer only, paused when the hero is off-screen (the same IntersectionObserver that sets `animation-play-state`).

## First mate
Accepted all points. Pre-baked tiles go in `public/img/wall/` (new files, committed). Sharp lives in scratch (/private/tmp/claude-501/s/805779937403/scratchpad/t1b may already have it under img-tools; else install in scratch).

## Definition of done
- **Screenshots** at 1440×900 and 390×844, side by side with the reference shots, saved to `.firstmate/reports/t10-shots/`:
  - hero at t=0.3s, 1.3s and 6s
  - after a 300px scroll
  - reduced motion and no-JS
  
  You have looked at them. The hero clearly reads as the reference's style in WRG's palette, and the text stays legible over the wall (contrast AA for the lede and labels).
- `npm run build` passes, with no console errors or 404s.
- Lighthouse desktop and mobile: a11y 100, perf ≥ 90, LCP ≤ 2.5s mobile. Report before → after.
- Scroll CLS < 0.05, frame p95 ≤ 20ms at 1440 during the hero and scroll, no horizontal overflow at 1440/1024/390.
- Deep links and nav clicks still land correctly.
- `git status --porcelain source/` is empty.
- Commit by exact paths: "hero v3: tilted drifting image wall, ghost-word headline, stats".

## Rules
- Do not merge, push, publish, or delete anything outside this worktree or scratch.
- Never edit protected files (.firstmate/crew.md, package.json, package-lock.json, README.md, source/). No new deps.
- Do not ask the captain. If blocked, return BLOCKED: <decision, options, recommendation>.
- End with your STATUS block, and also write it to .firstmate/reports/t10-hero.md. Leave no background processes of yours running.
