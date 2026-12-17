# T4 QA report (read-only audit, branch fm/wrg-site @ e37a391)

Tested `vite build` + `vite preview` on port 5199 (killed afterwards), Playwright with `channel:'chrome'` (scratch: /private/tmp/claude-501/s/805779937403/scratchpad/t4), Lighthouse 13 via npx. Screenshots: `.firstmate/reports/t4-shots/` (full-page and per-section at 1440, 1024, 390; reduced-motion; no-JS; intro frames; focus; menu; deep links; resize).

Note on full-page shots: `*-nm-full.png` show the pinned sectors as one very wide strip (expected artefact of the pin, not a bug). Use the per-section shots (`*-sectors-pin15/40/70/95.png`) for the pinned section.

## Scores

| | Desktop | Mobile |
|---|---|---|
| Performance | 83 | 93 |
| Accessibility | 96 | 96 |
| Best practices | 100 | 100 |
| SEO | 92 | 92 |
| FCP | 0.3 s | 0.9 s |
| LCP | 0.7 s | 3.0 s (throttled; LCP element is the intro wordmark, render delay 416 ms) |
| CLS (Lighthouse, load only) | 0 | 0 |
| TBT | 360 ms | 120 ms |

Own measurements (unthrottled, localhost, 1440): LCP 1752 ms first visit (intro plays), 748 ms repeat visit (intro skipped). CLS on load 0.0001 first visit, 0 on repeat, so intro overlay and font swap are not a problem. CLS over a full scroll session: **1.98 at 1440, 1.96 at 1024, 0.004 at 390** (see finding S1).
Fixed full-screen layers: 2 (`.bg` 1440x900, `.intro` display:none after intro), plus the 84px fixed nav and the skip link. No backdrop-filter, no blend-mode.

## Passed (verified)
- Console: 0 errors/warnings, 0 failed requests or 4xx at all 6 combinations (3 widths x normal/reduced).
- Horizontal overflow: none (scrollWidth == innerWidth at 1440, 1024, 390, and after resizing 390 -> 1440 -> 390).
- Reduced motion, desktop 1440: no `.js` class, no pin spacer, sectors stack vertically (display:block), intro display:none, marquee static, counters at final values, zero invisible elements.
- JS disabled: all content visible, no intro; images are `loading=lazy` so the full-page shot shows grey placeholders (artefact only).
- Repeat visit: intro skipped (sessionStorage `wrg-intro`), hero visible at 300 ms.
- Intro first frame is ivory (246,243,236), not white (pixel-checked frame at ~0 ms; `intro-f0..7.png`).
- Deep links on fresh load: `#contact`, `#sectors`, `#partnerships` all land with section top at 72 px, zero invisible elements. Nav clicks to partnerships/contact/about/sectors (across the 8953 px pin) land at 72 px, 0 invisible. Resize 390 -> 1440 re-creates the pin and every element becomes visible after scrolling; 1440 -> 390 removes the pin. Hero returns to opacity 1 after scrolling back to the top. No reveal got stuck.
- Keyboard: skip link is first tab stop, visible, lands on `#main`. Focus ring 2px solid `#7A5C26`, offset 3px, on every link/button; sticky nav never covers a focused element. Mobile menu: opens with focus on first link, Tab is trapped, Esc closes and returns focus to the toggle, link click closes it and scrolls. Menu is `visibility:hidden` when closed (not in tab order).
- 1024x768 pinned sectors: panels fit under the 70 px nav (image 100-668 px of 768), progress bar visible. Pin end/unpin is clean at 1440 and 1024.
- Heading order: one h1, h2 per section, h3 inside. `lang="en"`. Every `<img>` has `alt` (decorative duplicates `alt=""`, marquee dup `aria-hidden`).
- Contrast, measured: `#7A5C26` is 5.60:1 on ivory `#F6F3EC` and 4.76:1 on limestone `#E7E1D5` (AA pass at all sizes). graphite `#5E5A52` 6.19 / 5.27. ink 15.5. Gold `#C8A05A` is used only as the button fill and logo (ink text on it is about 7:1) and as no text colour. The old `#93702F` is gone.
- Copy accuracy: promoter/investor/co-owns verbs correct; Middle Mewa shown as "nearing commissioning"; 106 MW labelled "across three projects"; Carnival undated; Winona and Moutai absent; SPH dated July 2024 as in profile; typos fixed (Tripureshwor, Kathmandu, Pharmaceuticals, Samling); phone and address match.
- Motion judged: restrained and classy. Intro 1.2 s, masked headline, clip-wipe images, scroll-lit lead, counters, one pinned showpiece, marquee. Nothing gimmicky or janky seen. `transition: all` is not used anywhere.
- Protection: `git status --porcelain source/` empty; `shasum -c .firstmate/vault/checksums.txt` all 75 OK; `git diff 4113ca6 --stat -- .firstmate/crew.md` shows only the 1-line gold-deep change (ruling a).
- Licence: no `plus.unsplash.com` anywhere (CREDITS, images.json, source); all 12 stock images credited in CREDITS.md; about/values/sector-representation credited as profile images; logos covered by a trademark note. No bottle, spirit-product or tobacco imagery on the site. The two inset images in `public/img/` (`sector-energy-inset*`) are unused.

