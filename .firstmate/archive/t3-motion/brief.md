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
Follow every numbered point below; they override the Spec where they conflict.
VERDICT: change
1. Scope: allow edits to index.html and src/styles/*.css (minimal). Point 10 needs them: add an inline `<script>document.documentElement.classList.add('js')</script>` in `<head>`, and set initial hidden states in CSS under `.js` (excluded under `prefers-reduced-motion`). Setting them only from deferred JS makes content flash visible and then hide.
2. Sectors: toggle T2's `.is-horizontal` class inside `gsap.matchMedia('(min-width:821px) and (pointer:fine) and (prefers-reduced-motion:no-preference)')` and remove it on revert. The track tween must be `ease:'none'` for `containerAnimation` to work.
3. Import `lenis/dist/lenis.css`, and call `lenis.resize` on ScrollTrigger refresh. Anchor links that pass through the pinned section must land correctly. Test #contact from the top.
4. Background colour shift: animating `body` background-color repaints the whole page. Animate the opacity of a fixed limestone overlay layer instead. No `mix-blend-mode` on full-screen layers. Grain stays static, or moves by transform only.
5. Intro and LCP: Lighthouse always starts a fresh session, so the intro always plays. Keep intro plus wipe ≤ 1.2s total and start the hero image's decode during the intro. Measure LCP in both cases (first visit and with the sessionStorage flag set).
6. Marquee: animate the existing markup duplicate (don't clone), and pause it with IntersectionObserver or ScrollTrigger `onToggle`.
7. Restraint: line rotate ≤ 2deg, skew ≤ 1.5deg, pointer light ≤ 40px. When unsure, choose the smaller value. The target is "classy", not "reference parity".
8. Frame timing in headless mode is noisy. Use `channel:'chrome'` with `headless:false` if possible, and report p50/p95 frame times. Don't claim 60fps from headless numbers.
9. Add to definition of done: focus/tab into a pinned panel doesn't break the layout, and the page has no flash of hidden content when JS is disabled (`javaScriptEnabled:false` screenshot).
10. No new deps. Commit exact paths only.

## First mate
Accepted all points. Rulings: (a) `--gold-deep` token is darkened to **#7A5C26** project-wide (crew.md updated); (b) the headline numbers row drops "NPR 7B Highland revenue" — use four figures: 40 years · 8+ sectors · USD 600M · 106 MW (labelled "across three hydropower projects"); Highland revenue may appear once, quietly, inside the Manufacturing panel; (c) commits: stage exact paths only, `git commit -- <paths>`, never add .firstmate/vault.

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

## First mate notes from T2 (read before starting)
- Static page is committed (7702a4d) and verified visually at 1440/1024/390; read `.firstmate/reports/t2-layout.md` for every hook. Screens: `.firstmate/reports/t2-shots/`.
- Hooks: `.nav.is-scrolled`; `.intro[hidden]` with inline stacked logo (ids sun, peak-1, peak-2, shard-1, shard-2, word-white, word-rock-group); `.line > span` masks; `.w` word spans; `.num[data-to]` with final value in text; `.rule`; `.media > picture > img` (hover zoom uses CSS `scale` property, so GSAP may own `transform`); `.sectors.is-horizontal` CSS is ready (opt-in); marquee rows already contain the aria-hidden duplicate, add `.is-live` to show it.
- `index.html` is now the source of truth (the T2 generator script in scratch is not to be used).
- Sectors are tall alternating rows in the stacked layout; in horizontal mode make each panel fit a 1024×768 viewport (image + text side-by-side or stacked within ~85vh).
- Keep it classy: when in doubt, smaller and slower.
