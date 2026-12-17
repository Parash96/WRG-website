# Assistant review — t1a-scaffold
VERDICT: change
1. Parallel-commit hazard (main fix): T1b writes into `src/assets/` and `public/img/` at the same time. Forbid `git add -A`, `git add .`, `git add src` and `git add public`. Stage exact files only (package.json, package-lock.json, vite.config.js, index.html, README.md, src/main.js, src/styles/*.css, src/js/*.js, public/img/.gitkeep), then `git commit -m "..." -- <those paths>`. If `.git/index.lock` exists, wait 5s and retry. Never delete the lock.
2. `.firstmate/vault/` is untracked. A broad add would commit it. Same rule as point 1.
3. `.gitignore` already exists and is committed (node_modules, dist, .lavish/). Step 6 becomes "verify, append only if missing". Don't rewrite the file.
4. Drop `public/fonts/`. Fontsource serves the fonts, and git won't track an empty folder. Exact imports: `@fontsource/cormorant-garamond/400.css`, `/500.css`, `/400-italic.css`; `@fontsource/manrope/400.css`, `/500.css`, `/600.css`.
5. Meta description: one sentence of 155 characters or fewer, from the About text. Don't paste the whole list of sectors.
6. Definition of done says "no console errors", but curl can't see the console. Reword it to: `npm run dev -- --port 5199 --strictPort` in the background, curl returns HTML that contains `id="hero"`, then kill that PID (not `pkill node`). `npm run build` exits 0 and `dist/` contains index.html.
7. The six `init()` modules must also be imported and called from main.js, so T3 only has to fill them in.
8. Add a check: `git status --porcelain source/ .lavish/` shows nothing changed.
9. Haiku is the right tier once points 1–6 are spelled out.

## First mate
Accepted all points. Rulings: (a) `--gold-deep` token is darkened to **#7A5C26** project-wide (crew.md updated); (b) the headline numbers row drops "NPR 7B Highland revenue" — use four figures: 40 years · 8+ sectors · USD 600M · 106 MW (labelled "across three hydropower projects"); Highland revenue may appear once, quietly, inside the Manufacturing panel; (c) commits: stage exact paths only, `git commit -- <paths>`, never add .firstmate/vault.
