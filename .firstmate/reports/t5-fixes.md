# T5 fixes

STATUS: done (commit on fm/wrg-site, "fix QA findings: pin CLS, mobile LCP, a11y, SEO"). No blockers.

## Before -> after
- Scroll CLS at 1440 (T4 cls2.mjs): 1.98 -> 0 (no shifts). 390: 0.004 -> 0.
- Pin: replaced ScrollTrigger pin with a sticky runway (`.sectors-runway`, desktop + motion only; no pin-spacer). Length 8053 px -> 5234 px (0.65 of track).
- Lighthouse desktop: perf 83 -> 99, a11y 96 -> 100, SEO 92 -> 100, LCP 0.7 -> 0.7 s, TBT 360 -> 10 ms.
- Lighthouse mobile: perf 93 -> 100 (94-99 across runs), a11y 96 -> 100, SEO 92 -> 100, LCP 3.0 -> 0.9 s (up to 1.4 s in noisy runs), TBT 120 -> 80 ms (run-to-run noise 80-300 ms; the ScrollTrigger.refresh on load is the remaining long task).
- Mobile 390 first load: no intro (intro-pending not set). No horizontal overflow at 1440/1024/390.
- Checks: nav clicks and deep links (#contact, #sectors, #partnerships) land at 72 px, 0 hidden elements; 0 console errors/warnings; reduced motion: no runway, stacked sectors, all content; no-JS: all content visible. `git status --porcelain source/` empty.

## What changed
1. sectors.js/sectors.css: sticky runway, scrubbed trigger on runway, onFocus maths kept, refreshInit resizes runway, cleanup unwraps.
2. Mobile/coarse: intro skipped (head script); hero preload now one link with imagesrcset (new hero-1200.avif added); mobile hero lede is visible at first paint (it was the LCP element, hidden until JS), eyebrow/cue fade in by CSS; hero entrance plays at once when no intro.
3. main.js: background, magnet, marquee deferred to chained idle callbacks; a single debounced ScrollTrigger refresh; sectors/reveals stay synchronous.
4. A11y: scroll-lit words .5 (gold em words .75); brand links aria-label "White Rock Group" with aria-hidden SVG and a space between tspans.
5. Tap targets 44+ px (footer, contact links, menu phone, brand) via padding/negative margin on coarse/<=820.
6. Copy: lede replaced with "Here is where the group works, from international representation and hydropower to healthcare and new-energy vehicles."; "in the five years to 2025"; nbsp in USD/EUR/NPR figures; 106 MW label kept.
7. SEO: robots.txt, canonical, og:url, og:image (absolute), twitter:card.
8. Images: representation -> boardroom (john renzzel), automobile -> blue city bus (Msganaw Wogaso), both Unsplash, credited in CREDITS.md and images.json, alts fixed; p01_0 profile credit removed. Hover scale gated behind no-preference; tap-highlight/touch-action added. Font preload skipped (hashed filenames).

## For the captain
- Is Middle Mewa still "nearing commissioning" in Dec 2026? Was the Carnival JV registered?
- Both swapped photos are generic stand-ins (a meeting room, a bus in a non-Nepal city); real WRG photos would be better.
- Unused: public/img/sector-energy-inset*.webp.
- Shots: scratchpad/t5/shots/ (after-*.png).
