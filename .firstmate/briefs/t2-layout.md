# T2 — Layout + content (crewmate, skilled, sonnet)

## Captain's intent
"Create a website for White Rock Group … use light background and make sure the site looks classy but still have animations and effects on the picture, text and background." This task builds the complete static page (no JS animation yet). It must look finished and premium even with motion off.

## Spec
In /Users/parash/orca/workspaces/parash/krill (branch `fm/wrg-site`; T1a scaffold + T1b imagery already committed). Before writing, invoke the skills **design-taste-frontend** and **ui-ux-pro-max** (and read frontend-design) and follow them; they override generic habits. Fonts/palette are fixed by `src/styles/tokens.css` (Cormorant Garamond + Manrope, ivory/limestone/ink/gold); you may refine scale, spacing and weights.

Build `index.html` + `src/styles/*.css` (+ tiny `src/js/content.js` only if rendering lists from data helps):
- **Nav**: logo (`src/assets/wrg-logo.svg`) left, anchors About · Sectors · Partnerships · Contact right; transparent over hero, gains ivory/blur background + hairline after scroll (class toggled later by T3 — just provide `.nav.is-scrolled` styles). Mobile: compact menu button + full-screen ivory menu (simple JS toggle allowed, accessible: aria-expanded, focus trap optional, Esc closes).
- **#intro**: overlay element containing the SVG mark (inline the SVG so paths are animatable), hidden by default via `.intro[hidden]`; T3 animates it.
- **#hero**: eyebrow "Kathmandu, Nepal", H1 on 3 lines (each line wrapped `<span class="line"><span>…</span></span>` for mask reveals), e.g. "Forty years / of building / *Nepal's future.*" (italic deep-gold last line), one-line positioning from profile About text, a quiet "Scroll" cue, large hero image (`images.json` → hero) in a frame `.media > img` (overflow hidden, so parallax/scale can live inside). A `.bg-light` decorative layer (radial gold light) + `.grain` layer (SVG feTurbulence noise data-URI, ~4% opacity) behind content.
- **#about**: big serif paragraph (profile About text, lightly edited) with each word wrapped in `<span class="w">` for scroll-lit effect; numbers row: 40 Years of legacy · 8+ Sectors · USD 600M secured for foreign principals (last 5 years) · 106 MW hydropower portfolio · NPR 7B Highland revenue. Numbers in `<span class="num" data-to="600">` style markup.
- **#values**: sticky left title "What we stand for", right: 6 numbered principles from profile p5 (people, capital & reputation; professional quality — "rather be best than biggest"; teamwork; dedication; fair competition; integrity & honesty), each a short title + 1–2 sentence summary, with a `.rule` hairline element for draw-in.
- **#sectors**: wrapper `.sectors` > `.sectors-track` of 8 `.panel`s (each: index number, sector name, companies, 2–3 line description, key figure, image `.media > img`). Desktop design assumes horizontal track (T3 pins/scrolls it); ≤820px and with no JS it must stack vertically and read well. Content from profile pp6–16: Representation (METTA), Energy & Hydropower (USHEC 23.5 MW Solu, listed NEPSE; SPC Mai Beni 9.51 MW; Middle Mewa 73.5 MW "nearing commissioning"), Engineering & Construction (ICCL Class A, EUR 25M fleet, German JV; IEM electromechanical since 2010), Manufacturing (Highland group, three distilleries, NPR 7B — understated, facility image, no brand glamour list beyond one line), Consumer Distribution (Prime International NPR 3B+ turnover, nationwide network; Kilometer fashion 60+ retail partners; Korean beauty: Tonymoly, Kundal, Nacific in 35+ outlets), Trading & Lifestyle (Spirits International, Steel-land furniture, luxury lighting; heated-tobacco distribution mentioned in one neutral clause), Healthcare (WRG Medtech, est. 2024; Comen, Jinshan, SWS, MinFound, Gient; OT, monitoring, imaging; medical-waste tech), Automobile (Kaili Group exclusive distributor, new-energy municipal vehicles).
- **#partnerships**: 3 editorial cards: Shanghai Pharmaceuticals (agreement July 2024, healthcare), Asia Pacific Daily (media alliance), Carnival Group UK/Beijing + Far East Credit Rating JV (multi-sector investment; no dates). Each `.media` image + text.
- **#principals**: heading "Principals & partners we have represented"; two `.marquee` rows of greyscale logos (`images.json` logos), duplicated content for seamless loop (CSS greyscale filter, colour on hover). Static fallback = wrapped grid.
- **#contact**: huge serif "Let's work together", phone +977-1-4248384 (tel: link), address Tripureshwor Plaza, Tripureshwor, Kathmandu (link to Google Maps search), website whiterock.group; gold pill button "Call us". Footer: logo, © 2026 White Rock Group, small nav, image credits link to CREDITS (or omit link).
- Use `<picture>`/srcset + width/height on all imgs; hero `fetchpriority="high"`, others `loading="lazy"`.
- Copy: clean, confident, plain English; fix profile typos; never invent facts/figures beyond the profile.

## Context
- `.firstmate/crew.md` (palette, quality bar, decisions), `.firstmate/context/profile.txt` (all facts), `.lavish/wrg-plan.html` (approved plan + hero mock to match in spirit), `src/assets/images.json` (image slots), `.firstmate/context/motion-catalog.md` (so your markup supports the motion: line masks, word spans, `.media` frames).
- T3 will add all JS motion; keep hooks via classes/data-attributes, no animation JS now. CSS hover transitions are fine.

## Assistant's advice
Follow every numbered point below; they override the Spec where they conflict.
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

## Definition of done
- `npm run build` passes. Page renders complete at 1440, 1024, 390 widths with no horizontal overflow (check `document.documentElement.scrollWidth <= innerWidth` in a headless browser — use the webapp-testing skill / Playwright) and no console errors.
- Screenshots saved to `.firstmate/reports/t2-shots/{1440,1024,390}.png` (full page) and you have looked at them and fixed anything ugly.
- Semantic HTML: one h1, sections labelled, alt text, visible focus states, contrast AA (gold text uses --gold-deep).
- Commit: "build static one-page layout and content".

## Rules
- Do not merge, push, publish, or delete anything outside this worktree/scratch.
- Never edit protected files (.firstmate/crew.md); don't add dependencies to package.json (Playwright: use `npx playwright` / scratch install, not project deps). If you truly need a dep, return BLOCKED.
- Do not ask the captain; if blocked, return BLOCKED: <decision, options, recommendation>.
- End with STATUS block; write it to .firstmate/reports/t2-layout.md too.

## First mate notes from T1 (read before starting)
- Scaffold (T1a) committed: `src/main.js` imports fonts, styles and the six motion modules; `tokens.css` has the palette (gold-deep #7A5C26).
- Imagery (T1b) committed: `src/assets/images.json` (all slots, srcset, width/height, alt), `public/img/`, `public/img/logos/` (16 principals' logos at native size; Huaxin is only 28px tall), `src/assets/wrg-mark.svg` + `wrg-logo.svg` (ids `sun`, `peak-1`, `peak-2`, `shard-1`, `shard-2`, `word-white`, `word-rock-group`). Read `.firstmate/reports/t1b-imagery.md`.
- Inline the logo SVG. The original wordmark is a wide, squarish geometric sans; pick a wordmark font stack that reads wide (e.g. letter-spacing + Manrope 600) so it looks close to the original.
- `sector-representation` is a foreign city skyline: fine for "foreign principals", never caption it as Nepal.
- Two small energy insets exist (`sector-energy-inset`, `-inset-2`); use them small or not at all.
