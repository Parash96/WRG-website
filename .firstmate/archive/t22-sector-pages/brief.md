# T22: "Where we work" with a separate page per sector, skyline background, and animated sector quotes (crewmate, skilled, sonnet, worktree)

## Captain's intent (verbatim)
"For where we work section thoroughly read the pdf shared earlier and open a separate page based on the description from the pdf when any of the options is clicked. Use the picture from our core values in the bottom of work section as background. Also since the bottom parts description is shown in next page show some other information related to every sector or some quotes in animated text."

## Current state
- **The section.** `#sectors` is at index.html line 427. It uses `src/js/sectors.js` and `src/styles/sectors.css`, plus the ambient spotlight and rings in `ambient.js`. It is a 3D ring of 8 sectors with a detail panel at the bottom that shows each sector's description and a stat:
  1. International Representation (METTA Services)
  2. Energy & Hydropower (USHEC, Samling Power, Mewa Developers)
  3. Engineering & Construction (ICCL, IEM)
  4. Manufacturing
  5. Trading
  6. Healthcare (WRG Medtech)
  7. Information & Communication / new-energy vehicles
  8. Anything else that is listed

  Read the markup to get the exact eight.
- **Source material.** The PDF is `/Users/parash/Downloads/WRG Profile 2026.pdf` (18 pages). Its full text is in `/private/tmp/claude-501/s/805779937403/scratchpad/wrg/profile-2026dl.txt`; the sector pages run roughly from page 6 to page 17. Read **all** of it thoroughly. The images extracted from the profile are in `source/profile/` (read-only; copy, never modify), with contact sheets at `.firstmate/context/` (and `/private/tmp/claude-501/s/805779937403/scratchpad/wrg/sheet0.jpg` and `sheet1.jpg`).
- **Verified web facts.** These are in `.firstmate/context/web-facts.md`. Use them only where they agree with the PDF.
- **Sector photos.** The site's existing sector photos are in `public/img/` (the sector-* 800/1600 files).
- **The values skyline.** The "core values" picture is the PDF's watercolour Kathmandu skyline, already encoded as the values section background. Find `values-bg.webp` and `.avif` in `public/img/` (or wherever T17/T18 put them).

You work in a **git worktree** (isolation). Touch only:
- the `#sectors` section markup
- `src/js/sectors.js` and `src/styles/sectors.css`
- the sectors branch of `ambient.js` and `ambient.css`
- the new sector pages and their assets
- `vite.config.js`
- one import line in `main.js` and `main.css` if needed

Another crewmate is editing `#contact` in parallel, so don't touch it.

## Spec
1. **A separate page per sector.**
   - Create 8 real HTML pages, `sectors/<slug>.html` (e.g. `sectors/energy-hydropower.html`). Register them as Vite multi-page inputs in `vite.config.js` with `build.rollupOptions.input`, and keep `base` working.
   - The site uses root-absolute `/img/...` paths and is served at a domain root, so links like `/sectors/energy-hydropower.html` are fine. Check that `vite preview` serves them.
   - Each page shares the site's look:
     - the nav (links go back to `/#about` and so on, and the WRG logo goes to `/`)
     - the fonts, Lenis smooth scroll and the WRG cursor
     - the footer
   - Factor the shared parts into a small shared entry, for example `src/sector-page.js` importing the needed modules. Don't load the whole home page JS.
   - **Page content, from the PDF, thoroughly:**
     - **Hero:** the sector name, its group companies, and a large sector photo with a clip-wipe reveal.
     - **The full description:** rewrite the PDF prose cleanly and fix its typos (e.g. "PAHRACUETICALS", "Kathamdnu"). Keep the meaning, and **don't invent facts**.
     - **Companies:** cards for each company in the sector with what it does, for example METTA; USHEC, Samling and Mewa; ICCL and IEM; Highland Distillery and the others the PDF names; WRG Medtech and its distributed brands Comen, Jinshan, SWS, MinFound and Gient; and the trading and ICT units.
     - **Key facts:** a stats row using figures from the PDF, such as MW, EUR fleet and USD secured, with animated counters.
     - **Images:** a gallery or inline image or two of relevant PDF profile images where they are good quality. Don't use any third-party logo images except as the PDF uses them for a partner. Check that copied images are reasonably sharp.
     - **Navigation:** a prev/next sector nav at the bottom, and a "Back to all sectors" link to `/#sectors`.
   - **Captain's standing rule:** no stale specifics. Leave out commissioning dates, "expected by May 2025" and any other dated claims. Phrase things timelessly ("operates", "is developing") unless a fact is permanent.
   - **Spirits and tobacco** (Manufacturing & Distilleries) are listed but understated. That's a captain decision from intake.
   - **Motion on each page:** masked line reveals for headings, scroll-lit paragraphs, image clip-wipes, and stat counters. Everything respects reduced motion. Without JS, everything is visible.
   - **Page transition:** clicking a sector on the home page plays a short exit, such as an ivory or gold wipe or a fade of about 450ms, then navigates. The sector page plays a matching entry. The browser back button returns to `/#sectors`.
   - **SEO and a11y:** each page has a unique `<title>` and meta description, one h1, and alt text on every image.
