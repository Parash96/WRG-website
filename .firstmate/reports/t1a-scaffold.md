# T1a scaffold: STATUS

STATUS: done

## What changed
Commit `ec470a8` on `fm/wrg-site`: "scaffold vite + gsap + lenis" (16 files, exact paths only).
- package.json (name wrg-site, private, type module; scripts dev/build/preview), package-lock.json
- deps: vite (dev); gsap, lenis, @fontsource/cormorant-garamond, @fontsource/manrope
- vite.config.js (base './')
- index.html (lang en, description 113 chars from the About text, title "White Rock Group — Nepal", empty main with sections intro, hero, about, values, sectors, partnerships, principals, contact, plus footer)
- src/main.js (self-hosted font imports: Cormorant 400/500/400-italic, Manrope 400/500/600; imports tokens, base, main CSS; imports and calls init() of the six modules)
- src/styles/tokens.css (brief colours, gold-deep #7A5C26, font stacks, ease, fluid type scale, spacing scale), base.css (reset and body), main.css (comment only)
- src/js/{smooth,reveals,sectors,marquee,intro,background}.js (each exports a no-op init())
- public/img/.gitkeep
- README.md (9 lines)

Not changed: .gitignore (already had node_modules, dist, .lavish/; verified, not rewritten), public/fonts/ (dropped per advice), source/, .lavish/, .firstmate/ (except this report), src/assets/, CREDITS.md.

## Verification
- `npm run build` exits 0; dist/index.html present; font files bundled.
- `npm run dev -- --port 5199 --strictPort` in background, curl returned HTML containing id="hero" (count 1); dev server killed by its PID.
- `git status --porcelain source/ .lavish/` is empty.
- Staged and committed by exact path only; no git add -A/./src/public; .firstmate/vault left untracked.

## Notes and open items
- Git commit used `git commit -- <paths>` with the paths added first (untracked files cannot be named in a commit pathspec otherwise).
- zsh does not word-split an unquoted $VAR; my first commit attempt failed with a pathspec error and changed nothing. Retried with the paths written out.
- Not verified in a browser console (per the brief's revised check; curl only).
- Untracked `src/assets/` appeared in the worktree during this task. That is T1b's work, not touched by me.
- The report file itself is untracked (under .firstmate/reports), not committed.
