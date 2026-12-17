# T7 — Visual upgrade + richer motion, global (crewmate, skilled, sonnet)

## Captain's intent
"use more animations in text, images and background as well … Also the website looks plain. Change it so it looks attractive to the end user." Light background stays; classy, not gimmicky.

## Spec
Implement `.firstmate/context/design-v2.md` (read it first; it is the shared design direction) for everything **except** the `#values` and `#sectors` sections (another crewmate, T8, owns those in parallel on a separate branch).
You own: nav, intro, `#hero`, `#about`, `#partnerships`, `#contact`, footer, the new kinetic type band(s), the global background (aurora, contours, grain, section tone seams), the custom cursor, scroll-progress hairline, shimmer text utility, the generic char/line reveal utility (export it from `src/js/reveals.js` so T8 can call `revealChars(el)` / `revealLines(el)` — document the API in your report), image arch/hover styles as reusable classes (`.arch`, `.media--hover`) for T8 to use.
Files you may edit: `index.html` (only outside `<section id="values">` and `<section id="sectors">`), `src/styles/*.css` except `values.css` and `sectors.css`, `src/js/*.js` except `sectors.js` and a new `values.js`, `src/main.js` (add your imports; don't touch the sectors/values init lines).
Use skills: design-taste-frontend, ui-ux-pro-max (GSAP presets), frontend-design. Use GSAP + ScrollTrigger + Lenis (+ `gsap/SplitText`, already used). No new deps.

## Context
- `.firstmate/crew.md` (quality bar, decisions), `.firstmate/context/motion-catalog.md` (reference params), `.firstmate/reports/t3-motion.md`, `t5-fixes.md`, `t6-trim.md` (current state + perf lessons: no animated filter/blend/backdrop on scroll; sticky runway for sectors).
- You are working in your own git worktree/branch; first mate merges into `fm/wrg-site`.

## Assistant's advice
(filled after review)

## Definition of done
- `npm run build` passes; no console errors/warnings; no 404s.
- Playwright (channel:'chrome', headed if possible): 1440 + 390 screenshots of hero (t=0.3s, 1.2s, after scroll 50%), about, partnerships, contact, band; reduced-motion + no-JS full pages → `.firstmate/reports/t7-shots/`. You looked at them and the page is clearly richer and more attractive than `.firstmate/reports/t6-shots/` while still calm.
- Frame timing during scripted scroll at 1440: p95 ≤ 20ms (report p50/p95); scroll CLS < 0.05 (reuse scratch t4/cls2.mjs approach); no horizontal overflow at 1440/1024/390.
- Lighthouse desktop + mobile: a11y 100, perf ≥ 90 (report).
- Commit on your branch with exact paths: "visual v2: aurora, contours, char reveals, arch images, kinetic band, cursor".

## Rules
- Do not merge, push, publish, or delete anything outside your worktree/scratch.
- Never edit protected files (.firstmate/crew.md, package.json, package-lock.json, README.md, source/). No new deps.
- Ports 5173/5192/5193 belong to other projects, 5199 is the captain's preview — use 5197 and kill only your PID.
- Do not ask the captain; if blocked, return BLOCKED: <decision, options, recommendation>.
- End with STATUS block; write it to .firstmate/reports/t7-visual.md too (in your worktree). Leave no background processes.
