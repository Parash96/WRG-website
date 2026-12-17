# T5 — QA fixes (crewmate, skilled, sonnet)

## Captain's intent
Classy, light, animated WRG site that matches the approved plan and quality bar (`.firstmate/crew.md`). This task fixes the QA findings so it is ready for the captain's review.

## Spec
In /Users/parash/orca/workspaces/parash/krill (branch `fm/wrg-site`). Read `.firstmate/reports/t4-qa.md` (findings with file:line) and `.firstmate/reports/t3-motion.md`. Fix:
1. **Scroll CLS from the pin** (`src/js/sectors.js`): use `pinSpacing` correctly, `anticipatePin: 1`, avoid layout-affecting property changes on pin enter/leave; if CLS persists, wrap the pinned element so the spacer is reserved from the start (e.g. `pinReparent:false`, explicit height). Target: scroll-CLS < 0.1 at 1440 measured the same way T4 did (PerformanceObserver layout-shift during scripted scroll; note `hadRecentInput` false).
2. **Pin length**: scale `end` to ~0.65 of the track distance (keep scrub smooth).
3. **Mobile LCP**: skip the intro on ≤820px or coarse pointer (hero entrance plays directly); keep the intro on desktop ≤1.2s.
4. **Desktop TBT / forced reflow**: batch DOM reads before writes during init; defer non-critical inits (marquee, magnet, background pointer) to `requestIdleCallback` (fallback setTimeout) after first paint.
5. **A11y**: scroll-lit words start at opacity ≥ 0.35 AND add the full paragraph text for AT (e.g. the paragraph keeps real text; spans are fine — just ensure Lighthouse contrast passes, or set the starting state as color mix rather than opacity if needed). Fix brand-link accessible name (add a space between the SVG tspans or `aria-hidden` the SVG text and rely on `aria-label` matching the visible text "White Rock Group").
6. **Tap targets** ≥ 44px on mobile for footer links, contact links, menu phone link (padding, not font size).
7. **Copy**: remove "every business in the group is held to the same standard of work" (not in profile) — replace with a sentence grounded in the profile (e.g. the profile's "rather be best than biggest" ethos is already used in Values — choose another plain factual intro of the sectors). Keep "8+ sectors" (the profile lists ten business areas). Keep 106 MW label "across three hydropower projects, one still under construction" and make sure the Energy panel says the group is a promoter/investor (already). Fix the representation image alt (it is a lakefront city skyline; describe it plainly, do not say "sea" or name Nepal).
8. **SEO**: add `public/robots.txt` (allow all), `<link rel="canonical" href="https://whiterock.group/">`, Open Graph + Twitter meta (title, description, `og:image` → hero 1200 webp as relative-safe absolute path `/img/hero-1200.webp`).
9. Nits from the report that are one-liners (font preload for the hero headline font, `-webkit-tap-highlight-color`, `&nbsp;` between number and unit). Skip anything larger.
Out of scope: new sections, design changes. (Two image swaps are in scope — see First mate.)

## Context
- `.firstmate/crew.md`; QA report `.firstmate/reports/t4-qa.md`; screenshots `.firstmate/reports/t4-shots/`.
- Ports 5173/5192/5193 belong to other projects — never kill them; use port 5199 and kill only your PID.

## Assistant's advice
Follow every numbered point below; they override the Spec where they conflict.
VERDICT: change
1. Pin CLS (fix 1): `pinReparent:false` is already the default, and `anticipatePin` only smooths the jump, so neither will remove the ~1.0 shifts. Write out plan B now so Sonnet doesn't flail. Drop `pin`, wrap `.sectors` in a runway with height `dist*0.65 + 100svh`, make `.sectors` `position:sticky; top:0`, and drive the track's x with a plain scrubbed ScrollTrigger on the runway (no pin, no pin-spacer). Sticky doesn't produce layout shifts. Timebox the pin tweaks to one try, then switch to sticky. Reuse T4's script `scratchpad/t4/cls2.mjs` so before and after are measured the same way.
2. If you use sticky: the runway exists only under `.is-horizontal` (desktop, motion allowed). Keep the `onFocus` maths (it uses st.start/st.end), the containerAnimation parallax (the track tween stays `ease:'none'`) and the progress bar. Re-run T4's deep-link and nav-click checks across the section.
3. Contrast floor (fix 5): `.about-lead` is ≥30px, so it needs 3:1. Ink at opacity .35 gives only 2.16:1 and would still fail Lighthouse. Use **.5** (3.24:1) or `color-mix(in srgb, var(--ink) 50%, transparent)`. The gold-deep `<em>` words reach only 2.1:1 at .5; give them a floor of ~.75, or keep them ink until lit. Don't add a duplicate sr-only paragraph: the spans are already real text, and a copy would be read twice.
4. Brand link (fix 5): `aria-label="White Rock Group"` exactly on the `<a>`, with `aria-hidden="true"` on the SVG and its `role`/`aria-label` removed. Do this for both nav (index.html:25) and footer (~214). Also put a real space between the tspans.
5. Mobile intro (fix 3): add `matchMedia('(min-width:821px) and (pointer:fine)').matches` to the head script's `intro-pending` condition (index.html:12). intro.js already keys off that class. Also: the `<link rel=preload>` for `hero-2400.avif` makes phones fetch the 2400px file. Add `media="(min-width:821px)"`, or use `imagesrcset`/`imagesizes`. On mobile, don't let the hero timeline wait for decode and fonts (up to 1.2s), or LCP stays near 2.5s.
6. Deferral (fix 4): defer only marquee, magnet and the background pointer, and call `ScrollTrigger.refresh()` after they're in. Keep initSectors before initReveals and synchronous; deferring them breaks trigger order and fresh-load deep links.
7. og:image must be a full URL (`https://whiterock.group/img/hero-1200.webp`); scrapers ignore root-relative paths. og:title, og:description and og:type already exist (index.html:9-11), so add og:url, og:image and twitter:card without duplicating them.
8. Font preload (fix 9): Fontsource files get hashed by Vite, so a hand-written preload link will 404 or go stale. Skip it (QA saw no CLS). Do include N2 (gate the `.media img` hover scale behind `prefers-reduced-motion:no-preference`), since it's a one-liner.
9. Copy: also change "in the last five years" to "in the five years to 2025" (index.html:63, 97). The profile is dated 2025, so this is a safe one-liner.
10. Tap targets (fix 6): use `padding-block` plus a matching negative margin, so footer and contact spacing look the same. Compare screenshots at 390 before and after.
11. Out of scope, but for the first mate and captain: the Chicago skyline (representation) and the US truck (automobile) still contradict the Nepal story. Is Middle Mewa still "nearing commissioning" in Dec 2026? Was the Carnival JV registered? Also, p01_0 is credited "© WRG" but looks like stock that the profile itself used.
12. Commit exact paths, including `public/robots.txt`. Done also requires the reduced-motion desktop check (sectors stacked, no runway height) and no leftover processes.

## First mate
Accepted all points 1–4. On point 5: image swaps are in T5's scope now (sector-representation → a neutral boardroom/handshake or Kathmandu city image; sector-automobile → a municipal/utility or electric truck image without obvious North American road context), using T1b's Unsplash napi method, free-licence only, credited, optimised the same way (sharp in scratch). p01_0 is no longer used, so drop its "© White Rock Group" credit line. Middle Mewa / Carnival status go to the captain in the final report.

## Definition of done
- `npm run build` passes; no console errors.
- Re-measure with Playwright (channel:'chrome'): scroll-CLS at 1440 < 0.1; pin length reported; mobile (390) first load shows no intro.
- Lighthouse (npx -y lighthouse, desktop preset + mobile): a11y ≥ 98, SEO ≥ 98; report perf/LCP/TBT before→after.
- Reduced-motion + no-JS full-page screenshots still show all content; no horizontal overflow at 1440/1024/390.
- `git status --porcelain source/` empty. Commit exact paths only: "fix QA findings: pin CLS, mobile LCP, a11y, SEO".

## Rules
- Do not merge, push, publish, or delete anything outside this worktree/scratch.
- Never edit protected files (.firstmate/crew.md, package.json, package-lock.json, README.md, source/). No new deps.
- Do not ask the captain; if blocked, return BLOCKED: <decision, options, recommendation>.
- End with STATUS block; write it to .firstmate/reports/t5-fixes.md too. Leave no background processes.
