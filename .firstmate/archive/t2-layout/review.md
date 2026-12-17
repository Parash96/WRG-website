# Assistant review — t2-layout
VERDICT: change
1. Contrast: --gold-deep #93702F is only 4.12:1 on ivory and 3.51:1 on limestone, which fails AA for body-size text and would block Lighthouse a11y ≥ 95. Use it only at ≥ 24px (or ≥ 19px bold), or ask the first mate to darken the token to about #7A5C26 (5.6:1 on ivory, 4.76:1 on limestone). --gold #C8A05A (2.2:1) is decoration only. The button is ink on gold (7.07:1), never white on gold.
2. Sectors fallback: the horizontal layout must be opt-in, e.g. `.sectors.is-horizontal` (class added by T3 inside matchMedia). The default CSS, used at every width and with reduced motion, is a vertical stack. Otherwise desktop with reduced motion gets a clipped or overflowing track.
3. Marquee: write the duplicate set once, in markup, with `aria-hidden="true"`, and hide it in the static/reduced fallback. T3 must not duplicate it again. Cap logo height at their native size (see T1b).
4. Numbers: put the final value in the text (`USD <span class="num" data-to="600">600</span>M`), plus `data-decimals` where needed (9.51). Without JS the page then shows the real figures.
5. Wording must follow the profile's own verbs: USHEC "major promoter", SPC and Mewa "investor", Highland "co-owns". Label 106 MW as across three projects, one of them (Middle Mewa) still under construction. "8+ sectors" was in the plan, so it can stay. Consider dropping "NPR 7B Highland revenue" from the headline numbers row: it puts liquor front and centre, which goes against the "understated" decision. Flag that to the first mate rather than deciding it yourself.
6. Logo: inline the SVG in the nav and footer, so the wordmark uses the loaded font and the intro can animate its paths.
7. Playwright: `npm i playwright` in scratch, then `chromium.launch({channel:'chrome'})` uses the installed Chrome, so nothing to download. Take screenshots from `npm run build && npm run preview`, then kill the server PID.
8. Commit exact paths only (index.html, src/, CREDITS untouched). No `git add -A`.
9. Definition of done: add a check that the mobile menu works with the keyboard and Esc closes it, and that `git status --porcelain source/` is empty.

## First mate
Accepted all points. Rulings: (a) `--gold-deep` token is darkened to **#7A5C26** project-wide (crew.md updated); (b) the headline numbers row drops "NPR 7B Highland revenue" — use four figures: 40 years · 8+ sectors · USD 600M · 106 MW (labelled "across three hydropower projects"); Highland revenue may appear once, quietly, inside the Manufacturing panel; (c) commits: stage exact paths only, `git commit -- <paths>`, never add .firstmate/vault.
