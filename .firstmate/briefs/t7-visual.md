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
Follow every numbered point below; they override the Spec where they conflict.
VERDICT: change (do a prep commit on fm/wrg-site before forking T7 and T8)
1. Ownership is split today and has to be fixed first. The values reveal lives in `reveals.js:76-90` (T7's file), and the values/sectors hidden states (`.js .rule`, `.js .value-no/.value-body`, `.sectors-progress*`, `.is-horizontal .sectors-track`) live in `motion.css` (T7's file). If T8 changes that markup, those elements stay at opacity 0 or get animated twice.
   Prep commit (first mate): move `values()` into a stub `src/js/values.js`, move those CSS rules into values.css/sectors.css, and wire `initValues()` into main.js next to `initSectors()`. After that, T8 never touches main.js.
2. `.js .media:not(.hero-media){clip-path:inset(0 0 100% 0)}` (motion.css) will hide T8's ring and accordion images. Scope it in the prep commit (e.g. `:not(.panel-media):not([data-own-reveal])`), or T7 must not broaden it.
3. Merge hygiene: no reformatting of index.html or CSS (no prettier, no reindent). Keep the lines `<section id="values"…>`, `<section id="sectors"…>` and their closing `</section>` byte-identical. Put band markup in its own lines. Add new imports and init calls to main.js only after the magnet lines.
4. Contracts with T8 (put them in both briefs): the cursor reads `[data-cursor="View|Drag"]`, so T8 sets the attributes and T7 renders the cursor. Section labels use one shared class (`.sec-label`). `smooth.js` keeps exporting `lenis` and `reduced` unchanged, because sectors.js imports them.
5. Aurora: use radial-gradient blobs (CSS or canvas `createRadialGradient`) with no blur at all. That's cheaper than pre-blurred elements and looks the same. Mobile gets 2 blobs. Pause with `document.hidden` and IntersectionObserver.
6. Hero arch on scroll: animate `clip-path: inset(... round R R 0 0)` plus `scale`. Never `border-radius` or `width`. The hero image is the desktop LCP, so its first paint must not wait for SplitText.
7. Char reveals: use SplitText with `aria:'auto'`, or `aria-label` on the parent and `aria-hidden` on the chars. On the hero H1 keep the line reveal (no per-char split) to protect LCP and TBT. Call `revert()` after the reveal finishes.
8. Shimmer: animating `background-position` repaints every frame. Fine on 3–5 large words, but keep the gradient's darkest stop at `--gold-deep #7A5C26` and use it only on large text, for legibility.
9. Restraint, in priority order: aurora, char reveals, arch images, band, then the cursor last and optional. Keep the native cursor (no `cursor:none`); the ring follows it as an ornament. The band is `aria-hidden` and appears once on the page, not between every section.
10. Contour SVG: draw it in once (stroke-dashoffset), then translate only. No per-frame dash animation, and at most ~40 paths.
11. Done also needs: the T6 deep-link and nav-click checks, nav hide/show not covering focused elements, and reduced-motion showing a static band, with no cursor and no aurora motion.

## First mate
Accepted all points. Prep commit done by first mate on fm/wrg-site before forking: values motion moved to `src/js/values.js` (initValues wired in main.js after initReveals); values/sectors hidden states + sectors progress CSS moved from motion.css into values.css / sectors.css; reveals.js `frames()` now skips `#values` and `#sectors` media. Therefore: T8 does NOT edit `src/main.js`, `reveals.js` or `motion.css`; T7 does NOT edit `values.js`, `values.css`, `sectors.js`, `sectors.css`. Both: run `npm ci` in your worktree first (never `npm install <pkg>`). Custom cursor: keep native cursor visible; the custom ring is an enhancement layered on top, lowest priority.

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
