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
(filled after review)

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
