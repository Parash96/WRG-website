# Motion catalog (reverse-read from minified bundles; content/theme ignored)

Stack: GSAP 3 + ScrollTrigger, Lenis 3.15.1, canvas 2D, three.js (lazy chunks gallery/posters/stage/ring/physics/smoke, NOT in this download, so only their wiring is known).
Global: `i` = prefers-reduced-motion (matchMedia once at load, no live listener). `a` = max-width 820px or pointer:coarse ("mobile"). A "lite/full" GPU tier probe throttles WebGL only.
CSS ease token: `--ease: cubic-bezier(.2,.7,.1,1)` (expo-ish out). Used by almost every CSS transition (.25-.45s; opacity 1.2s and .8s for slow fades). Springy hover ease: `cubic-bezier(.3,1.4..1.8,.5,1)` (overshoot) on small transforms, .12-.28s.

## 1. Lenis smooth scroll
Visual: weighted, slightly lagging scroll.
Params: `new Lenis({ lerp: .12, smoothWheel: true })`. No duration/easing (lerp mode). Disabled entirely under reduced motion. GSAP drives it: `lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t*1000)); gsap.ticker.lagSmoothing(0)`. In-page `#anchor` clicks: `lenis.scrollTo(el,{offset:0,duration:1})`. On load with a hash: re-scroll with `immediate:true,force:true` after ResizeObserver settles; cancelled on first wheel/touch/key.
```js
const lenis = new Lenis({ lerp: 0.12, smoothWheel: true });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
```

## 2. "Slam" line reveal (headings) [data-slam / O()]
Visual: each line rises from behind a mask (overflow hidden wrapper), tiny 4deg rotation straightens, then the whole block gets a small elastic x nudge.
Trigger: ScrollTrigger `start:'top 88%'` (some 'top 80%'), `once:true`. Hero version fires via delayedCall(.25), kicker `from {opacity:0,y:10,duration:.5,delay:.15,ease:'power3.out'}`.
Params: children wrapped `<span style=overflow:hidden;padding-bottom:.04em><i display:block>`. set `{yPercent:115, rotate:4, transformOrigin:'0% 100%'}` -> `{yPercent:0, rotate:0, duration:.55-.6, ease:'power4.out', stagger:.05}`; plus `fromTo(el,{x:-8},{x:0,duration:.5,ease:'elastic.out(1,.3)'},at .45)` (slam.js: x -6, .4s, delay .4).
```js
gsap.set(lines, {yPercent:115, rotate:4, transformOrigin:'0% 100%'});
ScrollTrigger.create({trigger:el, start:'top 88%', once:true, onEnter:()=>
  gsap.to(lines,{yPercent:0, rotate:0, duration:.6, ease:'power4.out', stagger:.05})});
```
Light-site note: drop the elastic nudge, keep power4/expo out, rotate 2deg.

## 3. Scrubbed word-by-word opacity (paragraph read-through) [data-scrub / k()]
Visual: paragraph words start at 16% opacity and light up in sequence as you scroll.
Params: split text into `.split__word` spans (text nodes only, preserves inline markup); `set opacity:.16`; `to(words,{opacity:1, stagger:.1, ease:'none', scrollTrigger:{trigger, start:'top 85-88%', end:'bottom 45-55%', scrub:.6}})`.
```js
gsap.set(words,{opacity:.16});
gsap.to(words,{opacity:1, stagger:.1, ease:'none',
  scrollTrigger:{trigger:p, start:'top 85%', end:'bottom 45%', scrub:.6}});
```

## 4. Char drop (bounce) [A()]
Visual: letters fall from above with random tilt and bounce. Chars wrapped in `.split__w`(inline-block nowrap)>`.split__c`.
Params: set `{yPercent:-120, opacity:0, rotate:random(-14,14)}` -> `{yPercent:0,opacity:1,rotate:0,duration:.55,ease:'bounce.out',stagger:.04}`, trigger `top 85-88%` once. Plus x drift scrub `fromTo(el,{xPercent:4},{xPercent:-6,ease:'none',scrub:true, start:'top bottom', end:'bottom top'})`.
(Too playful for corporate; use ease 'power3.out' with y:40 if adapted.)

## 5. Scramble / decode text [D()]
Visual: text resolves left-to-right from random glyphs (`A-Z0-9#%&*+/<>!?`); spaces, "." and "·" are kept.
Params: proxy `{p:0}` tween to 1, `ease:'none'`, duration .55-.7, optional delay; each update chars index < floor(p*len) are final, others random. Restore textContent on complete. Fired from other triggers (e.g. `top 85%` once, delay .2 + i*.05).
```js
const o={p:0}, f=el.textContent;
gsap.to(o,{p:1,duration:.6,ease:'none',onUpdate:()=>{const n=Math.floor(o.p*f.length);
 el.textContent=[...f].map((c,i)=>i<n||c===' '?c:G[Math.random()*G.length|0]).join('')},
 onComplete:()=>el.textContent=f});
```

