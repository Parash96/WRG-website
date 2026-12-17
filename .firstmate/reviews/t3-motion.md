# Assistant review — t3-motion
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