2. **Home page `#sectors`.**
   - Each of the 8 options in the ring becomes a real link (`<a href="/sectors/...">`) to its page, including from keyboard and touch. Keep the ring's rotate, drag and prev/next behaviour. A drag must not count as a click; use a distance threshold.
   - The WRG cursor label over the options is "Open".
   - **Bottom panel.** The description moves to the sector page, so replace the bottom detail panel with **animated sector quotes and facts**. For the active sector, show:
     - one striking short line **taken verbatim from the PDF** (attributed "From the WRG Group Profile"), or a key fact from the PDF
     - a small "Explore the sector →" link
   - The text animates on each change: words rise through a mask with a stagger, the old text fades up and out, and a gold rule draws. Cycle through 2–3 lines per sector slowly while the sector is idle and active.
   - **Never invent quotes or attribute words to real people.**
3. **Background at the bottom of the section.** Use the core-values watercolour Kathmandu skyline as a background band along the **bottom** of the `#sectors` section.
   - Make it translucent, about .3–.38 like the values section, with its top edge faded into the section.
   - Use a slow transform-only parallax.
   - It must not hurt the contrast of the quotes (pixel-sample). Add a soft veil behind the quote text if needed.
4. **Performance.**
   - Transform and opacity only. Sector pages ship only the JS they need.
   - Lighthouse on the home page and on one sector page:
     - a11y 100
     - perf ≥ 90 on desktop
     - mobile perf no worse than the current ~0.96 on the home page
   - CLS under 0.05.

## Context
- **Playwright:** in `/private/tmp/claude-501/s/805779937403/scratchpad/t3/node_modules` (`channel:'chrome'`).
- **Scratch:** `/private/tmp/claude-501/s/869784648547/scratchpad/t22`.
- **Port:** 5179.
- **HEADLESS ONLY.** Never open a visible browser window and never run `open`.
- **Ports to leave alone:** never kill 5199, 5173, 5192 or 5193.
- **Source files:** never modify `source/`.
- **Worktree setup:** run `npm ci` in your worktree if `node_modules` is missing.

## Assistant's advice
Follow every point below; they override the Spec where they conflict.
VERDICT: change

Right scope; several load-bearing defaults are missing and the drag/click rule collides with how the ring really works.