## 6. Flap (split-flap) link hover [.flap]
Visual: on hover/focus each letter flips like an airport board through 3-5 random chars then lands on the real one, left-to-right wave.
Params: per char timeline, `delay:i*.028`; each flip = `to(rotateX:-90,.045,'none')`, swap char, `set rotateX:90`, `to(rotateX:0,.045,'none')`; final `to(-90,.045)`, swap, `set 90`, `to(0,.09,'back.out(3)')`. CSS: `.flap__ch{perspective:200px; overflow:hidden; display:inline-block; height:1.3em}`, span `backface-visibility:hidden`. Re-armed after `.028*n+.6s`. Letters/digits only. aria-label on parent.
Light-site: use a single clean flip with no random chars (or a vertical text-roll duplicate).

## 7. Clip-path reveals
a) Cards (on enter, once): `set clipPath:'inset(100% 0% 0% 0%)'` -> `'inset(0% 0% 0% 0%)'`, duration .6, `power4.inOut`, stagger .05, clearProps clipPath. Trigger list `top 82%`.
b) Scrubbed side-wipe (alternating left/right): `fromTo(mask,{clipPath: even?'inset(8% 100% 8% 0%)':'inset(8% 0% 8% 100%)'},{clipPath:'inset(0)',ease:'none',scrollTrigger:{start:'top 92%',end:'top 40%',scrub:.8}})`; same trigger also `fromTo(card,{x:±90 (mobile ±30), rotate:∓2... a?-2:2},{x:0,rotate:0})`.
c) Mobile fallback: `inset(0 0 100% 0)` -> `inset(0)` scrub .6, `top 92%`->`top 55%`.
d) Page transition wipe (see 12).
```js
gsap.fromTo(mask,{clipPath:'inset(8% 100% 8% 0%)'},{clipPath:'inset(0% 0% 0% 0%)',ease:'none',
  scrollTrigger:{trigger:card,start:'top 92%',end:'top 40%',scrub:.8}});
```

## 8. Image parallax inside frames
Visual: image drifts inside its overflow-hidden frame.
Params (all `ease:'none', scrub:true, start:'top bottom', end:'bottom top'`): cards img `yPercent -6 -> 6`; club imgs `yPercent -9->9` and `scale 1.2->1.1`; horizontal gallery imgs `xPercent -7->7` (with `containerAnimation`, `start:'left right', end:'right left'`). Card containers stagger: `y: odd?50:-20 -> odd?-30:20` (desktop only). Layered background: `.origins__layer[data-depth=d]`: `yPercent d*6 -> -d*24 (mobile -d*14)`, `xPercent 0 -> -d*10 (mobile -6)`, scrub:true, whole section.
```js
gsap.fromTo(img,{yPercent:-8},{yPercent:8,ease:'none',
  scrollTrigger:{trigger:frame,start:'top bottom',end:'bottom top',scrub:true}});
```

## 9. Pinned horizontal scroll (desktop > 820px, non-coarse)
`gsap.to(track,{x:()=>-(track.scrollWidth-innerWidth), ease:'none', scrollTrigger:{trigger:road,start:'top top',end:()=>'+='+dist,pin:true,scrub:.6,invalidateOnRefresh:true}})`. Items fade+rise on `containerAnimation` trigger `start:'left 85%'` once: `set {opacity:0,y:14}` -> `to {opacity:1,y:0,duration:.5,stagger:.04,ease:'power3.out'}`. Pinned CSS: `.road{height:100svh;display:flex;align-items:center;overflow:hidden}`, track `width:max-content`. Another pinned section: `ScrollTrigger.create({trigger:'.band',start:'top top',end:'+=120%',pin:'.band__pin',refreshPriority:1})` whose onUpdate feeds `getVelocity()/2200*.25` into the 3D ring as a nudge.

