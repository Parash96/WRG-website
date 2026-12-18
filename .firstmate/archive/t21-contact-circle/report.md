# T21 STATUS: done

Branch: worktree-agent-ad0ff2cc624bdd97a
Worktree: /Users/parash/.claude/worktrees/agent-ad0ff2cc624bdd97a
Commit: "contact: 3D ring of people holding hands around Let's work together"

## What shipped
- #contact: 14 flat-SVG people (6 shared symbols: adult, kurta+topi, tall, dress, sari+bun, child; tones gold / deep gold / graphite / champagne) on a 3D ring (tilt 32deg), billboarded, depth scale 0.66..1.06 and opacity 0.42..1, painted back-to-front by z-index. Ring turns once per 48s. Arms are two gold hairline strokes per pair meeting at a clasp dot, positioned between neighbours' shoulders every frame, so clasps never gap.
- Idle sway/bob per figure, a wave of raised clasps travelling round the ring every 7s, entrance rise with stagger, gold ground glow and per-figure shadow.
- Title "Let's work / together" is the real h2 (data-reveal="chars", mask-rise stagger), centred in the ring above a soft ivory veil; "together" gets a gold underline that draws in after the reveal, then the existing shimmer loop.
- Details (tel, address, Call us) sit centred under the ring. Arch photo and panning band removed; contours and sheen kept.
- Mobile (<=820): 7 figures (every other one), full-bleed stage, title scaled, details stacked.
- a11y: ring aria-hidden, sr-only sentence "Illustration: a circle of people holding hands.", data-cursor="" (no WRG label). Reduced motion and no-JS: the same static ring, drawn from the same maths at build time (inline styles), all text visible.
- Perf: one gsap.ticker callback, gated by IntersectionObserver and document.hidden; transform/opacity (plus z-index) only; will-change only on ring parts and dropped under reduced motion. Ring markup ~12.6 KB.

## Files
index.html (#contact only), src/styles/contact.css, src/styles/circle.css (new), src/js/circle.js (new), src/js/circle-math.js (new, pure layout maths shared by runtime and the markup generator), src/styles/ambient.css (contact band rules removed; ambient.js untouched), src/main.js (import + initCircle() after initPartners()), src/styles/main.css (circle.css import appended at end). source/ untouched; no vite.config.js or #sectors changes.

## Checks
- npm run build passes.
- No console errors or 404s; no horizontal overflow at 1440, 1024, 390; /#contact lands at 72px at all three.
- Lighthouse (machine under load ~10): desktop perf 0.95 / a11y 100 / CLS 0; mobile a11y 100 / CLS 0, perf noisy 0.71-0.81 because of TBT; interleaved A/B against the base commit gave equal scores (base 0.74/0.77, new 0.73/0.77).
- Contrast: title ink on ivory 15.5:1; "together" deep gold on ivory 5.6:1 (4.4:1 on darkest champagne, large text so AA 3:1 holds).
- Screenshots in .firstmate/reports/t21-shots/: d-* (1440x900) and m-* (390x844): entry05, entry15, settled, after8s, wave, reduced, nojs; d-back180.png (back view after ~26s).

## Notes
- Markup generator is a scratch script (not committed); circle-math.js holds the constants (CFG, CAST) if the ring needs retuning, then the static markup must be regenerated to match.
- Preview server on 5180 stopped; no processes left running.
