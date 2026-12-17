# Assistant review — t9-integrate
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