1. Ring reality: on desktop the angle is driven by scroll of a sticky runway; drag/keys/clicks move scroll via lenis (sectors.js lines 109-175). The existing `click` handler already means "click a non-active card = rotate to it". Default: cards become `<a href>` in markup (works with no JS, reduced motion, where `init()` returns early). Click on the ACTIVE card navigates; click on a non-active card calls `preventDefault` and rotates (existing behaviour); drag threshold 6px (reuse the `decided`/`suppress` flags, and call `preventDefault` on the click that ends a drag). The "Explore the sector" link and Enter on a focused card always navigate. Card `<a>` needs `draggable=false`, and keep the `aria-labelledby` heading inside it carefully (one link per card, no nested links).
2. Panel swap: replace `.ring-detail` (index.html ~532, `aria-live`) with the quote block. Set `aria-live="off"` and update text silently for the cycling lines; announce only on user-driven sector changes. Cycle every ~7s, pause on hover/focus and when off-screen. Quotes: copy VERBATIM from `.firstmate/context/profile.txt` (grep and paste; include the PDF page), no paraphrase, no attribution to people; the attribution line is "From the WRG Group Profile". Prefer stat lines (`panel-fig` values already in markup) over prose when no clean quote exists. Remove any dated specifics (stale-date rule: no "2025", "expected by", commissioning years) from quotes AND from facts; where a quote contains a date, skip it.
3. Vite multi-page: `base: './'` is kept; set `build.rollupOptions.input` to a map of `main: 'index.html'` plus 8 `sectors/<slug>.html` entries (resolve with `fileURLToPath`). Vite rewrites script/css to relative paths per page, but root-absolute `/img/...` and `/sectors/...` hrefs stay literal, so the site works only at a domain root (as today). State this in the report; do NOT convert to relative. Verify with `vite preview` that `/sectors/x.html` and `/sectors/x` both resolve; link with the `.html` form.
4. Shared shell without home JS: create `src/sector-page.js` importing only tokens/base CSS, fonts, `smooth.js`, `menu.js`, `nav.js`, `cursor.js`, `magnet.js`, `reveals.js`, plus a small `sector-page.css` (add `sectors.css`-free). Do not import `main.js`. Duplicate the nav/footer markup into each page via a tiny build-time include is overkill; default is a generator script in scratch that writes the 8 HTML files from one template and a data object, then commit the outputs. Nav links must be `/#about` etc.; the logo `/`. Copy the inline head script (has-js/js flags) but note it removes `js` after 6s unless `window.__wrg` is set: set `window.__wrg = true` in `sector-page.js`, and skip the `intro-pending` and sessionStorage intro entirely on sector pages.
5. Transition: exit overlay ~450ms then `location.href`; entry plays from CSS class on load. Handle bfcache: `pageshow` with `event.persisted` must remove the overlay, so Back from a sector never shows a stuck wipe. Skip the exit for modifier clicks, reduced motion, and when the target opens in a new tab. Back to `/#sectors`: Lenis anchor scroll must land with the 72px offset; test it.
6. Skyline band: `values-bg.avif/.webp` exist in `public/img/`. Put it as an absolutely positioned bottom band in `.sectors-section` (opacity ~.32, top edge mask fade, parallax via GSAP ScrollTrigger scrub on translateY, but only inside the section; no pinning conflict with the sticky runway: position it on the section, not inside `.sectors-runway`). Use `<picture>` with width/height set and `loading=lazy`, `aria-hidden`. Add an ivory veil behind the quote and pixel-sample contrast.
7. Content integrity: facts table with PDF page for each; use `.firstmate/context/profile.txt` plus the 18-page PDF; fix typos only. Spirits/tobacco: names and facts, no glamour. Third-party logos: none except as the PDF places them for partners (crew.md still has "captain to confirm logos" open). Unique title and description per page, one h1, alt on all images, canonical not required. Add the 8 URLs to a `sitemap.xml` only if one exists; do not create `robots` changes.
8. Merge risk: you own `index.html` lines for `#sectors` only; T21 owns `#contact`. Do NOT touch `src/main.js` unless unavoidable (sectors is already imported). `ambient.css` is shared: T21 edits the contact block (~73-86), you edit only the sectors block, so conflicts stay textual-local. Run Lighthouse on home and one sector page; check CLS under 0.05 on the quote swap by fixing the quote block min-height.

## First mate
Accepted all points. (Stand-in Sonnet reviewer.)

## Definition of done
- **Screenshots** at 1440×900 and 390×844, saved to `.firstmate/reports/t22-shots/`:
  - home `#sectors` with the quote animating, mid-animation and settled
  - the skyline at the bottom
  - the page-transition frame
  - the top and a mid-scroll view of three sector pages (energy, healthcare, international representation)
  - mobile views of one sector page
  - reduced motion and no JS

  Look at them, and check every page's text against the PDF.
- **Checks:**
  - No console errors or 404s on all 9 pages.
  - No overflow at 1440, 1024 or 390.
  - The back button works.
  - Every option link works, by mouse, keyboard and tap.
  - Contrast is sampled.
  - Lighthouse is run.
- **Facts table** in the report: every fact on the new pages, with its PDF page number.
- **Build and commit:** `npm run build` passes and `dist/` contains the sector pages. Commit on your worktree branch by exact paths, with the message "sectors: dedicated sector pages from the profile, animated quotes, skyline band".
- **Report:** write the STATUS to `.firstmate/reports/t22-sector-pages.md`, including your branch name.

## Rules
- No push, merge or deploy.
- No protected files and no new npm deps.
- Use recommended defaults and fix minor issues yourself.
- Leave no background processes running.
