# T6 — Trim per captain (crewmate, skilled, sonnet)

## Captain's intent
Captain, after seeing the finished site: "remove 1 2 3 and look for live website. Also you dont need to put specific details like commissioned by 2026 and out of date facts as well."
- 1 = the principals/partner-logo marquee section → remove entirely.
- 2 = time-sensitive/out-of-date details → remove all dated or status-bound specifics from the copy.
- 3 = the two generic stand-in stock photos (International Representation = meeting room; Automobile = city bus) → remove.
- Live website: whiterock.group is a parked domain listed for sale on GoDaddy (verified by first mate), so the site must not link to or declare it.

## Spec
In /Users/parash/orca/workspaces/parash/krill (branch `fm/wrg-site`).
1. **Remove the principals section**: delete `#principals` markup from `index.html`, its CSS (partners/marquee rules that only serve it), `src/js/marquee.js` and its import/init in `src/main.js`, the logos from `src/assets/images.json`, and `public/img/logos/` files (git rm). Remove any nav/footer link or "principals" wording referencing it (including the About number label "Secured for foreign principals…" — rephrase to "secured for foreign partners" style without a timeframe, see 2). Update `CREDITS.md` (drop the third-party logos note).
2. **Remove dated / status-bound specifics** everywhere in visible copy and meta. Examples found at index.html lines ~67, 101, 110, 120, 160, 184: "in the five years to 2025", "one still under construction", Middle Mewa "now nearing commissioning", "IEM, founded in 2010", "In July 2024 we signed…", "Established in 2024, WRG Medtech…", Carnival "we are forming a joint-venture…". Rewrite each sentence in timeless present tense keeping only durable facts (company names, capacities, sectors, capabilities). E.g. 106 MW label → "across three hydropower projects"; USD 600M → "secured for foreign partners"; Middle Mewa → "an investor in … the 73.5 MW Middle Mewa project"; SPH → "A partnership with Shanghai Pharmaceuticals to bring…"; Carnival → "A joint-venture investment partnership with Carnival Group UK/Beijing and Far East Credit Rating Agency, targeting hospitality, urban development, financial services and digital payments." Keep "Forty years" (the brand's core claim) and © 2026. Do a final grep for 4-digit years and words like commission, construction, forming, recently, now, currently, final phase, underway and fix any status claims.
3. **Remove the two stand-in photos**: delete `sector-representation-*` and `sector-automobile-*` webp files (git rm), their `images.json` entries and CREDITS lines. Those two sector panels become **typographic panels**: no photo; instead a limestone (`--limestone`) block of the same size as other panels' image frames containing the inline WRG mark (`wrg-mark.svg` paths) as a large, low-contrast watermark (gold at ~12% opacity) and the panel's key figure set large in the serif. Must look intentional and classy, consistent in both stacked (mobile/reduced) and horizontal (desktop pinned) layouts; parallax/reveal hooks should still work or be cleanly skipped for these frames.
4. **Domain**: remove the "Website — whiterock.group" contact line, `<link rel="canonical">`, `og:url`, and `og:image` absolute URL pointing at whiterock.group (leave og:title/description/type and twitter:card=summary). Keep `robots.txt`. Phone and address stay.
5. Delete the unused `sector-energy-inset*` images and their images.json entries.

## Context
- `.firstmate/crew.md` (quality bar), `.firstmate/reports/t5-fixes.md` (latest state), `.firstmate/context/profile.txt` (facts). Sectors JS: `src/js/sectors.js` (sticky runway under `.is-horizontal`).
- Ports 5173/5192/5193 belong to other projects; 5199 is the captain's preview server (leave it running; use 5198 for your own and kill only your PID).

## Assistant's advice
Follow every numbered point below; they override the Spec where they conflict.
VERDICT: change
1. Captain's preview on 5199 is `vite preview`, which serves `dist/`. Running `npm run build` in the worktree rewrites `dist/` (and drops deleted files) under the captain mid-review. Build to scratch instead: `npx vite build --outDir <scratch>/t6-dist --emptyOutDir`, then `npx vite preview --outDir <scratch>/t6-dist --port 5198`. Rebuild `dist/` only at the end, as the last step, and tell the first mate.
2. Crash risk in sectors.js: lines 26, 58 and 91 call `p.querySelector('img')` without a null check. A panel with no img throws a TypeError, the matchMedia setup stops, and the pin and all motion die. Guard every img access. The type frames keep the clip-wipe reveal but skip `loading`, the `is-par` class and the parallax tweens. Also check the parallax CSS: `.media.is-par img` sizing must not apply there.
3. Give the typographic frame `class="media panel-media media--type"`, so it inherits the frame size and the clip-wipe. In stacked mode, with no img inside, it needs an explicit `aspect-ratio` matching the other frames, or it collapses to 0 height. Check both layouts.
4. The frame's big figure repeats the panel's `.panel-fig`. Put `aria-hidden="true"` on the whole type frame (mark plus figure) so screen readers don't hear it twice. The panel's text stays the accessible source.
5. main.js:40: the idle chain ends with `initMarquee(); refresh();`. Remove only `initMarquee`; keep `refresh()`. Also remove the `.marquee` rule in motion.css:41.
6. partners.css also styles the #partnerships cards (lines 1–9). Delete only the `.principals`/`.marquee*` rules; don't delete the file.
7. The final grep will hit false positives: "Engineering & Construction", "construction fleet". Fix status claims only, not sector names. Also review: "listed on NEPSE" (fine, durable), "NPR 3B+ annual turnover" (that was "last year" in the profile, so drop "annual", or ask the first mate), "nearing" and "final stages".
8. og:image removed with no replacement is fine. Also drop `twitter:card` "summary_large_image", or set it to "summary" as specified. Check the meta description has no dated claims (it has "40 years", which is OK).
9. Delete the files and `git rm` them, and also remove the `public/img/logos/` folder. Then run `grep -rn "logos/\|sector-representation\|sector-automobile\|energy-inset" index.html src CREDITS.md`; it must come back empty before you commit.
10. Watermark contrast: gold at 12% on limestone is about 1.1:1. That's fine because it's decorative (aria-hidden). Set the large figure in `--gold-deep` or ink so it still reads. Keep the frame calm, with no new animation.
11. Add to done: a no-JS full-page screenshot, plus a 0-errors console check on the scratch preview at 390 (where the stacked path runs).

## First mate
Accepted all points. Rulings: point-in-time financial figures also go (they date): Manufacturing key figure "NPR 7B" → "3 distilleries" (Kathmandu, Narayangadh, Abukhareni); Distribution "NPR 3B+ annual turnover" → "Nationwide" / "distribution network". USD 600M stays as "secured for foreign partners" (cumulative, no timeframe). Build to a scratch outDir until the final step; rebuild dist/ last so the captain's preview on 5199 picks it up.

## Definition of done
- `npm run build` passes; no console errors/warnings; no 404s (no request to removed files).
- grep of index.html shows no `whiterock.group`, no `principals`, no years other than © 2026, no commissioning/under-construction/forming wording.
- Playwright (channel:'chrome') screenshots at 1440 (sectors panels 01 and 08 mid-pin) and 390 (those two panels stacked) + reduced-motion full page → `.firstmate/reports/t6-shots/`; you have looked at them and the typographic panels look deliberate.
- Scroll CLS at 1440 still 0 (reuse scratch t4/cls2.mjs); no horizontal overflow at 1440/1024/390.
- `git status --porcelain source/` empty. Commit exact paths (including the git rm'd files): "trim: remove logo marquee, dated details, stand-in photos, parked domain".

## Rules
- Do not merge, push, publish, or delete anything outside this worktree/scratch (the deletions listed above are allowed).
- Never edit protected files (.firstmate/crew.md, package.json, package-lock.json, README.md, source/). No new deps.
- Do not ask the captain; if blocked, return BLOCKED: <decision, options, recommendation>.
- End with STATUS block; write it to .firstmate/reports/t6-trim.md too. Leave no background processes of yours running.
