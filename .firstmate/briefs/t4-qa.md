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

## Definition of done
`.firstmate/reports/t4-qa.md`: scores table, then findings ranked blocker / should-fix / nit, each with file:line or screenshot reference and a concrete fix. STATUS block at the end.

## Rules
- Read-only on the project except `.firstmate/reports/`. No push/publish/delete. Do not ask the captain; return BLOCKED if needed.
