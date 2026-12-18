# T19 — Partnerships: 3D "WRG" centrepiece with partners in connected white clouds (crewmate, skilled, sonnet)

## Captain's intent (verbatim)
"In strategic section use a 3D text of WRG and connect the partnerships around the logo in separate white clouds. Keep the partner and relevant image inside it."

## Current state
`#partnerships` (index.html around line 538, `src/styles/partners.css`, ambient fragments in `src/js/ambient.js` around lines 76–100) has:
- the heading "04 — Partnerships" with "Strategic *partnerships*"
- three cards, each with an image, tag, name and text:
  1. **Healthcare:** Shanghai Pharmaceuticals (`partner-sph-*.webp`)
  2. **Media:** Asia Pacific Daily (`partner-apd-*.webp`)
  3. **Investment:** Carnival Group and Far East Credit Rating (`partner-carnival-*.webp`)
- ambient floating photo fragments

The partner facts come from the PDF and are already on the site. Keep the wording. Don't add dates or figures.

## Spec
1. **Centre: 3D "WRG" text.**
   - Large, heavy letterforms. Reuse the Manrope 800 outlines from the hero (`hero.css` / `index.html` inline SVG), or Cormorant if it suits better.
   - The 3D look comes from a real extrusion, with no WebGL and no new deps:
     - Stack 12–20 offset layers (DOM or SVG `<use>` copies) with `transform: translateZ(...)`, inside a `preserve-3d` container with perspective.
     - The front face is in a gold gradient (#C8A05A → #7A5C26). The sides are a darker bronze, and a soft cast shadow sits below.
   - Motion:
     - It idles with a slow gentle sway (about ±12° rotateY, ±5° rotateX).
     - It follows the pointer within a small range, lerped.
     - Scroll velocity adds a little.
   - Size: about 28–34vw wide on desktop, and it reads clearly as W R G.
   - A very faint gold halo or ring sits behind it.
2. **Around it: three separate white clouds, one per partnership.**
   - **Shape:** a real cloud silhouette: a soft, puffy, organic outline, made as an SVG path or overlapping rounded blobs. It is not a rounded rectangle.
   - **Colour:** white with a soft blue-grey and ivory underside shading and a soft drop shadow, so it looks like a white cloud on the ivory section.
   - **Contents:**
     - the partner's image, as a rounded or cloud-masked photo
     - the tag (Healthcare / Media / Investment)
     - the partner name
     - the one-line or short description, all legible
   - **Layout on desktop:**
     - The clouds sit around the logo, for example upper left, upper right and bottom centre, or left, right and bottom. Nothing overlaps the logo.
     - They gently float (a slow bob of ±6–10px with phase offsets, transform only).
   - **Connectors:**
     - Each cloud connects to the WRG logo with a gold connector line: an SVG curved path that draws in (stroke-dashoffset) on entry.
     - A small light pulse travels along each line from the logo to the cloud, in a slow loop.
     - The lines update with the cloud bob. Compute them in one ticker, or keep the bob small and bend the path ends to match.
   - **Hover and focus:** the cloud lifts slightly, its line brightens, and the logo turns a little toward that cloud.
   - **Entry:** the logo rises in, then the lines draw, then the clouds pop in with a soft scale-up and fade, staggered.
3. **Keep the section heading.** Remove the old card grid and the ambient photo fragments for `.partnerships` in `ambient.js` (keep the other sections' ambient layers). The section's background can keep a very soft sky gradient (ivory to a hint of pale blue) so the white clouds read.
4. **Mobile (≤820px):**
   - The 3D logo sits on top, smaller.
   - The clouds stack below it with a vertical gold connector running from the logo down through each cloud.
   - Everything stays readable, with body text at least 16px.
5. **Accessibility and fallbacks:**
   - Partners are a list (`ul`/`li`), each with a heading. The images have alt text.
   - The 3D logo layers are `aria-hidden`, with one visually hidden "White Rock Group" label.
   - Text contrast is AA on the white cloud (sample it).
   - **Reduced motion:** a static 3D logo at a slight angle, static clouds and drawn lines.
   - **No JS:** the static layout, fully readable.
   - **Cursor:** the WRG cursor shows nothing misleading. A "View" label is fine only if a cloud does something on click; otherwise show no label.
6. **Performance:**
   - Transform and opacity only, with no animated filters or blend modes.
   - The extrusion layers stay at or under about 20, and stay inside one composited container.
   - Pause everything off-screen or when the tab is hidden, using the shared `gsap.ticker` and IntersectionObserver pattern.
   - Lighthouse: accessibility 100 and performance at least 90 on desktop and mobile. CLS under 0.05.

## Context
- **Background:** `.firstmate/crew.md` (palette and quality bar) and recent reports t17 and t18.
- **Playwright:** in `/private/tmp/claude-501/s/805779937403/scratchpad/t3/node_modules` with `channel:'chrome'`. If it is missing, install into `/private/tmp/claude-501/s/869784648547/scratchpad/t19`.
- **Scratch:** `/private/tmp/claude-501/s/869784648547/scratchpad/t19`. Use port 5182.
- **HEADLESS ONLY.** Never open a visible window and never run `open`.
- **Ports:** never kill 5199, 5173, 5192 or 5193.
- **Never modify** `source/`.

## Assistant's advice
Follow every point below; they override the Spec where they conflict.
VERDICT: change

Feasible. Conflicts found: the brief says "Cormorant"/"Manrope outlines" are reusable, and they are: hero WRG is three inline SVG paths (W viewBox "10 -720 969 720", R, G in index.html #hero .hero-wrg). Hero uses the same letters in a pale beige, so the new centrepiece will echo it; fine. ambient.js: `.partnerships` is in the section list and `build()` has a partnerships branch calling fragments(); remove that branch and the `.amb-partners` markup, and drop `.partnerships` from the selector (keep the soft wash via CSS gradient). Old CSS (.cards/.card*) is only in partners.css; delete it. Shared pointer px/py is module-private in ambient.js, so add the logo to the same ticker or read pointer separately.

1. Extrusion: SVG, not DOM per layer. Build one inline SVG per letter with 14 `<use href="#wrg-w">` copies stepped by translate(0,0)->(dx,dy) in 2D (fake depth, no preserve-3d), darker bronze fill per step via a single class gradient, front face on top with gold gradient. Then rotate the whole group with one `transform: perspective() rotateX/Y` on its wrapper. Real translateZ stacks go moiré/gap at ±12 degrees and Safari mis-sorts preserve-3d with overflow/mask/filter; the 2D-offset stack does not. Re-offset dx,dy from the rotation each tick (set `transform` on the <g> via CSS var, not per-use). 14 layers, hard cap 16.
2. Letter spacing and size: one SVG viewBox for the three letters side by side (W 969, R 560, G 681 wide, gaps ~60), width clamp(240px, 30vw, 520px). Add 3 unit-depth sides only; cast shadow is one blurred ellipse div under it (static, not animated filter). Halo is a static radial-gradient pseudo-element.
3. Cloud shape: one SVG path per cloud (flat bottom, 4-5 lobes, viewBox ~ 400x300) used as the background via an absolutely positioned inline SVG with a feDropShadow-free approach: fill #fff plus a second path offset down 6px in blue-grey/ivory for underside, and a CSS `filter: drop-shadow` on the static wrapper only (never animated; animate the wrapper's transform). Content sits in the central safe rectangle (about 14% inset sides, 20% top, 26% bottom). Layout inside: round photo (cloud-masked is unnecessary) 4:3 at ~38% width on top-left, tag+name+text beside/below. Cloud min width 340px desktop; text 15-16px, ink #2A2823 on white is AA.
4. Layout desktop >=1025: logo centre, clouds upper-left, upper-right, bottom-centre at ~30% width each, section min-height ~ 120vh-free (auto) with an SVG overlay for connectors sized to the stage. Tablet 821-1024: clouds left/right/bottom shrink to 36% and logo 34vw; at <=820 stack.
5. Connectors: one full-stage SVG, three paths from logo anchor to each cloud's nearest edge point. Compute endpoints from cloud base positions plus current bob offset in the single ticker (cheap: 3 setAttribute('d') per frame only while visible); cache stage rect on resize. Draw-in with pathLength=1 and dashoffset via GSAP once; pulse is a small circle moving via getPointAtLength sampled in the same ticker (no SMIL, no animated filter). Mobile: a straight vertical gold line behind the stack (CSS pseudo-element), pulses off.
6. Pointer/hover: logo yaw = idle sway + 0.5*pointer + hovered cloud bias (+/-8 degrees toward it) + capped scroll-velocity term (clamp 3 degrees), all lerped 0.06. Touch: idle sway only, no pointer. Clouds are not links, so no cursor label; do not set data-cursor. Focus: clouds are non-interactive, so hover lift also on :focus-within only if they contain focusable items (they will not); skip tabindex.
7. Accessibility/fallbacks: `ul role="list"` with li > h3 + img alt + p; logo SVG aria-hidden plus `.sr-only` "White Rock Group" in the section; reduced motion = static yaw -12deg/pitch 4deg, connectors fully drawn, no bob/pulse. No-JS (the `.js` class gate as in hero) = same static layout, lines drawn via CSS. Keep the existing partner copy and image srcsets (reuse the exact picture markup, sizes ~ (min-width:1025px) 14vw, 40vw).
8. Perf/CLS: reserve stage height with aspect-ratio/min-height so entry animation causes no layout shift; will-change: transform only on logo wrapper and the three clouds while visible, removed on pause; IntersectionObserver gating plus document.hidden as ambient.js does. Verify Safari-like behaviour in headless WebKit (Playwright webkit) in addition to Chrome if installed; if not, state it was untested.

## First mate
Accepted all points. (Stand-in Sonnet reviewer.)

## Definition of done
- **Screenshots** at 1440×900 and 390×844 in `.firstmate/reports/t19-shots/`:
  - entry at 0.5s and 1.5s
  - settled
  - the logo turned by the pointer
  - a hovered cloud
  - reduced motion
  - no-JS from the build

  Look at them and iterate until the WRG text clearly reads as 3D and the clouds clearly look like white clouds.
- **Checks:**
  - No console errors, 404s or overflow at 1440, 1024 or 390.
  - Contrast sampled.
  - Lighthouse.
- **Build:** `npm run build` as the final step.
- **Commit** by exact paths: "partnerships: 3D WRG centrepiece with partners in connected clouds".
- **Report:** STATUS to `.firstmate/reports/t19-partners-cloud.md`.

## Rules
- No push, merge or deploy.
- No protected files and no new npm deps.
- Use recommended defaults and fix minor issues yourself.
- Leave no background processes running.
