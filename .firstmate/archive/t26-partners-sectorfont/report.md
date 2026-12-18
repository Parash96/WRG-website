# T26 STATUS: done

Branch: `worktree-agent-a4785cf9e6fa9868d`
Worktree: `/Users/parash/.claude/worktrees/agent-a4785cf9e6fa9868d`
Commit message: "partnerships: WRG core card and gear background; sector pages: one type scale"
Not pushed, merged or deployed. Merge T26 before T25.

## What changed
- `index.html` (`#partnerships` only):
  - The core is now a real `<button class="p-core" data-cursor="View">` with `aria-expanded` and `aria-controls="pcard"`.
  - Added a fifth `.p-details` entry: "The Group", "White Rock Group", "Kathmandu, Nepal". The summary reuses the hero lede wording: "One of Nepal's most prominent business conglomerates, with interests from hydropower and construction to healthcare and distribution."
  - Added the gear SVG.
  - The mobile hint now reads "Tap a partner, or the White Rock mark, ...".
- `src/js/partners.js`:
  - The core uses `active = -2` (`CORE`) and shares the same handlers and the same card as the partners: hover, focus, click, Esc, and outside tap (which treats `.p-core` as inside).
  - Opening it highlights all four lines, stops the orbit (`spdT = 0`) and plays the disc pulse.
  - Card placement tries `['b','t']` only, with the four partners as obstacles. It may slide sideways along the core, arrow still on the mark, to clear a partner, and may overhang the stage by up to 70px. On mobile it uses the same in-flow card as the partners.
  - The gear layer pauses with `.p-off`, which is now also set on the section.
- `src/styles/partners.css`: gear layer, core button reset and focus ring, and `.p-list { pointer-events: none }` with `.p-node { pointer-events: auto }`. Without this, the list covered the core and swallowed the hover.
- `src/styles/sector-page.css`: the type scale (below).
- `CREDITS.md`: one note saying the gear illustration is original work.
- `scripts/gen-sectors/*`: no change needed. `gen.mjs` has no inline font-size. I ran the generator and it produced zero diff in `sectors/*.html` and the ring block, so there is no drift.

## Gear illustration
- It is an inline SVG with hand-generated paths from a dev-time node script, which is not committed. There is no `<image>`, no raster and no external fetch. Nothing from Dreamstime was downloaded, traced or named anywhere.
- Eight gears with z = 32, 20, 24, 16 (left) and 28, 16, 24, 20 (right), one module m = 10. Centre distance is r1 + r2. The two clusters are trees, so there are no odd cycles. Teeth are phase-aligned so a tooth sits in the neighbour's gap (`u_c = 0.5 - u_p`).
- Adjacent gears turn in opposite directions. Turn time is 15 s per tooth (z = 32 takes 480 s, z = 16 takes 240 s), so the speed ratio is z2 / z1.
- Animation is CSS `rotate` only, with `transform-box: fill-box`. It pauses off-screen, and under reduced motion nothing animates.
- "PARTNERSHIP · CONNECTION" sits on two static `textPath` arcs of a static ring: the top arc reads clockwise and the bottom arc reads left to right, both upright.
- Hairline links with slowly pulsing nodes run from the gear hubs to the ring.
- The layer is `opacity: .42`, `aria-hidden`, `pointer-events: none`, behind the orbit, with a top and bottom edge fade. The card and partner discs are opaque.

## Type scale
All tokens are defined on `.sector-page` in `sector-page.css` only. The global `--fs-*` tokens are untouched.

| Token | Value |
|---|---|
| `--fs-body` | clamp(1rem, .96rem + .2vw, 1.125rem) |
| `--fs-label` | .78rem, with `--ls-label` .16em |
| `--fs-h3` | clamp(1.6rem, 1.3rem + 1vw, 2.2rem) |
| `--fs-h2` | clamp(2.1rem, 1.6rem + 2vw, 3.2rem) |
| `--fs-h1` | clamp(2.8rem, 1.5rem + 4.5vw, 5rem) |
| `--fs-stat` | clamp(2.8rem, 1.9rem + 3.4vw, 5rem) |
| `--fs-stat-sub` | clamp(1.25rem, 1rem + 1vw, 1.75rem), for stat prefix, unit and suffix |

