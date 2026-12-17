STATUS: done. Branch fm/t7-visual, worktree /Users/parash/.claude/worktrees/agent-a33c1669f0e01a1b2. Commit "visual v2: aurora, contours, char reveals, arch images, kinetic band, cursor".

Built (everything except #values/#sectors, which are byte-identical):
- Aurora: canvas 2D radial-gradient blobs (4, phones 2), drawn at 1/4 res, 30fps, paused on document.hidden, one still frame in reduced motion. No blur.
- Contours: JS-built inline SVG, ~32 paths (hero + contact), draw-in once (dashoffset), then translate only on scroll.
- Champagne seams: partnerships stone->champagne->transparent gradient, footer gradient + gold hairline, band tint.
- Hero arch: clip-path inset(... round R R 0 0) wipe on entrance; on scroll the radius shrinks R->28px and the frame scales 1.16 (origin right). It opens but is not full-bleed. Hero H1 keeps the line reveal (no char split, LCP intact).
- Char reveals (3D tilt, SplitText aria:auto, revert on done): partnerships h2, contact title. About lead keeps scroll-lit words.
- Shimmer: .shimmer on 3 words (hero, partnerships, contact). T8 may use at most 2.
- Arch + hover frame: about and contact images are arches; about, contact, partner cards use .media--hover (zoom 1.04, gold wash 12%, gold frame drawing).
- Kinetic band: one, between hero and about, outlined serif of the 8 sectors, scroll-velocity boost capped 3x, word fills on hover; aria-hidden; static wrapped under reduced motion/no JS.
- Cursor: dot + lerped gold ring, fine pointer >=821px only, native cursor kept, ring grows on links/images, label from [data-cursor]. No data-cursor set on my images (they are not clickable).
- Nav hides on scroll down, shows on up, never while focused or menu open; scroll-progress hairline; .sec-label (01 About, 04 Partnerships, 05 Contact).

API for T8 (src/js/reveals.js):
- revealLines(el, opts), revealChars(el, opts): hide contents, play when el reaches start ('top 85%'), or at once with {immediate:true}. opts: start, immediate, delay, stagger, duration, onDone. Returns the timeline (null under reduced). SplitText reverted when done; any em[data-shimmer] inside gets .shimmer then. Call after fonts ready. Declarative: data-reveal="lines" | "chars" is handled globally (hidden state in motion.css).
- Classes: .arch, .media--hover, .shimmer, .sec-label > .sec-no + .sec-rule (rule draws in globally; numbers 02 Values, 03 Sectors left to T8), [data-cursor="View|Drag"]. smooth.js exports unchanged.
- Note: .js .sec-rule starts scaleX(0) and reveals.js draws every .sec-label rule.

Checks (vite preview, port 5197, killed):
- build passes; 0 console errors/warnings; 0 404s at 1440 + 390 (normal, reduced, no-JS).
- Scroll frame timing 1440 (headless, wheel scripted): p50 16.7ms, p95 16.8ms, p99 33ms. 390: p95 16.8ms.
- CLS 1440 0.0014, 390 0.010 (no single shift >0.01). No horizontal overflow at 1440/1024/390.
- Lighthouse desktop: perf 91, a11y 100 (LCP 0.6s, TBT 240ms). Mobile: perf 100, a11y 100.
- Deep link /#contact and nav clicks land at top 72px (as T6). Nav stays visible while holding focus; Tab to hidden-nav content not covered.
- Reduced motion: no cursor, aurora static, band static wrapped, all content visible.
Shots: .firstmate/reports/t7-shots/ (1440 + 390: hero t0.3/t1.2/settled/scroll50, band, about, partnerships, contact; reduced + no-JS full pages).
Not done/caveats: hero arch is not truly full-bleed; no real-mouse headed run (headless Chrome); desktop TBT 240ms is the main perf cost.
