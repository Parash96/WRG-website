# T3 — Motion layer (crewmate, skilled, sonnet)

## Captain's intent
"Use reference for animations from https://gnr-concept.parash96.workers.dev … make sure the site looks classy but still have animations and effects on the picture, text and background." Captain chose: refined motion + 2 showpieces (pinned horizontal sectors, velocity-reactive logo marquee).

## Spec
In /Users/parash/orca/workspaces/parash/krill (branch `fm/wrg-site`; static page from T2 committed). Implement in the `src/js/*.js` modules, wired from `src/main.js`. Use GSAP + ScrollTrigger + Lenis only (already installed). Base all params on `.firstmate/context/motion-catalog.md`, softened for a light corporate site:

1. **smooth.js**: Lenis (lerp ~0.1, smoothWheel) driven by `gsap.ticker`, `lagSmoothing(0)`, `ScrollTrigger.update` on Lenis scroll; anchor links scroll via Lenis with offset for nav; nav `.is-scrolled` after 24px.
2. **intro.js**: first visit per session (sessionStorage): overlay with the mark: sun disc rises/clips in, peaks draw/slide up, wordmark fades; total ≤1.4s, then overlay wipes up (clip-path) and hands off to hero timeline. Repeat visits: skip.
3. **Hero**: lines rise from masks (`yPercent:110, rotate:2 → 0`, power4.out, .9s, stagger .08); eyebrow/positioning fade-up; hero image clip-wipe `inset(100% 0 0 0)→inset(0)` (power3.inOut 1.3s) while img scales 1.18→1; scroll: image parallax (yPercent ~8, scrub) and headline drifts slightly up/fades.
4. **background.js**: gold radial light layer drifts slowly (GSAP yoyo, sine.inOut, ~10–14s) and responds subtly to pointer (lerped, max ~40px); grain layer static or very slow shift. Background colour of `body` may shift subtly between sections (ivory → limestone tint in Values → ivory) via ScrollTrigger scrub — keep it subtle.
5. **reveals.js**: generic `[data-reveal="lines"]` masked line reveal (on enter, once, top 85%); `.w` word-by-word scroll-lit paragraph in About (opacity .2→1, scrub .6, top 80% → bottom 50%); number counters (`.num[data-to]`, 1.6s power2.out, once, formatted); `.media` frames clip-wipe in (`inset(0 0 100% 0)`→0, 1.1s power4.inOut) with img scale 1.15→1, plus scrubbed parallax yPercent ±6 on img; Values `.rule` scaleX 0→1 draw-in with item fade-up.
6. **sectors.js** (showpiece 1): desktop (>820px, fine pointer): pin `.sectors`, translate `.sectors-track` x by -(scrollWidth - innerWidth), scrub .6, `invalidateOnRefresh`; per-panel image parallax via `containerAnimation`; a thin gold progress bar + "01 / 08" counter. Mobile/reduced-motion: no pin, vertical stack with normal reveals. Use `gsap.matchMedia()`.
7. **marquee.js** (showpiece 2): two rows, opposite directions, xPercent 0→-50 loop (~40s); Lenis/ScrollTrigger velocity boosts `timeScale` (1 + min(|v|/400, 2), eases back over 1.2s), direction flips with scroll direction; pause when offscreen.
8. **Images**: subtle velocity skew on sector/partner images (skewY clamp ±1.5deg via quickTo, eases back) — classy, barely noticeable.
9. **Contact**: big line reveal; magnetic button (pointer pull ≤10px, elastic return) on fine pointers.
10. **Reduced motion**: `prefers-reduced-motion: reduce` → no Lenis, no intro, no pin, no parallax/skew/marquee movement; everything visible immediately (no hidden initial states). Also ensure content is visible if JS fails (initial hidden states set by JS, not CSS — or via a `.js` class on <html>).
11. Performance: transform/opacity/clip-path only; `will-change` sparingly; `ScrollTrigger.refresh()` after images/fonts load; no layout thrash.

## Context
- `.firstmate/crew.md`, `.firstmate/context/motion-catalog.md` (params + snippets from the reference), `.lavish/wrg-plan.html` (hero mock shows the intended feel), T2 report `.firstmate/reports/t2-layout.md` for markup hooks.
- Use skills: ui-ux-pro-max (GSAP presets, motion UX rules), design-taste-frontend (restraint), webapp-testing (Playwright verification).

## Assistant's advice
(filled after review)

## Definition of done
- `npm run build` passes; no console errors in dev or preview.
- Playwright: scroll through the page at 1440 and 390, capture screenshots mid-animation of hero, sectors (pinned, mid-scroll), marquee → `.firstmate/reports/t3-shots/`; check no horizontal overflow; with `reducedMotion: 'reduce'` all content visible in a full-page screenshot.
- Record a short frame-timing check (e.g. Playwright + `performance` / rAF delta sampling during scripted scroll) showing mostly ≤ 20ms frames on desktop; report numbers.
- Commit: "add motion layer: lenis, reveals, pinned sectors, marquee, intro".

## Rules
- Do not merge, push, publish, or delete anything outside this worktree/scratch.
- Never edit protected files; no new deps in package.json (return BLOCKED if needed).
- Do not ask the captain; if blocked, return BLOCKED: <decision, options, recommendation>.
- End with STATUS block; write it to .firstmate/reports/t3-motion.md too.