## 10. Velocity skew (scroll-velocity)
Visual: a grid skews on Y axis in proportion to scroll speed, decays to 0.
Logic: `b(8)` velocity tracker: each call `v = (scrollY-prevY)/dt; smooth += (v - smooth)*(1-exp(-dt*8))` (frame-rate independent low-pass, rate 8/s). On gsap.ticker: `skew = -clamp(smooth/2500, -1, 1) * 5` deg; write only if string changed -> `--skew` CSS var; `.whammy__grid{transform:skewY(var(--skew,0deg));transform-origin:50%}`. Only used when WebGL gallery is not (lite/reduced path), so it is the fallback.
```js
let y=scrollY,t=performance.now(),v=0;
gsap.ticker.add(()=>{const n=performance.now(),dt=(n-t)/1000;if(dt<=0)return;
 v+=((scrollY-y)/dt - v)*(1-Math.exp(-dt*8)); y=scrollY;t=n;
 grid.style.setProperty('--skew', (-Math.max(-1,Math.min(1,v/2500))*5).toFixed(2)+'deg')});
```
Light-site: cap at 1.5-2deg or use scaleY/ translateY lag instead.

## 11. Marquee with scroll-velocity boost
Content duplicated (`innerHTML+=innerHTML`), `fromTo(row,{xPercent:0},{xPercent:-50,duration:38+i*6,ease:'none',repeat:-1})`; reverse rows from -50 -> 0. A ScrollTrigger (`top bottom`->`bottom top`) onUpdate: `ts = 1+min(|self.getVelocity()|/400, 5)`; `gsap.to(tween,{timeScale:ts,duration:.2,overwrite:true,onComplete:()=>gsap.to(tween,{timeScale:1,duration:1.2})})`. Rows: nowrap, `width:max-content`, font clamp(4rem,13vw,12rem); reverse row is text-stroke outline only (`-webkit-text-stroke:2px`, transparent fill). Skipped under reduced motion.

## 12. Page transition (amp "wipe") and arrival
Out (click internal link, not modified-click, not hash): set sessionStorage flag, overlay `.amp.is-on`, timeline: glow flicker (opacity .9/.1/.7/.05 at .05/.05/.04/.08 s) -> `opacity:1,scaleX:.2->1,.45s power2.out` -> wipe `clipPath 'inset(0 0 100% 0)' -> 'inset(0 0 0% 0)'` `.45s power3.inOut` at `-=0.15` -> then `location.href`. In (next page): inline head script adds `html.amp-incoming` (wipe covers page instantly, no flash), JS: `set clipPath inset(0 0 0% 0)`, glow flicker, `to wipe clipPath 'inset(100% 0 0% 0)' .5s power3.inOut`, overlay removed. CSS failsafe animation removes cover after ~2.3s. Reduced motion: plain navigation.
```js
// out
tl.fromTo(wipe,{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)',duration:.45,ease:'power3.inOut',onComplete:()=>location.href=url});
// in
gsap.set(wipe,{clipPath:'inset(0 0 0% 0)'}); gsap.to(wipe,{clipPath:'inset(100% 0 0% 0)',duration:.5,ease:'power3.inOut'});
```
Light-site: a flat white/ivory wipe, glow removed.

## 13. Hero intro / preloader
No separate preloader. Hero art timeline (paused, plays on next rAF): total duration normalised via `timeScale(duration/1.2)` = 1.2s overall. Contains: element slides in `xPercent -160 -> 0, rotation -28 -> 0, 1s back.out(1.1)`; second from `xPercent 70`, `1.2s`; SVG stem draw-on `strokeDashoffset len -> 0, 1s power2.inOut`, stagger .18 per stem, leaves/thorns `scale 0->1 .4 back.out(2.4)`, head `scale 0->1 .45 back.out(2)`, petals `.6-.8s back.out(1.5-1.7) stagger .04-.05`. After: idle loops (`y:-6, rotation:1.4, 3.4s sine.inOut yoyo repeat:-1`), sporadic shine sweep every 4.5-7.5s. Hero scroll-out scrub: `{xPercent:-45/45, rotation:-10/8, opacity:.4, ease:'none', scrub:.6, start:'top top', end:'bottom top'}`. Nav brand does an entry timeline (delay .3): mark `rotation:-720, scale:.2, opacity:0, 1.15s back.out(1.3)`, wordmark chars `yPercent:115, opacity:0, .55s, stagger .035`, SVG stroke draw `.6s`. Fonts preloaded; WebGL stage loads after `Z.done` (hero timeline), lazy via IntersectionObserver rootMargin '60-180%'.
Nav: scroll>24px toggles `.is-scrolled` (brand scale .86 via CSS `scale` transition .35s).

