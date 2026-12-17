# T4 — QA (crewmate, skilled, sonnet) — read-only except reports

## Captain's intent
A classy, light, animated White Rock Group site that matches the approved plan (`.lavish/wrg-plan.html`) and the quality bar in `.firstmate/crew.md`.

## Spec
In /Users/parash/orca/workspaces/parash/krill (branch `fm/wrg-site`). Do NOT edit site files — report only.
1. `npm run build && npm run preview` (background), then with Playwright (webapp-testing skill; install in scratch, not project): full-page screenshots at 1440×900, 1024×768, 390×844, normal + `reducedMotion:'reduce'` → `.firstmate/reports/t4-shots/`. Look at every screenshot.
2. Console errors / failed requests (404 images, fonts).
3. Horizontal overflow at each width; tap targets ≥ 44px on mobile; keyboard tab-through (visible focus, skip link if present, menu Esc).
4. Lighthouse (npx lighthouse on preview URL, desktop + mobile; Chrome available? if not, report it): performance, a11y, best practices, SEO scores; LCP, CLS.
5. Audit against **web-design-guidelines** skill and the quality bar: contrast (gold text), heading order, alt text, reduced-motion behaviour, motion restraint (anything gimmicky or janky?), copy accuracy vs `.firstmate/context/profile.txt` (flag any invented fact/figure), typos.
6. Check that no liquor/tobacco product glamour shots appear and CREDITS.md covers every stock image.

## Assistant's advice
Follow every numbered point below.
VERDICT: go (with additions)
1. Tooling: Chrome is installed and Playwright browsers are cached. Use `npm i playwright` in scratch with `channel:'chrome'`. Lighthouse isn't installed: `npx -y lighthouse <url> --chrome-flags="--headless=new" --preset=desktop` (and a mobile run without the preset), output as JSON to scratch. Kill the preview server PID when done.
2. Add the cases most likely to break: desktop with reduced motion (sectors must stack vertically, every element visible), JS disabled, repeat visit (intro skipped thanks to sessionStorage), 1024×768 pinned sectors (do panels fit the short viewport?), and nav anchor jumps past the pinned section.
3. Contrast: measure gold-deep text sizes specifically. #93702F is 4.12:1 on ivory and 3.51:1 on limestone, so small gold-deep text is a blocker.
4. Copy audit: verbs (promoter/investor/co-owns), Middle Mewa labelled as not yet commissioned, 106 MW framed as total across projects, no dates for Carnival, the Winona and Moutai deals not presented as done, and the profile's typos fixed (Tripureshwor, Kathmandu, Pharmaceuticals).
5. Protection checks: `git status --porcelain source/` is empty, and the checksums in `.firstmate/vault/*/checksums.txt` still match (if that's what they cover). `git diff 4113ca6 --stat -- .firstmate/crew.md` shows no change.
6. Licence check: no `plus.unsplash.com` URLs in CREDITS or images.json, every stock image has a credit, and there are no bottle or tobacco shots.
7. Performance: report CLS from the intro overlay and font swap, plus the number of fixed full-screen layers.
8. Sonnet is the right tier. Keep the result read-only. Write findings as file:line with a fix, ranked.

## First mate
Accepted all points. Rulings: (a) `--gold-deep` token is darkened to **#7A5C26** project-wide (crew.md updated); (b) the headline numbers row drops "NPR 7B Highland revenue" — use four figures: 40 years · 8+ sectors · USD 600M · 106 MW (labelled "across three hydropower projects"); Highland revenue may appear once, quietly, inside the Manufacturing panel; (c) commits: stage exact paths only, `git commit -- <paths>`, never add .firstmate/vault.

## Definition of done
`.firstmate/reports/t4-qa.md`: scores table, then findings ranked blocker / should-fix / nit, each with file:line or screenshot reference and a concrete fix. STATUS block at the end.

## Rules
- Read-only on the project except `.firstmate/reports/`. No push/publish/delete. Do not ask the captain; return BLOCKED if needed.

## First mate notes from T3
- Motion committed (e116e8f); read `.firstmate/reports/t3-motion.md` (deviations: velocity skew removed for perf; grain blend-mode and nav backdrop-filter removed; SplitText from gsap package used for h2s).
- Also judge: is the ~8000px sectors pin too long at 1440 (suggest an `end` scale if so)? Does the intro show a white (not ivory) first frame? Any element that stays invisible because a reveal never fires (e.g. deep-linked #contact load, resize from 390→1440)?
- Ports 5173/5192/5193 belong to other projects — do not kill them; use your own port (e.g. 5199) and kill only your PID.
