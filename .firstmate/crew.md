# Crew file — White Rock Group website

## Captain's goal
"Create a website for White Rock Group (WRG). Use reference for animations from https://gnr-concept.parash96.workers.dev … Use light background and make sure the site looks classy but still have animations and effects on the picture, text and background as well." All facts from `WRG Profile 2026.pdf` (text at `.firstmate/context/profile.txt`).

## Roster
| Name | Role | Model | Lifetime | Notes |
|---|---|---|---|---|
| (this session) | First mate | opus | voyage | plans, second review, verifies, reports |
| assistant | Assistant | opus | voyage | first review of every brief/plan/deploy |
| crew-scaffold | Crewmate (routine) | haiku | T1 | scaffold + asset optimisation |
| crew-logo | Crewmate (skilled) | sonnet | T1b | SVG logo rebuild |
| crew-build | Crewmate (skilled) | sonnet | T2 | layout + content |
| crew-motion | Crewmate (skilled) | sonnet | T3 | motion layer |
| crew-qa | Crewmate (skilled) | sonnet | T4 | QA, screenshots, audit |

Backend: Claude Code Agent tool (no Herdr in this session).

## Stack and tools
- Vite (vanilla JS, ES modules), GSAP + ScrollTrigger, Lenis. Node 26, npm 11.
- Project root: /Users/parash/orca/workspaces/parash/krill (git worktree, branch `fm/wrg-site`).
- Source images extracted from the profile: `source/profile/` (contact sheets in `.firstmate/context/`).
- Reference motion catalog: `.firstmate/context/motion-catalog.md`. Approved plan: `.lavish/wrg-plan.html`.
- Skills crew should use: design-taste-frontend, ui-ux-pro-max, frontend-design, web-design-guidelines, webapp-testing.

## Quality bar
- Light (ivory #F6F3EC) background; palette from the logo: gold #C8A05A, deep gold #7A5C26 (gold text; AA on ivory+limestone), ink #1C1B19, limestone #E7E1D5, graphite #5E5A52.
- Classy and calm: editorial serif headlines, generous whitespace, no gimmicks, no generic "AI template" look.
- Motion on picture, text and background: masked line reveals, scroll-lit paragraphs, image clip-wipes + parallax, slow gold-light/grain background; showpieces = pinned horizontal sectors (desktop) and velocity-reactive logo marquee.
- prefers-reduced-motion fully honoured; mobile (≤820px) gets no pin.
- 60fps scroll, LCP < 2.5s locally, Lighthouse a11y ≥ 95, no console errors, no horizontal overflow at 390px.
- Copy: accurate to the profile; fix its typos; no invented facts or figures.

## Protected files
- README.md (once created)
- package.json, package-lock.json (after T1; only the first mate changes deps afterwards)
- .firstmate/crew.md
- source/profile/ (originals; never modify, only copy out)
(The PowerShell guard hook does not apply on macOS; git history + vault are the protection layers.)

## Decisions (dated)
- 2026-12-17: One long page, 7 sections (Intro, Hero, About+numbers, Values, Sectors, Partnerships, Principals marquee, Contact).
- 2026-12-17: Imagery = profile images where resolution allows + Unsplash stock for large slots; credits in CREDITS.md.
- 2026-12-17: Spirits & heated tobacco listed understated: names and facts, no product glamour shots.
- 2026-12-17: Motion = refined + 2 showpieces (pinned horizontal sectors, velocity marquee).
- 2026-12-17: Stack Vite + vanilla JS + GSAP + ScrollTrigger + Lenis; build locally only, no deploy.
- 2026-12-17 (defaults, captain said "build it" on the plan): "40 years" with no founding year; Middle Mewa "nearing commissioning"; Carnival JV undated; contact = phone/address/map link, no form; principal logos greyscale in marquee captioned "Principals & partners we have represented".

## Open questions
- None blocking. (Permission to show third-party logos: captain to confirm before any publish.)
