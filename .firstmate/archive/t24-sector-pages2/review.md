# Review: T24 sectors v2

VERDICT: change

Direction is right, and T22's pages and generator already carry most of the work. Four things need fixing before dispatch: the side-card behaviour (a real conflict with the current scroll-driven ring), keeping one source of truth, the stock-photo labelling, and a scope trap in the spec.

1. **Side-card click.** In sectors.js the desktop ring is driven by sticky-runway scroll, and a side card's click now turns the ring (non-front cards have `href` stripped). The captain said every option opens a page, so make a click on any card navigate.
   - Restore `href` on all 8 cards from the first frame, so right-click, middle-click and keyboard all work. Keep one tab stop: set `tabindex=-1` on the 7 non-front cards, as now.
   - Keep the 6px drag threshold and the existing suppress-after-drag guard.
   - Turning the ring stays on drag, wheel, arrow buttons and keys. A visible hover state on side cards ("Open" cursor, slight lift) tells people they are links; without it nothing teaches the new behaviour.
   - Add a plain `Explore {sector} →` link under the ring that follows the front card, plus the minimal hint "Select a sector to explore". Delete `QUOTES`, `[data-quote]`, the timer and the `.ring-quote` CSS completely. Check that `pointerenter` handlers and `onclick` guards that reference `.ring-quote` go too.
   - Mobile (ring not pinned): same rule. A tap on any card navigates; swipe turns.

2. **Single source of truth.** There are two copies of the sector copy today: the home ring text in `index.html` (panel-text, panel-fig, panel-cos) and `data.mjs`. Make `data.mjs` the one source.
   - Have gen.mjs also write the ring cards into `index.html` between marker comments (`<!-- sectors:ring:start -->` and `:end`), or fail the build if the two diverge.
   - The generator also reads the nav and footer out of `index.html`, so the pages stay in step with it. Keep that, and have T24 edit nothing outside the `#sectors` block.
   - Move the generator out of `.firstmate/reports/` into `scripts/gen-sectors/` (data.mjs, gen.mjs) and add an npm script; it is source, not a report. This is the one new path outside the brief's file list; the brief allows "the generator". Commit the generated HTML, so the build never depends on the script.
   - The ring card text is a subset of the page facts, so no new facts enter the home page.

3. **Company blocks: data model.** Extend each company in `data.mjs` with: `id`, `role`, `desc` (2-4 sentences, PDF only), `facts[]` (each with `pg`), `brands[]`, `images[]` (with `src`, `w`, `h`, `alt`, `source: 'pdf'|'unsplash'`, `credit`), and `motion` (one of: `wipe-left`, `wipe-up`, `parallax`, `counter`, `split-title`, `mask-scale`, `pin-swap`). Add a generator check that fails when any company has no `pg`, or when the same `motion` repeats in adjacent blocks.
   - Defaults: use `wipe-left` and `wipe-up` alternating for most; `counter` only where the PDF prints a number (METTA USD 600M, ICCL EUR 25M, Middle Mewa 73.5 MW, the 60+ Kilometer retail partners). `pin-swap` only on healthcare (five brands), and only on desktop with no reduced motion; make it a plain list otherwise. Skip pinning on mobile.
   - Companies to cover are those the PDF names. Take the list from the PDF, not from the brief: the brief's "the others named" and "whatever else is named" mean read the PDF and diff against `data.mjs`, and report anything in the PDF that no page covers.
   - Kilometer (fashion, 60+ retail partners) and Steel-land appear in the PDF but not in the brief's list; put them where the PDF does (consumer distribution, trading and lifestyle).

4. **Unsplash: licensing, credits, labelling.**
   - The Unsplash License allows free commercial use and no credit is required, but keep crediting in `CREDITS.md` as the site already does: slot, photographer, photo page URL, licence.
   - Download only from images.unsplash.com with a real photo-page URL recorded, never from a search page or a third-party mirror. Log any photo that is not Unsplash-licensed as rejected.
   - Reject any photo with a recognisable brand, a legible logo, a person who can be identified, or a place that reads as a specific named WRG project.
   - Captions and alt text stay generic ("Hydropower in Nepal", "Hospital imaging suite"). Only PDF images may carry a specific project or company label. Add a small "Stock photograph" tag in the caption of every non-PDF image: both honest and consistent. Do not put stock photos beside company names so they appear to belong to that company; show them as section or sector context, and in company blocks use PDF images first.
   - Prefer Nepal or Himalaya images where a real one exists; otherwise a plain generic photo of the subject.

5. **Image weight and CLS.**
   - Per page budget: at most about 900KB of images on first load (hero plus the first fold) and about 2.5MB in total; everything under the fold has `loading=lazy`. Check this in the build step; fail if over.
   - WebP at 800 and 1600w, with `srcset` and `sizes`, and explicit `width` and `height` on every `<img>`. Skip AVIF unless sharp produces it cheaply; it adds files and a second `<source>` for little gain, and the existing site uses WebP/AVIF only in places. WebP only is the default.
   - PDF images: do not upscale beyond 1.5x. Where a PDF image is small, show it at its native size in a frame, not full-bleed.
   - Photos are in `public/img/sectors/`; keep file names slug-based (`energy-hydro-1600.webp`).

6. **Page structure and motion.**
   - Keep T22's section order: sector intro and PDF prose, key facts, companies. Make company blocks alternate image side (left/right) on desktop and stack on mobile.
   - Under reduced motion or no-JS: the clip-path, mask and parallax initial states must be applied only by JS (add a `.js` class on html and `@media (prefers-reduced-motion: no-preference)`), so nothing is hidden without JS.
   - The page wipe and `bindExit` stay as they are. Back must return to `/#sectors`: the cards link without a hash today, so check that the back button restores the scroll position; if it does not, add the hash on the page's Back link only.

7. **Stale-date rule (important).** Treat these as hazards.
   - T22's data already says Middle Mewa "is being developed", and "listed on NEPSE"; both are status claims that go stale. Rewrite them as capacity and role only ("73.5 MW Middle Mewa project"); keep "listed on NEPSE" only if the PDF states it without a date.
   - Add a generator lint that fails on a year (`/\b(19|20)\d{2}\b/`), "expected", "will", "upcoming", "under construction", "recently", "currently", "pending", "revenue", "turnover", and "leading|largest|best|premier" in any page text, with an allow-list for the PDF's own printed numbers that are not dates. Spirits and tobacco blocks: no volumes, no taste claims, no promotional words.
   - "Four decades" is a duration and may stay; "since 19xx" may not.
   - Run the lint over the home ring cards too.

8. **Merge and verification.**
   - T24 touches `index.html` only inside `#sectors` and (if the markers go in) the ring block; T23 touches only `#values`. Conflict risk is small. Neither should reformat the file. Tell both crews not to run Prettier over `index.html`.
   - Both touch `package.json` only if an npm script is added (T24); keep it to one line.
   - Lighthouse: check the home page and two sector pages (energy, healthcare) against the base commit in alternating runs. Healthcare is the heaviest page, so use it as the worst case.
   - Check all 9 pages for console errors and 404s, plus a keyboard-only pass through the ring and one page.

## First mate
Accepted all points. (Stand-in Sonnet reviewer.)