## 14. Custom cursor (fine pointer only; off for reduced motion/touch)
Icon follows pointer 1:1 via `translate3d` in rAF (no lerp on position); only a "sway" child is a spring on pointer x-velocity: `target = clamp(-vel*.03, -28, 28)deg`, vel smoothed `T += (r-T)*.35`; spring `w += ((target-C)*160 - w*14)*dt; C += w*dt` (stiffness 160, damping 14), applied as `rotate()`. Modes via `data-mode` (hot over links/buttons, grab, text -> reverts to native). Click: WAAPI kick `translate(3px,3px) rotate(9deg)` 260ms `cubic-bezier(.2,.7,.2,1)`, brightness flash 140ms, 3 particles with 820-1080ms `cubic-bezier(.25,.6,.4,1)`, smoke puff. rAF loop sleeps when idle. Translatable: a small dot/ring with spring-lag and scale on hover.
```js
const xTo=gsap.quickTo(dot,'x',{duration:.35,ease:'power3'}), yTo=gsap.quickTo(dot,'y',{duration:.35,ease:'power3'});
addEventListener('pointermove',e=>{xTo(e.clientX);yTo(e.clientY)});
```

## 15. Canvas / WebGL
- Canvas2D "crowd": 90 (mobile) / 260 sprite glows (pre-rendered 32px radial gradient sprites), `globalCompositeOperation:'lighter'`, per-particle sin alpha/sway, DPR cap 1.5, pauses when off-screen (IntersectionObserver) or `document.hidden`; reduced motion renders one static frame (t=1.7).
- Three.js lazily loaded chunks (hero photo stage with scroll progress uniform `setScroll(progress)`, 3D carousel ring with velocity nudge, poster wall, physics "pit", gallery, smoke) gated by: IntersectionObserver near/far dispose, GPU tier probe (lite/full), adaptive pixel ratio governor (frame-time median > 20ms -> shrink). Hero photo also gets CSS scale `1 + progress*.1` on scroll.
- Beams: `fromTo(rotate n-10 -> n+10, duration random(4.5,8), 'sine.inOut', yoyo, repeat -1)` plus random opacity flicker; section scrub rotate -4 -> 4.
Not recommended to port; use the lazy/dispose pattern only if you add any canvas.

## 16. Reduced motion & performance handling
- `matchMedia('(prefers-reduced-motion: reduce)')` read once; disables Lenis, all scroll scrub/slam/scramble/split (adds `.is-still`), cursor, marquee, hero timeline, page transition, WebGL motion (static frame).
- CSS: `@media (prefers-reduced-motion: reduce){ transitions:none; keyframes animation:none }`; `scroll-behavior:auto!important`.
- Mobile (`max-width:820px` or coarse): no pinned horizontal scroll, smaller parallax amplitudes, fewer particles.
- Refresh hygiene: `ScrollTrigger.addEventListener('refresh', lenis.resize)`, `orientationchange -> refresh after 300ms`, `invalidateOnRefresh:true`, `clearProps` after reveals.

## 17. CSS-only motion
- `@keyframes grain` 0.9s `steps(6,end)` infinite jitter translate(+-6%) on noise overlay.
- `wm-drift` 48s ease-in-out infinite alternate (rotate -4 -> 3deg, scale 1 -> 1.06) + `wm-scroll` via `animation-timeline: scroll(root)` (pure CSS scroll-linked translate of a watermark, +-7vh).
- Flicker keyframes (`streetlight` 3.7s step-end, `neon-buzz` 6.5s) = opacity stutter.
- Hover: lift `translateY(-10px)` card `.45s var(--ease)`, shadow `0 18px 40px #0009`, tag fade/slide in `opacity .25s, transform .35s`; button bg/color `.25s`. Nav `backdrop-filter: blur(10px) saturate(.8)`.

---
# Ranked: best 8 for an elegant light corporate site
1. Lenis (lerp .12) + GSAP ticker sync (#1): foundation of the "premium" feel; keep lerp .08-.12.
2. Masked line "slam" reveal (#2): power4.out, 115% yPercent, stagger .05, minus elastic nudge and rotation <= 2deg.
3. Scrubbed word-by-word opacity paragraph (#3): raise base opacity to ~.25 on light bg; scrub .6.
4. Image parallax in overflow-hidden frames (#8): +-6-8% yPercent, scrub:true; subtle scale 1.15 -> 1.05.
5. Clip-path card reveal (#7a): inset(100% 0 0 0) -> 0, .8-1s power4.inOut, stagger .08.
6. Page-transition wipe (#12): flat ivory/navy clip-path wipe, .45-.5s power3.inOut, with the incoming-class no-flash trick.
7. Marquee with velocity timeScale boost (#11): partner/client logo ticker; thin outline text for second row; cap boost at 2-3x.
8. Pinned horizontal scroll with containerAnimation parallax (#9): for timeline / services; desktop only, scrub .6 (#16 fallbacks).
Honourable mentions: scramble numbers for stats (#5, digits only, cleaner), nav shrink on scroll >24px (#13), `--ease: cubic-bezier(.2,.7,.1,1)` for all CSS transitions, spring-lag cursor (#14, optional), velocity skew capped at 1.5deg (#10).
