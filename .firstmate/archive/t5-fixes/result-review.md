# Assistant review — result (T1–T5, fm/wrg-site @ e86f532)
VERDICT: ready-for-captain
1. Verified myself: build passes. Preview at 1440 in Chrome: the sticky runway holds the section at top 0 mid-scroll, the last panel fits in view at the end (right edge 1378 of 1440), no console errors, no horizontal overflow. Server killed.
   T5's own numbers meet the quality bar: scroll CLS 0, Lighthouse a11y/SEO 100, mobile LCP ~0.9–1.4s, no intro on mobile, reduced-motion and no-JS show all content, source/ untouched.
2. No blockers. Copy checks out against the profile: promoter/investor/co-owns, "five years to 2025", 106 MW labelled across three projects. Spirits and tobacco stay understated: spirits as one manufacturing panel, tobacco as one neutral clause, no product shots.
3. Nit (copy): the sectors lede "Here is where the group works, from…" (index.html, #sectors) reads flat for a classy page. Tighten it before the demo, e.g. "From international representation and hydropower to healthcare and new-energy vehicles." (no new facts).
4. Nit: the Trading figure "Exclusive distribution rights in Nepal" is still vague (QA N6). Name the brands, or drop the figure.
5. Nit: delete the unused `public/img/sector-energy-inset*.webp`.
6. Tell the captain: the representation (boardroom) and automobile (bus, not Nepal: its signage isn't in a Nepali script) images are generic stand-ins. Real WRG photos would lift both.
7. Captain questions before any publish: is Middle Mewa still "nearing commissioning" (the profile said mid-2026)? Is the Carnival JV registered? Is the third-party logo marquee OK? The canonical and og tags point at whiterock.group.
8. Bookkeeping: `.firstmate/reports/t4-qa.md`, `t4-shots/`, `briefs/t5-fixes.md` and `reviews/t5-fixes.md` are untracked and `backlog.md` is modified. Commit them with exact paths (keep `vault/` out of git).