- `grep font-size` on `sector-page.css` finds only `var(--fs-*)` values. There are no em or clamp literals. `gen.mjs` has no font-size.
- Body size now covers the lede, `.sp-lead` (Manrope, not serif), prose, `.co-desc`, facts, `.sp-label`, captions, chips and buttons.
- Labels cover eyebrow, `sec-no`, `sp-cos`, `co-tag`, the crumb, `sp-brands-t` and the logo-card captions.
- h3 covers company names, step titles and numbers, the pager name, `.co-mark p` and the step-type panel.
- The `.co-name` split-title variant is gone, and `.sp-word` is now the same size as the stat.
- All eight pages are generated from one template, so section order and spacing are shared. I did not merge the content-driven company-block variants (wide, pin-swap, stack).

## Typography audit (computed styles, all 8 sector pages, headless Chrome)
Nav, menu overlay and footer are shared site components and are excluded. They are listed as "shell" for transparency.

| Width | Size and family | Role | Count |
|---|---|---|---|
| 1440 | 12.48px Manrope | label (`--fs-label`) | 121 |
| 1440 | 18px Manrope | body (`--fs-body`) | 1120 |
| 1440 | 28px Cormorant | stat prefix/unit (`--fs-stat-sub`) | 19 |
| 1440 | 35.2px Cormorant | h3, step title, pager name | 71 |
| 1440 | 51.2px Cormorant | h2 | 46 |
| 1440 | 79.36px Cormorant | stat figure | 48 |
| 1440 | 80px Cormorant | h1 | 16 |
| 390 | 12.48px Manrope | label | 121 |
| 390 | 16.14px Manrope | body | 1120 |
| 390 | 20px Cormorant | stat sub | 19 |
| 390 | 25.6px Cormorant | h3 | 71 |
| 390 | 33.6px Cormorant | h2 | 46 |
| 390 | 44.8px Cormorant | h1 and stat (both at their clamp minimum of 2.8rem) | 64 |

- The page set is exactly the 7 token values at 1440 and 6 at 390. Nothing else remains.
- Shell sizes, listed only for completeness: 12.1/13/14/15/17/31.4px.
- Raw output: `/private/tmp/claude-501/s/869784648547/scratchpad/t26/audit.txt`.

## Checks
- `npm run build` passes.
- Console errors, HTTP errors (404s) and horizontal overflow: none on all 9 pages at 1440, 1024 and 390 (Chrome), and none at the other configurations below (checked at one size per engine and device).
- Lighthouse accessibility: 1.0 on `/`, `/sectors/healthcare.html` and `/sectors/energy-hydropower.html`, run on the dev server.
- Contrast on `.pcard`: tag #7A5C26 on #FBF8F1 is 5.85:1, body #3A372F is 11.2:1, name is 16.2:1. The region text is graphite #5E5A52, about 6.5:1, from the existing partner card (not recomputed).

Cross-browser run (core hover, leave, click pin, Esc, keyboard focus, outside and tap-toggle, partner card, gear animation running, core is the hit target, errors and overflow on all 9 pages):

| Engine | Result |
|---|---|
| Chromium desktop 1440 | pass |
| WebKit desktop (Safari) | pass for hover, click, Esc and partner hover. Keyboard: the core opens on focus-visible and Esc closes it (checked on a fresh page load). After mouse clicks, programmatic `focus()` is not `:focus-visible` in Safari; the partners behave the same. |
| Firefox desktop | pass |
| Firefox at 390 | pass |
| WebKit iPhone 15 | pass (tap opens, outside tap closes, tap toggles, switches to a partner) |
| WebKit iPad | pass |
| Chromium Pixel 7 | pass |

- Features used: CSS `mask-image` (with the `-webkit-` prefix), `transform-box: fill-box`, `:where()`, SVG `textPath` with `href`, `aspect-ratio`. All work in Safari 15+ and Firefox. The ones I tested directly were gears turning, text paths and masks, in Safari and Firefox.
- The headless run does not test the physical Safari Option-Tab quirk.

## Screenshots (`.firstmate/reports/t26-shots/`, JPEG)
- `partners-settled-{1440,390}.jpg`, `partners-core-{1440,390}.jpg`, `partners-partner-{1440,390}.jpg`.
- `sector-{energy-hydropower,healthcare,manufacturing-distilleries}-{1440,390}-{top,mid,companies}.jpg`.

## Notes
- No new npm dependencies. `source/`, `package.json` and the lockfile are untouched. The dev server on 5175 was stopped. Scratch files are in the scratchpad dir and are deleted below.
- Limitations: the gear background is cropped by `preserveAspectRatio="slice"` on narrow screens, so on phones only the central ring and nearby gears show. It looks fine in the 390 shots.
