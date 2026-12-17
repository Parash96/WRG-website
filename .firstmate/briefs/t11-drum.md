# T11 — Circular 3D picture marquee (drum), replaces the word band (crewmate, skilled, sonnet)

## Captain's intent
"use the circular 3d effect of pictures from https://www.awwwards.com/sites/almost-human-tech and use it in my website as infinite marquee which moves in a circular manner replacing the normal marquee from right to left … The website right now is plain and boring."

## Reference (first mate captured almosthuman.tech in Chrome; frames in /private/tmp/claude-501/s/805779937403/scratchpad/ah/ — home-6000.png, strip0-2.png)
A belt of picture cards on a slowly turning **3D cylinder (drum)**, seen from the front through CSS perspective:
- each card: `translate3d(x,0,z) rotateY(angle)` on a ring of radius R (~1490px at 1440 wide), perspective ~1800px, whole belt tilted ~6deg; cards all the same height (~120px at 1440, ~174px on phones), width from the picture's aspect ratio, ~16px gap; ~27 cards make the drum about as wide as the content column.
- cards on the far side face the viewer from inside, faded (and softened) so the front row stays clean; edges of the drum visibly curve away.
- entrance: cards glide in as one flat line, then the line curls into the cylinder (curvature 0 → 1/R) while it spins in.
- then it turns slowly (~3.4 deg/s), and follows the pointer slightly while hovered.
- reduced motion: finished cylinder, still.
- only front cards load eagerly; others load after page load.
Do NOT copy their code; implement this construction yourself with GSAP/rAF.

## Spec (WRG)
In your worktree (branch from `fm/wrg-site` 64ffb21). Replace the kinetic outlined-word band (the right-to-left marquee between hero and about; find it in index.html/`src/js/` — T7 added it) with a **drum section** of WRG pictures:
- Cards: all WRG photos in `public/img/` (hero, about, values, contact, sector-*, partner-*), each used 1–2×, ~20–27 cards; full colour (classy, slight warm grade allowed via pre-processing, no CSS filter animation); rounded 10–14px corners, thin ivory border, soft shadow under the front row.
- Above or below the drum: a short caption line in the site's style, e.g. sec-label-like small caps "Across Nepal — energy · infrastructure · healthcare · trade" (no new facts).
- Motion: entrance curl when the section scrolls into view (once); continuous slow rotation (infinite); **scroll velocity** temporarily speeds the rotation (cap 3×, eases back); pointer over the drum nudges its yaw/tilt (±4deg, lerped); pause when off-screen or tab hidden.
- Far-side cards: opacity fade by angle (no animated `filter`; if softening is wanted, use a pre-blurred static copy or skip).
- Mobile: smaller R and card height per the reference ratio; touch drag to spin with inertia (`touch-action: pan-y`).
- Reduced motion / no-JS: a static, readable row of pictures (no hidden content, no horizontal page overflow).
- `aria-hidden` the decorative drum, or give it `role="img"` with an aria-label; images `alt=""` if decorative.
- Clip on the drum stage so nothing causes horizontal overflow; no `overflow:hidden` on the preserve-3d element itself.
Files you own: the band/drum markup block in index.html (between the hero and `#about` sections — don't touch either section's open/close lines), a new `src/js/drum.js`, `src/styles/drum.css` (import from main.css), the band's old JS/CSS (remove them), and adding `initDrum` to `src/main.js` (one import + one call, placed after the existing idle chain inits). Don't touch cursor.js, hero, about, values, sectors, partnerships, contact.

## Context
`.firstmate/crew.md`, `.firstmate/context/design-v2.md`, `.firstmate/reports/t9-integrate.md` (perf lessons). Playwright: /private/tmp/claude-501/s/805779937403/scratchpad/t3/node_modules (channel:'chrome'); sharp: ../t1b/img-tools. Scratch: /private/tmp/claude-501/s/805779937403/scratchpad/t11. Port 5193 is taken — use 5190. Never kill 5199/5173/5192/5193/5194.

## Assistant's advice
(filled after review)

## Definition of done
- `npm ci` then `npm run build` pass; no console errors.
- Screenshots 1440 + 390: entrance mid-curl, settled drum, mid-rotation, reduced-motion → `.firstmate/reports/t11-shots/`; compare with the reference frames and iterate until it reads as the same circular 3D belt.
- Frame p95 ≤ 20ms at 1440 while the drum turns; CLS < 0.05; no horizontal overflow at 1440/1024/390.
- Commit in your worktree by exact paths: "drum: circular 3D picture marquee replaces word band".

## Rules
- No merge/push/publish; nothing outside your worktree/scratch. No protected files, no new deps (`npm ci` only).
- Don't ask the captain; BLOCKED if needed. STATUS block → `.firstmate/reports/t11-drum.md` in your worktree; return it with worktree path + branch. No background processes left.
