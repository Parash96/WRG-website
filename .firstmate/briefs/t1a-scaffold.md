# T1a — Scaffold (crewmate, routine, haiku)

## Captain's intent
Build a classy, light-background, animated one-page website for White Rock Group (Nepal conglomerate). This task only lays the foundation.

## Spec
In /Users/parash/orca/workspaces/parash/krill (git branch `fm/wrg-site`, already checked out):
1. Create a Vite vanilla-JS project **in place** (do not create a subfolder): `package.json` (name `wrg-site`, private, type module, scripts dev/build/preview), `vite.config.js` (base `./`), `index.html`, `src/main.js`, `src/styles/` (`tokens.css`, `base.css`, `main.css` imported from main.js), `src/js/` (empty modules: `smooth.js`, `reveals.js`, `sectors.js`, `marquee.js`, `intro.js`, `background.js`, each exporting an `init()` no-op), `public/img/` (empty, with `.gitkeep`), `public/fonts/`.
2. `npm install -D vite` and `npm install gsap lenis`. Use latest stable versions.
3. Self-host fonts: install `@fontsource/cormorant-garamond` (400, 500, 400-italic) and `@fontsource/manrope` (400, 500, 600) and import them in main.js (no Google Fonts CDN).
4. `tokens.css` defines CSS custom properties: `--ivory:#F6F3EC; --paper:#FBFAF6; --limestone:#E7E1D5; --line:#DCD4C4; --ink:#1C1B19; --graphite:#5E5A52; --gold:#C8A05A; --gold-deep:#93702F; --serif:"Cormorant Garamond",Georgia,serif; --sans:"Manrope",system-ui,sans-serif; --ease:cubic-bezier(.2,.7,.1,1);` plus a fluid type scale (clamp) and spacing scale.
5. `index.html`: lang en, meta description from the profile's About text, `<title>White Rock Group — Nepal</title>`, empty `<main>` with placeholder `<section>` ids: `intro, hero, about, values, sectors, partnerships, principals, contact` and a `<footer>`.
6. `.gitignore`: node_modules, dist, .lavish/.
7. `README.md`: 10 lines max: what it is, `npm install`, `npm run dev`, `npm run build`.
Out of scope: images, real content, styling beyond tokens/reset, animations.

## Context
- Crew file: .firstmate/crew.md. Do NOT touch `source/`, `.firstmate/` (except your report), `.lavish/`.
- Another crewmate is working in parallel on `public/img/`, `src/assets/`, and `CREDITS.md`. Don't create or edit those (except `public/img/.gitkeep`).

## Assistant's advice
(filled after review)

## Definition of done
- `npm run build` succeeds; `npm run dev` serves index.html with no console errors (verify by starting it in the background, `curl -s localhost:<port>` returns the HTML, then stop it).
- Commit on `fm/wrg-site`: "scaffold vite + gsap + lenis".

## Rules
- Do not merge, push, publish, or delete anything outside this worktree/scratch.
- Never edit, move or delete protected files listed in .firstmate/crew.md (you are creating README/package.json for the first time — allowed).
- Do not ask the captain; if blocked on a real decision, stop and return BLOCKED: <decision, options, recommendation>.
- End with: STATUS (done|blocked|failed), what changed, how you verified, anything open. Write it to .firstmate/reports/t1a-scaffold.md too.