## Findings

### Blockers
None. (Gold-deep text now passes AA; no overflow; no console errors; Lighthouse a11y 96.)

### Should-fix (ranked)

S1. **Real-user CLS about 2.0 on desktop from the pinned sectors section.** The layout-shift API (`hadRecentInput:false`) reports two shifts of 1.0 and 0.98 where `.sectors.is-horizontal` goes from a 0x0 rect to a full 1440x900 rect (once on entering the pin at y~3900, once on leaving at y~11950). Lighthouse shows CLS 0 because it never scrolls, but field CLS (CrUX/Search Console) would be rated "poor". Mobile is fine. Where: `src/js/sectors.js:38` (`pin: true`) with the `pin-spacer`. Fix: try `pinType: 'transform'` or `anticipatePin: 1`, and make sure the pinned element is never `display:none/visibility:hidden` or zero-sized before the pin starts; re-measure with a `layout-shift` observer while scrolling through the whole page (script: scratchpad `cls2.mjs`).

S2. **Pin is about 10 viewports long at 1440 (pin-spacer 8953 px; 7018 px at 1024).** 1:1 scroll-to-translate over 8 wide panels feels long; each panel needs roughly 1000 px of wheel. Fix in `src/js/sectors.js:38`: `end: () => '+=' + dist() * 0.65` (about 5.2k px at 1440), and keep `scrub` at 0.6. Keep parallax `containerAnimation` as is.

S3. **Mobile LCP 3.0 s (Lighthouse, 4x CPU + slow 4G), above the 2.5 s target.** The LCP element is `#word-rock-group` in the intro SVG; the element only paints once the intro un-hides it (`.intro-pending .intro-logo{visibility:hidden}`, `src/styles/motion.css:20`), so LCP is effectively intro start time + main thread contention. Main thread on mobile: scripting 684 ms, style/layout 798 ms; JS is 154 KB (57 KB gz). Fix: skip or shorten the intro on mobile/coarse pointer (`index.html:14` head script, add `matchMedia('(pointer:coarse)')` to the `intro-pending` condition) or show the logo at opacity 1 from first paint and animate only the mask; defer `SplitText` work until after intro start.

S4. **Desktop performance 83 (TBT 360 ms, 3 long tasks, forced reflow 31 ms from `index-*.js`).** Init does SplitText + measurements in one go. Fix: in `src/main.js:~25-47` run `initReveals`/`initSectors` inside `requestAnimationFrame`/`requestIdleCallback` after the intro starts, and batch reads before writes (offsetLeft/scrollWidth reads in `sectors.js:35,53+`).

S5. **Lighthouse a11y deductions (both runs).**
 (a) `color-contrast`: scroll-lit words start at `opacity:.2` (`src/styles/motion.css:11`), about 1.3:1, flagged on every `.about-lead .w`. Intentional effect, but unlit text is unreadable for anyone who stops mid-paragraph or uses zoom/magnifier. Fix: raise the floor to about `.38`, which still reads as "unlit" but keeps it legible.
 (b) `label-content-name-mismatch` on both brand links (`index.html:25`, `index.html:214`): visible SVG text renders as "WHITEROCK GROUP" because the two `<tspan>`s have no space between them, while the `aria-label` is "White Rock Group, back to top". Fix: put a literal space between the tspans (or `xml:space="preserve"`), and make the label start with the visible text; consider dropping the inner `role="img" aria-label` on the SVG since the link already names it.

S6. **Mobile tap targets under 44 px.** Footer nav links 19 px high (`src/styles/layout.css:71`), contact `.link` phone and site 30 px (`layout.css:57`), menu footer phone 19 px high, brand links 34/40 px high, `Menu` toggle 99x44 (ok). Fix: `.footer nav a, .link, .menu-foot a { display:inline-flex; align-items:center; min-height:44px }` (keep the underline sweep on a pseudo-element or `padding-block`).

