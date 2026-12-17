# T14: Hero v4 with a vertical curved picture column and falling "WRG" letters (crewmate, skilled, sonnet)

## Captain's intent
"For the hero page take this reference https://eugenetkv.com/ and use its vertical scrolling animation. Put relevant pictures in the animation and the pictures should move from top to bottom of the hero page automatically. And use this reference https://theothersideoftruth.com/ where text (WRG) is filling the entire screen and it falls from above and stays on the background. The info currently on the hero page stating forty years of building nepals future and the description below it remains on the left side of the screen. The pictures from middle to the right side and WRG on the background. Make sure the color matches the theme of the website."

## The references
The first mate captured both headless. Frames are in /private/tmp/claude-501/s/805779937403/scratchpad/ref2/. See eug-t9000.png, tot-t1200.png and the two *-sheet.jpg files. Look at them before you build.
- **eugenetkv.com hero**
  - A vertical stack of large picture cards sits in the centre. It is curved like a drum around the horizontal axis. The centre card faces the viewer flat. Cards above and below tilt away (rotateX) and foreshorten into trapezoids.
  - The stack moves vertically.
  - Thin corner brackets frame the centre card. Small mono labels sit beside the frame.
  - Huge horizontal text runs behind the stack. Faint drifting dust particles float over everything.
- **theothersideoftruth.com hero**
  - Giant sans letters fill the whole screen. They fall from above, tumble, and land piled at the bottom at different angles, partly overlapping and cut off by the bottom edge.
  - The letters are the same colour as the bottom of the background gradient, so they read as part of the ground.
  - After landing they stay put as the background.

## Spec (WRG)
Work in /Users/parash/orca/workspaces/parash/krill (branch `fm/wrg-site`). Rebuild `#hero` only. Keep the nav, the intro overlay and everything below the hero untouched, including the drum right after the hero.
- **Left column (unchanged content).** Eyebrow "Kathmandu, Nepal", the H1 "Forty years / of building / *Nepal's future.*" and the lede paragraph stay on the left with their current line-mask entrance. The scroll cue may stay too. Keep AA contrast against the new background, and check it by pixel sampling.
- **Middle to right: an auto-moving vertical curved picture column**
  - Use WRG photos: hero Himalaya, values temple, stupa, energy dam, engineering bridge, manufacturing, healthcare, trading interior and contact Himalaya. Take the smallest variants that look sharp at about 420–520px card width. Use full colour with rounded 10–14px corners and a thin ivory border.
  - Cards sit on a drum that rotates around the X axis, seen through perspective. The centre card is flat and cards curve away above and below.
  - It moves **top → bottom automatically and continuously**, as an infinite loop. Speed is slow and calm, about one card every 3–4s. Scroll velocity may nudge the speed briefly.
  - Pointer over the hero slightly tilts the column (±3deg, lerped).
  - Thin deep-gold corner brackets frame the centre slot. Beside the frame is a small caps label naming what the current centre picture shows, using the existing sector names only: "Energy & Hydropower", "Engineering & Construction", "Healthcare", "Kathmandu", and so on. The label crossfades as cards pass.
  - The column spans roughly 45%–90% of the viewport width on desktop. Fade it with a mask at the top and bottom edges.
