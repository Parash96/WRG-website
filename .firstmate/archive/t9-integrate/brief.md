# T9 — Integrate v2 + polish + QA (crewmate, skilled, sonnet)

## Captain's intent
"use more animations in text, images and background … What we stand for: just the titles and open description when clicked … Where we work can be a round 3d animation … the website looks plain. Change it so it looks attractive to the end user." T7 (global visual) and T8 (values accordion + 3D ring) were built in parallel and are now merged on `fm/wrg-site` (26e45d9). This task makes them one coherent site and checks it.

## Spec
Work in /Users/parash/orca/workspaces/parash/krill (branch `fm/wrg-site`). Read `.firstmate/context/design-v2.md`, the T7 report (`/Users/parash/.claude/worktrees/agent-a33c1669f0e01a1b2/.firstmate/reports/t7-visual.md`) and the T8 report (`/Users/parash/.claude/worktrees/agent-a048b2268444c92a7/.firstmate/reports/t8-sections.md`). First mate merge screenshots: `/private/tmp/claude-501/s/805779937403/scratchpad/merge-shots/`.
Fix these integration issues, which the first mate found:
1. **Broken word wrap in the sectors detail title.** At 1440 "Energy & Hydropower" wraps mid-word ("Hydropowe / r"). The char split must keep words intact: SplitText `type:'words,chars'` with word wrappers set to `white-space:nowrap` / `display:inline-block`, or a line reveal. Check all 8 titles at 1440, 1024 and 390.
2. **Section labels.** Values and Sectors use the old "OUR VALUES" / "SECTORS" eyebrows. Switch them to T7's `.sec-label` pattern (`02 — Values`, `03 — Sectors`, with `.sec-no`/`.sec-rule` drawing in) so the numbering runs 01–05 consistently.
3. **Hard seam above Values.** Under design v2, sections should blend through soft gradient seams. Right now the About → Values join is a hard edge (champagne band ends, then flat stone). Check every section join and smooth them.
4. **Cursor contract.** Give the ring stage `data-cursor="Drag"` (fine pointers) and give side cards and value headers appropriate cues. The cursor must never sit over text in a way that hurts legibility (e.g. hide the ring when it is over open accordion text).
5. **Ring presence.** At 1440 the ring sits small with a lot of empty space above it. Make it the showpiece: larger radius/cards that fill about 60–70% of the viewport width, a subtle floor reflection or soft shadow ellipse, and slightly stronger depth (back cards dimmer). Keep it classy and keep frame timing.
6. **Hero image sharpness.** Check that the hero arch uses the 2400w AVIF/WebP on desktop at DPR 1 and 2 (srcset/sizes correct), so it isn't upscaled or soft.
7. Run a full QA pass, like T4 but shorter:
   - Lighthouse on desktop and mobile.
   - Console errors, 404s, overflow at 1440/1024/390.
   - Reduced-motion and no-JS full pages.
   - Deep links (#values, #sectors, #contact) and nav clicks.
   - Keyboard: accordion, ring arrows and buttons, menu.
   - Scroll CLS.
   - Frame timing during scroll and ring rotation.
   - Fix anything that falls short of the bar: a11y 100, perf ≥ 90 desktop and mobile, CLS < 0.05, no errors.
Out of scope: new sections, copy changes (except labels), new images.

## Context
- `.firstmate/crew.md` (quality bar). Ports 5173/5192/5193 belong to other projects, and 5199 is the captain's preview, which serves dist/. Build and preview from a scratch `--outDir` on port 5195, and only rebuild dist/ (`npm run build`) as your very last step.
- Playwright is installed in /private/tmp/claude-501/s/805779937403/scratchpad/t3/node_modules (channel:'chrome'). Scratch: /private/tmp/claude-501/s/805779937403/scratchpad/t9.

## Assistant's advice
Follow every numbered point below; they override the Spec where they conflict.
VERDICT: go (with these additions)
1. Read the merged local copies `.firstmate/reports/t7-visual.md` and `t8-sections.md`, not the agent worktree paths, which may be gone.
2. Hidden blocker for "a11y 100": T8 measured desktop a11y at 97. Lighthouse catches `.hero-lede` mid-fade, so its contrast fails. Fix: the lede enters with y/clip-path only (opacity stays 1), or it's fully visible before the hero timeline starts. Re-run Lighthouse desktop three times; the result is timing-dependent.
3. Perf ≥ 90 is at risk: T7 alone had desktop TBT 240ms and perf 91, and T8's ring init is now added. Init the ring when it comes near (IntersectionObserver with rootMargin ~100vh, or idle). Keep the cursor and band in the idle chain. Measure TBT before and after.
4. Labels (item 2): About's label is the section's `<h2>` (index.html:67), but Values and Sectors already have real h2s. Make their labels `<p class="eyebrow sec-label">` so there's still exactly one h2 per section and heading order stays valid. Number them 02/03 with Partnerships 04 and Contact 05 (already done).
5. Wrap fix (item 1): use SplitText `type:'words,chars'`, `wordsClass` with `display:inline-block; white-space:nowrap`, and `revert()` the old split before splitting the next detail title. Check all 8 titles at 1024 too, where the title column is narrowest.
6. Ring size (item 5): the sticky stage is 100svh, and the ring, the detail panel, the counter and the 72px nav must all fit. Size cards from `min(vw, svh)`, not vw alone, and verify at 1024×768 and 1440×900 that the detail panel stays on screen. Keep perspective at least about 2.2×R, or the front card balloons. Make the floor shadow a static radial-gradient ellipse. No `-webkit-box-reflect` and no filter: either one flattens 3D or costs frames.
7. Seams (item 3): use fixed-height pseudo-element gradients (~15–20vh) at section tops and bottoms. Never use a section-wide gradient on #sectors: its runway is about 5 viewports tall, so the gradient would stretch. No `overflow` on runway ancestors, or sticky breaks.
8. Hero sharpness (item 6): `sizes="46vw"` ignores the entrance scale (1.18) and the scroll scale (1.16). Set desktop sizes to about `64vw` so DPR 1 still picks a big enough file, and update the matching `imagesizes` on the preload. With no new images allowed, DPR 2 at full open can top out at 2400w; report it rather than upscale.
9. Cursor (item 4): T8 kept the native grab/grabbing cursor on the stage. Keep that, and add `data-cursor="Drag"` as the ornament only. Over `.value-body` and other text, the ring shrinks to the dot (it doesn't hide the native cursor).
10. Reuse the T4/T6 scripts for CLS, deep links and nav clicks, including `#values` while an accordion item is open and the anchor landing after the ring runway. Run with a production build (the dev server shows a false CLS of 0.57).

## First mate
Accepted all points.

## Definition of done
- All 7 items fixed and verified.
- Screenshots in `.firstmate/reports/t9-shots/`: hero, about, values closed and open, ring at 3 states, partnerships and contact, at 1440 and 390, plus reduced-motion and no-JS full pages. You have looked at them.
- Scores table before → after.
- `git status --porcelain source/` is empty.
- Commit exact paths: "integrate v2: labels, seams, ring presence, wrap fix, QA".

## Rules
- Do not merge, push, publish, or delete anything outside this worktree/scratch.
- Never edit protected files (.firstmate/crew.md, package.json, package-lock.json, README.md, source/). No new deps.
- Do not ask the captain. If blocked, return BLOCKED: <decision, options, recommendation>.
- End with the STATUS block and write it to .firstmate/reports/t9-integrate.md too. Leave no background processes of yours running.
