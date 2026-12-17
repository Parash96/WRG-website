# Assistant review — t4-qa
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
