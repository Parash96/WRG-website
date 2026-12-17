STATUS: done

## What changed
- index.html (generated from a scratch script, static markup): nav, intro overlay (inline stacked logo with ids), hero, about + 4 stats, values, sectors (8 panels), partnerships (3 cards), principals (2 marquee rows), contact, footer.
- src/styles: layout.css, nav.css, hero.css, about.css, values.css, sectors.css, partners.css, contact.css, imported from main.css. src/js/menu.js (mobile menu) wired in src/main.js.
- Screenshots: .firstmate/reports/t2-shots/{1440,1024,390}.png (+ -fold, 390-menu).

## Hooks for T3
- `.nav.is-scrolled`; `.intro[hidden]` (#intro, ids sun/peak-1/peak-2/shard-1/shard-2/word-white/word-rock-group); `.line > span` masks (hero h1, contact title); `.w` word spans in `.about-lead[data-scrub]`; `.num[data-to]` hold the final value; `.rule` in each `.value`; `.media > picture > img` (hover zoom uses the CSS `scale` property, so GSAP transform parallax composes).
- Sectors: default is a vertical stack at all widths. Horizontal is opt-in: add `.is-horizontal` to `.sectors` (CSS ready, panel 80vw wide, 100svh high). Pin `.sectors`; the heading sits outside it.
- Marquee: `[data-marquee]` rows each hold a visible set plus an aria-hidden `.marquee-dup`. Static fallback is a wrapped grid with the dup hidden. T3 adds `.is-live` to show the dup in a nowrap track and animate `.marquee-track`; do NOT duplicate again. `data-dir="reverse"` marks row 2.

## Decisions to flag to first mate
- Nav/footer logo is a horizontal lockup (mark + inline "WHITE ROCK GROUP" text in Manrope), because the stacked original is illegible at nav height. Wordmark text uses graphite and gold-deep (not #9C9C9C / #C8A05A) for AA. Intro keeps the stacked original geometry.
- Principals marquee excludes METTA and WRG Medtech logos (group companies, not principals): 14 logos, 7 per row.
- Headline numbers: 40 years, 8+ sectors, USD 600M, 106 MW (labelled three projects, one under construction). Highland NPR 7B appears only inside the Manufacturing panel.
- Carnival JV copy undated ("are forming"), since the profile's May 2025 date has passed.
- Trading figure "Exclusive" and Automobile figure "New-energy" are word figures (the profile has no numbers for them).
- Phone shown as +977-1-4248384 (brief); profile prints +977-14248384.
- Hero uses a portrait crop of the landscape hero image (object-position tuned). Third-party logo permission still open.
- Fonts: Manrope 700 and Cormorant 600 are not imported; nothing uses them.

## Verified (Playwright, chrome channel, build + preview)
- npm run build passes. At 1440, 1024, 390: scrollWidth == innerWidth, no off-viewport elements, 0 console errors, 0 failed requests.
- Mobile menu: Enter opens, focus moves in, Tab is trapped, Esc closes and returns focus to the toggle, aria-expanded updates.
- `git status --porcelain source/` is empty. Preview server killed.
- Not run: Lighthouse, 820 and 320 widths, reduced-motion emulation.