- **Background: giant "WRG" letters falling and settling**
  - Three letters, W, R and G, in a heavy sans (Manrope 800, or 600 if that's the heaviest installed weight; check `@fontsource/manrope` weights, no new deps). They are sized so together they fill the full viewport width, each letter about 60–75vh tall.
  - On load, after the intro hand-off or immediately on repeat visits, the letters drop from above the viewport one after another. Each falls with gravity-like acceleration, lands with a small bounce, and settles at a slight random rotation (−14° to +12°), partly overlapping and cut off at the bottom.
  - Use GSAP (custom ease or a tiny hand-rolled 2D settle). No physics library.
  - They then **stay as the background**. A very subtle idle sway (≤1°, ~8s) or a slight pointer nudge is allowed.
  - **Colour matches the theme.** The hero background is a vertical gradient from ivory #F6F3EC at the top to champagne #EFE6D6 or limestone #E7E1D5 at the bottom. The letters are a tone like `#E4D7BE` (or a gold-tinted champagne) that blends with the bottom of the gradient, just like the reference. They are clearly visible but sit behind the content and never compete with the text.
  - Optional: a faint gold-dust particle layer like eugenetkv's dust (≤30 particles, canvas, DPR ≤ 1.5, paused off-screen). The existing aurora/contours in the hero may be removed if they clash.
- **Remove** the arch image from the hero, along with its scroll-open logic and anything hero-only that is no longer used. Keep the hero image preload only if a hero card still uses that image as the first eager image; otherwise drop the preload. The H1 text should be the LCP.
- **Mobile (≤820px)**
  - The left content stacks first.
  - The picture column becomes a shorter curved column below the text, auto-moving downward, or a narrow column on the right behind a veil. Pick whichever keeps the text readable.
  - The WRG letters still fill the screen and fall.
- **Reduced motion:** the letters are already settled with no fall, the column is static with the centre card framed, and all text is visible.
- **No JS:** the same static settled composition.
- **Cursor:** the WRG logo cursor exists already (cursor.js). Set `data-cursor="View"` on the picture column only if cards are interactive. They aren't, so set no label.
- **Performance**
  - Transform and opacity only. No animated filter or backdrop.
  - One ticker, paused when the hero is off-screen or the tab is hidden.
  - Letters are DOM text (or SVG), so they need no images.
  - Column card images: the first visible ones load eagerly at low priority, the rest lazily.

## Context
- `.firstmate/crew.md` (palette, quality bar) and `.firstmate/context/design-v2.md`.
- The latest reports are `.firstmate/reports/t13-integrate.md` (perf lessons, shared ticker) and `t12-cursor-bg.md`.
- Use the skills design-taste-frontend and ui-ux-pro-max.
- Playwright is at /private/tmp/claude-501/s/805779937403/scratchpad/t3/node_modules (channel:'chrome'). Scratch: /private/tmp/claude-501/s/805779937403/scratchpad/t14. Use port 5187.
- **HEADLESS ONLY.** Never open a visible browser window and never run `open <url>`. This is the captain's standing order.
- Never kill port 5199 (the captain's preview serves dist/), 5173, 5192 or 5193. Rebuild dist/ only as your final step.

## Assistant's advice
Follow every point below; they override the Spec where they conflict.
VERDICT: change (small; recommended defaults are chosen below, so nothing needs asking)
1. LCP trap: three DOM text letters at 60–75vh are by far the largest text blocks, so they become the LCP element. They paint only after they fall, which is after the intro. Default: render W, R and G as **SVG `<path>` outlines**. Extract them once in scratch from `@fontsource/manrope` 800 using opentype.js installed in scratch (not a project dep), and inline them `aria-hidden`. Then there's no font download or swap mid-fall, they aren't an LCP candidate, the H1 stays the LCP, and they render crisply at any size.
2. Rest poses: hand-tune fixed final x/y/rotation per breakpoint (1440, 1024, 390), within the −14° to +12° range. Don't randomise at runtime: random poses make screenshots and QA unstable and can land a letter awkwardly behind the H1. The fall is a GSAP timeline per letter: y from −120vh with `power2.in`, then a short `power1.out` bounce and settle (≤ 6% of height), staggered ~.18s.
3. No-flash and no-JS: the CSS default is the settled pose. JS sets the "above viewport" start only under `.js`, and the head script already omits `.js` under reduced motion, so reduced-motion and no-JS users get the settled composition for free.
4. Contrast: letters at about #E4D7BE behind the left column lower contrast. Graphite on it is ~5:1, which is OK. Deep-gold #7A5C26 drops to about 4.4:1, which is fine only for the large italic H1 line, not for a small gold eyebrow or labels. Pixel-sample the eyebrow, lede and label over the darkest letter overlap. If any part fails, add a soft local ivory veil behind the text column.
5. Column construction: reuse the T11 drum maths turned 90°. Keep one `offset` value that advances by dt. Each card's angle is `((i·step + offset) mod 360) − 180`, placed with `rotateX(θ) translateZ(R)` inside a container pushed back by `translateZ(-R)` so the centre card is flat at z≈0. Hide cards past ±80° with opacity (no `backface` mirroring). Check the sign of the motion: in the 4s screenshot, cards must have moved **down**.
6. Images: use the full-colour files, not `public/img/wall/*` (those are muted, except `*-c`). Cards are 420–520px wide, so use the existing 800w sector/partner webps, `hero-1200.webp`, `values-1200.webp`, and the stupa from `drum/d13-about.webp` only if it's ≥ 480w. Otherwise skip the stupa. Default labels: sector names; "Kathmandu" for the temple and stupa; "Himalaya" for hero and contact.
7. Clip the hero with `overflow:clip`, since the letters are cut off at the bottom and sides. Mobile default: the left content first, then a shorter curved column below it (better for readability). Size the letters with `min(vw-based, vh-based)` so W, R and G span 390px wide without overflow.
8. Skip the optional dust (default). The site already has gold dust in Values and an aurora; the hero background stays a static ivory→champagne gradient. Remove hero-only aurora/contour hooks if they clash.
9. Taste note for the first mate: the hero column is a 3D picture loop immediately above the drum, another 3D picture loop with the same photos. Keep the column slow (one card every 3–4s, as briefed) and pause the column once the drum is ≥ 50% in view, so they never both move in one viewport.
10. Done is otherwise fine. Also verify: with the logo cursor over the hero, letters and cards never set a misleading `[data-cursor]`; the drum's IntersectionObserver gating still works with the new hero height; and screenshots are headless only.

## First mate
Accepted all points (captain: recommended defaults, resolve minor issues).

## Definition of done
- Screenshots at 1440×900 and 390×844, saved to `.firstmate/reports/t14-shots/`:
  - hero at t = 0.3s, 0.9s and 1.6s (letters mid-fall)
  - settled hero
  - the column after 4s (cards moved down)
  - reduced-motion and no-JS
  
  Compare them with the reference frames and iterate until both effects clearly read and the palette matches the site.
- `npm run build` passes, with no console errors or 404s.
- No horizontal overflow at 1440, 1024 or 390. CLS < 0.05.
- Lighthouse desktop and mobile: a11y 100, perf ≥ 90 (report before → after).
- Chrome-trace main-thread time per frame on the hero (headless): report p50/p95 and keep it at or below the T13 values.
- Deep links and nav clicks still land at 72px. `git status --porcelain source/` is empty.
- Commit by exact paths: "hero v4: vertical curved picture column + falling WRG letters".

## Rules
- No merge, push or publish.
- No protected files and no new deps.
- Don't ask the captain. If blocked, report BLOCKED.
- Write your STATUS block to `.firstmate/reports/t14-hero.md`.
- Leave no background processes running.
