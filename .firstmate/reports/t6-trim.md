STATUS: done. Commit "trim: remove logo marquee, dated details, stand-in photos, parked domain" on fm/wrg-site.

- Removed: #principals section, marquee.js/init, partners.css marquee rules, motion.css .marquee rule, public/img/logos, sector-representation/automobile/energy-inset images, their images.json + CREDITS entries, Website contact line, canonical, og:url, og:image; twitter:card now "summary".
- Dated copy rewritten timeless (600M "secured for foreign partners", 106 MW across three projects, Middle Mewa, IEM, SPH, WRG Medtech, Carnival). Figures: Manufacturing "3 distilleries", Distribution "Nationwide". "principal relationships" in values -> "key relationships". Only year left: (c) 2026.
- Panels 01 and 08 are typographic frames (media--type, aria-hidden): limestone, gold 12% WRG mark watermark, large serif gold-deep figure + rule + caption. sectors.js guarded for panels without img (no parallax/is-par; clip reveal kept in stacked mode).
- Checks on scratch build (port 5198, killed): 0 console errors/warnings, 0 404s, no overflow at 1440/1024/390, reduced and no-JS full-page shots taken; CLS total 0.0009 at 1440 (no shift above 0.01), 0 at 390. Greps empty. source/ clean.
- Shots: .firstmate/reports/t6-shots/. dist/ rebuilt last (captain's 5199 preview now shows the new build).