S7. **Copy: facts that are derived or that may now be stale (client to confirm).**
 - `index.html:63` "8+ Sectors": the profile never says this; 8 is just the number of panels (and the profile lists about 7 categories). Fix: "8 sectors" only if the client agrees, else drop to three figures plus "40 years", or relabel as "Business sectors".
 - `index.html:63, 107` "106 MW": sum of 23.5 + 9.51 + 73.5 = 106.51 MW, not stated in the profile, and the group is a promoter/investor in these projects, not sole owner. Label is already "across three projects"; add "combined installed capacity" so it is not read as the group's own generation.
 - `index.html:106` "Middle Mewa ... now nearing commissioning": profile says 80% complete at Dec 2025, commissioning mid-2026. Today (Dec 2026) that may be out of date. Confirm status.
 - `index.html:180` Carnival "we are forming a joint-venture": the profile expected registration by end of May 2025. Confirm status; wording is currently safe but possibly stale.
 - `index.html:63` / `97` "in the last five years" is relative to the 2025 profile. Fix: "in the five years to 2025" or confirm.
 - `index.html:86` "every business in the group is held to the same standard of work" is an editorial claim not in the profile. Fix: drop, or reword from the Values text ("rather be best than biggest").

S8. **Imagery that mismatches the story.** `sector-representation` (panel 1, `index.html:91`) is a recognisable Chicago skyline (noted in T1b); the alt says "beside the sea" but it is a lake, and the panel is about Nepal representation. `sector-automobile` shows a North American highway and a US-liveried truck for "new-energy municipal vehicles" in Nepal. Fix: swap panel 1 for a Kathmandu/Himalaya-related image (a profile image if one is large enough) and use a neutral or municipal-vehicle image for panel 8; correct the alt text either way. Also soften: the manufacturing and automobile 1600 px images look noticeably soft at panel size (screenshots `1440-sectors-pin40.png`, `1440-sectors-pin95.png`); re-export at higher quality.

S9. **SEO 92: no robots.txt** (`preview` serves index.html for `/robots.txt`, Lighthouse reports 211 errors). Fix: add `public/robots.txt` (`User-agent: *` / `Allow: /`); also add `og:image`, `og:url`, `twitter:card` and a canonical once the domain is known (`index.html:6-12`).

### Nits
N1. Fonts are not preloaded (`@fontsource` CSS imported via JS, `src/main.js:1-6`); no CLS observed, but add `<link rel="preload" as="font" type="font/woff2" crossorigin>` for Cormorant 400 and Manrope 400 for faster first text.
N2. `.media img` hover `scale` still runs under reduced motion (only transition duration is cut, `layout.css` end). Wrap in `@media (hover:hover) and (prefers-reduced-motion:no-preference)`.
N3. No `touch-action: manipulation` / `-webkit-tap-highlight-color` set (web-design-guidelines, Touch). Add to `a, button` in `base.css`.
N4. Brand names and numbers could use `translate="no"` and `&nbsp;` ("USD&nbsp;600M", "EUR&nbsp;25M", "NPR&nbsp;7B") so figures never wrap (`index.html:63, 97, 117, 127`); stat figures could add `font-variant-numeric: tabular-nums`.
N5. `.menu` is a `div` with `aria-label` and no role (`index.html:32`); use `role="dialog" aria-modal="true"` or drop the label. Closed menu is hidden via visibility, fine.
N6. Trading panel figure "Exclusive / distribution rights in Nepal" (`index.html:147`) is vague and could be read as applying to the tobacco line only or to everything; reword to name the brands or drop.
N7. Manufacturing panel says "beverage manufacturers" where the profile says "alcoholic beverage"; this matches the agreed understated approach, just flagging as an intentional softening the captain should be aware of (`index.html:126`).
N8. Unused assets in `public/img/`: `sector-energy-inset-480.webp`, `sector-energy-inset-2-342.webp` (ship in dist for nothing).
N9. Marquee second row is cut hard at the right edge at 1440 in the `1440-principals.png` frame (mask gradient only 8%); fine, but the first row has 7 logos and reads a little sparse next to the second row; optional spacing tweak.

## STATUS
STATUS: done. No blockers; 9 should-fix, 9 nits. Server on 5199 killed (PID 22985), no background processes left (checked ps and lsof). No project files modified except `.firstmate/reports/` (t4-qa.md and t4-shots/).
