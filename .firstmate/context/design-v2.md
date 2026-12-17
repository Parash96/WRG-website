# Design v2: "Gilded Himalaya" (shared direction for T7 + T8)

Captain (2026-12-17): "use more animations in text, images and background as well. What we stand for part needs just the titles and open description when clicked. Also use animation to showcase these options. The where we work section can be a round 3d animation. Also the website looks plain. Change it so it looks attractive to the end user."

Keep: light ivory base (#F6F3EC), logo gold, Cormorant Garamond + Manrope, all copy/facts as they are now (no dated details, no logo marquee, no stand-in photos).

## What changes: from plain to rich, still classy
- **Depth in the background.** The page gets an animated "gilded aurora": 3–4 large blurred warm-gold/champagne/rose-sand blobs drifting slowly. Use a canvas 2D layer, or CSS transform-only blobs that are pre-blurred once (never animate `filter`). Add a faint **topographic contour-line** SVG pattern (Himalayan contour lines, gold at ~8–10%) that draws in and moves slowly with scroll in hero and contact. Keep the fine grain.
- **Champagne gradient tones** between sections: ivory → champagne (#EFE6D6) → ivory, with soft gradient seams instead of hard section edges.
- **Gold shimmer text.** Italic gold accent words get a slow moving gradient shimmer (`background-clip:text`, animate `background-position` with a CSS keyframe, about 6s). Use it on 3–5 words site-wide, no more.
- **Headlines.** Split into lines and chars. Chars rise with a slight 3D tilt (rotateX −40→0, yPercent 100→0, stagger .015) when they enter. Paragraphs keep the scroll-lit words.
- **Images.** Use arch-shaped masks (the temple/mountain arch: a rounded-top `clip-path` or `border-radius` 999px 999px 0 0) for key images. Reveals use a clip-path wipe plus scale. Parallax inside the frame. On hover: slow zoom, a warm gold overlay fading to about 12%, and a thin gold frame line drawing around. In the hero, the image **scales and the arch expands on scroll**, so the arch opens to near full-bleed as the user scrolls.
- **Kinetic type band.** Between sections, one large band of outlined serif words (e.g. "Energy · Infrastructure · Healthcare · Trade · Representation · Manufacturing ·") loops horizontally. Speed reacts to scroll velocity (capped at 3×). Stroke is gold; on hover a word fills.
- **Custom cursor (fine pointers only).** A small ink dot plus a gold ring that lerps behind it. The ring grows and shows a label on hover over images ("View") and on the ring ("Drag"). Hidden on touch devices and under reduced motion.
- **Micro-interactions.** Underline-draw links, magnetic buttons, a nav that hides when scrolling down and shows when scrolling up, and a gold scroll-progress hairline at the top.
- **Section numbers and labels** (e.g. "02 — Values") as small caps with a gold rule that draws in.

## Guardrails
- Transform, opacity and clip-path only on scroll. No animated `filter`, no `mix-blend-mode` on full-screen layers, no `backdrop-filter` on pinned or sticky areas (T3/T5 found these caused jank).
- `prefers-reduced-motion`: everything visible and static, with no cursor, aurora movement, band or ring auto-rotation.
- Mobile (≤820px or coarse pointer): lighter versions. No custom cursor, aurora at half the blobs, no intro.
- Keep Lighthouse a11y at 100, scroll CLS under 0.05, and no console errors.
