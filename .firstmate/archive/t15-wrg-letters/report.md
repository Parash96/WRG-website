# T15 STATUS: DONE

Only `src/styles/hero.css` changed (fall code in hero.js untouched).

## Changes
- Letter height `--lh`: min(62vh,40vw) -> min(57.5vh,37vw). 558/496/410 px -> 518/460/379 px at 1440/1280/1024 (-7.2%, -7.3%, -7.6%, inside the 8% limit).
- Poses (vw based, so 1440/1280/1024 share them; no extra media queries were needed): W left 1.5vw, rot -3deg; R left 42.5vw, rot 5deg; G left 65.5vw, rot -4deg; small stagger (W/G low, R raised). Neighbours overlap about 12-15%.
- Tone: W/G #E0D0B1 (was #E3D5BA), R #D7C49F (was #DECEAE); the pair stays separable.
- Column: top = nav + .5rem, height 50% of hero (was full), left 47%, cards 26vw clamp(280,400) (was 32vw, 480), drum centre, frame and label at 50%, mask fade 16%/84%. The lower half of the hero is now free for the letters.
- Mobile (<=820): letters 36vw tall as a row below the column (W/R/G 1vw/43vw/64vw, tilts <=3deg), hero bottom padding makes room, column shortened (1.7 cards + label room) so letters start just under the first screen (hero 1006px tall; letters top ~y 830 of 844). Label gets its own 2.25rem strip so it no longer sits over a card.

## Visibility, % of letter-coloured pixels left with the column shown (magenta test fill, one letter at a time, column display:none vs shown; same at 5.5/6.7/7.9 s so independent of the card step)
| size | W before -> after | R before -> after | G before -> after |
|---|---|---|---|
| 1440x900 | 100 -> 100 | 64 -> 85 | 52 -> 85 |
| 1280x800 | 100 -> 100 | 64 -> 83-84 | 51 -> 83 |
| 1024x768 | 100 -> 100 | 64 -> 86 | 51 -> 88 |
| 390x844 (full hero) | 55 -> 100 | 9 -> 100 | 55 -> 100 |
Before: crop by rotated bbox, W left 27% and bottom 21%, G right 13% and bottom 18%. After: W 0% left, bottom 4.6%; R bottom 3%; G right 0% (2.5% at 1024), bottom 8%; mobile all under 1%. Text over the letters is thin glyphs and not counted (accepted per advice).

## Checks (vite preview of dist, headless Chrome)
- Console errors / 4xx: none at all 4 sizes. scrollWidth == viewport at all 4. CLS 0.0002 / 0.0003 / 0.005 / 0.003.
- Contrast (worst background pixel under each text, copy hidden): eyebrow 6.6, lede 6.4-7.2 (9.1 mobile), scroll cue 11.3, label 9.7-9.8 (8.7 mobile), index 7.1 (6.6 mobile), H1 lines 11.3-14.9, gold italic em static #7A5C26 on the darkest letter about 3.7 (large text, needs 3; the existing shimmer peak is a brief lighter highlight as before).
- Reduced motion and no JS: settled pose shown (reduced-1440.png, nojs-1440.png).
- Viewed: W, R, G each read clearly at all 4 sizes.

## Shots: .firstmate/reports/t15-shots/
settled-{1440,1280,1024,390}.png, hold-{...}.png, reduced-1440.png, nojs-1440.png, mobile-hero-full-390.png.

## Notes
- The column is now a shorter window (one framed card plus a faded neighbour each side), a deliberate tradeoff.
- Scratch dev/preview on 5186 stopped; no background processes left.
