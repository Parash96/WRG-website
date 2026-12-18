// Values: three manuscript scrolls. One is open in the middle, a rolled one waits on each side.
// Next / previous: the open scroll rolls up and travels into the side stack while the neighbouring rolled
// scroll travels to the middle and unrolls. Transform, opacity and clip-path only; one GSAP timeline at a time.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced } from './smooth.js';

gsap.registerPlugin(ScrollTrigger);

const mq = matchMedia('(max-width: 820px)');
const CLOSED_GROW = 0.38; // a rolled scroll is a thicker cylinder than one end of an open scroll

export function init() {
  const root = document.querySelector('#values');
  const vs = root && root.querySelector('.vs');
  if (!vs) return;
  const sxs = [...vs.querySelectorAll('.sx')];
  const N = sxs.length;
  if (!N) return;
  const prevBtn = vs.querySelector('.sc-prev');
  const nextBtn = vs.querySelector('.sc-next');
  const arrows = [prevBtn, nextBtn];
  const live = root.querySelector('#scroll-live');

  /* ---------- split the text: words stay whole (inline-block words separated by real spaces) ---------- */
  const span = (cls, txt) => { const s = document.createElement('span'); s.className = cls; if (txt != null) s.textContent = txt; return s; };
  const S = sxs.map((el, i) => {
    const val = el.querySelector('.val');
    const title = val.querySelector('.v-title');
    const text = val.querySelector('.v-text');
    const label = title.textContent;
    const letters = [];
    let ini = null, first = true;
    const tf = document.createDocumentFragment();
    label.split(' ').forEach((word, wi, arr) => {
      const w = span('tw');
      [...word].forEach(ch => {
        let l;
        if (first) { l = span('ltr ini', ch); ini = l; first = false; } else { l = span('ltr', ch); letters.push(l); }
        w.append(l);
      });
      tf.append(w);
      if (wi < arr.length - 1) tf.append(document.createTextNode(' '));
    });
    title.textContent = '';
    title.setAttribute('aria-label', label);
    const inner = span('v-title-in');
    inner.setAttribute('aria-hidden', 'true');
    inner.append(tf);
    title.append(inner);
    const words = [];
    const xf = document.createDocumentFragment();
    text.textContent.trim().split(/\s+/).forEach((word, k, arr) => {
      const s = span('w', word); words.push(s); xf.append(s);
      if (k < arr.length - 1) xf.append(document.createTextNode(' '));
    });
    text.textContent = '';
    text.append(xf);
    const kicker = val.querySelector('.v-kicker'), rule = val.querySelector('.v-rule i'), folio = val.querySelector('.v-folio');
    return {
      i, el, val, title: val.dataset.title,
      sheet: el.querySelector('.sx-sheet'), rl: el.querySelector('.sx-l'), rr: el.querySelector('.sx-r'),
      wl: el.querySelector('.sx-l .wd'), wr: el.querySelector('.sx-r .wd'), tag: el.querySelector('.sx-tag'),
      kicker, ini, letters, rule, words, folio,
      all: [kicker, ini, ...letters, rule, ...words, folio],
      x: 0, y: 0, o: 0, sc: 1, a: 0, tg: 0, z: 0,
    };
  });

  const writeIn = s => {
    const t = gsap.timeline();
    const each = Math.min(0.03, 0.42 / Math.max(1, s.letters.length));
    t.fromTo(s.kicker, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out', clearProps: 'opacity,transform' }, 0)
      .fromTo(s.ini, { opacity: 0, scale: 0.82 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.6)', clearProps: 'opacity,transform' }, 0.05)
      .fromTo(s.letters, { opacity: 0, yPercent: 40 }, { opacity: 1, yPercent: 0, duration: 0.4, ease: 'power2.out', stagger: each, clearProps: 'opacity,transform' }, 0.12)
      .fromTo(s.rule, { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: 'power3.out', clearProps: 'transform' }, 0.3)
      .fromTo(s.words, { opacity: 0, y: 9 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out', stagger: Math.min(0.016, 0.5 / s.words.length), clearProps: 'opacity,transform' }, 0.38)
      .fromTo(s.folio, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'none', clearProps: 'opacity' }, 0.75);
    return t;
  };
  const clearText = () => S.forEach(s => gsap.set([...s.all, ...s.val.children], { clearProps: 'opacity,transform' }));

  /* ---------- geometry ---------- */
  let Wc = 0, R = 0, shift = 0, X = 0, OFF = 10;
  const measure = () => {
    Wc = S[0].el.offsetWidth; R = S[0].rl.offsetWidth; shift = Wc / 2 - R / 2;
    const closed = R * (1 + CLOSED_GROW);
    const W = vs.clientWidth;
    let g = mq.matches ? 0 : W * 0.08;
    g = Math.max(0, Math.min(g, W / 2 - Wc / 2 - closed));
    vs.style.setProperty('--g', g + 'px');
    X = Wc / 2 + g + closed / 2;
    OFF = mq.matches ? 5 : 10;
  };
  // Where a scroll sits d places away from the open one. Rolled scrolls stack behind each other, outwards.
  const targetFor = d => {
    if (d === 0) return { x: 0, y: 0, o: 1, sc: 1, a: 1, tg: 0, z: 20 };
    const a = Math.abs(d), k = Math.min(a, 3) - 1, sg = Math.sign(d);
    return { x: sg * (X + k * OFF), y: k * 6, o: 0, sc: 1 - 0.06 * k, a: a >= 4 ? 0 : 1 - 0.05 * k, tg: a === 1 ? 1 : 0, z: 15 - a };
  };
  const render = s => {
    const f = 50 * (1 - s.o);
    s.sheet.style.clipPath = f < 0.01 ? 'none' : `inset(0% ${f.toFixed(2)}% 0% ${f.toFixed(2)}%)`;
    const sh = shift * (1 - s.o);
    s.rl.style.transform = `translate3d(${sh.toFixed(1)}px,0,0)`;
    s.rr.style.transform = `translate3d(${(-sh).toFixed(1)}px,0,0)`;
    const g = `scaleX(${(1 + CLOSED_GROW * (1 - s.o)).toFixed(3)})`;
    s.wl.style.transform = g; s.wr.style.transform = g;
    // the winding: the skin of each roll runs with the scroll's travel and with its own opening
    const tx = -s.x * 1.1, wind = (1 - s.o) * 70;
    s.wl.style.backgroundPositionX = (tx - wind).toFixed(1) + 'px';
    s.wr.style.backgroundPositionX = (tx + wind).toFixed(1) + 'px';
    s.el.style.transform = `translate3d(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px,0) scale(${s.sc.toFixed(3)})`;
    s.el.style.opacity = s.a >= 0.999 ? '' : s.a.toFixed(3);
    s.el.style.zIndex = String(Math.round(s.z));
    s.tag.style.opacity = (s.tg * (1 - s.o)).toFixed(3);
  };
  const renderAll = () => S.forEach(render);

  let idx = 0, tl = null, textTl = null, pending = 0, onScreen = false, opened = false, busy = false, target = 0;

  // the resting state with scroll c open
  const place = c => {
    idx = c;
    S.forEach((s, i) => {
      Object.assign(s, targetFor(i - c));
      const cur = i === c, side = Math.abs(i - c) === 1;
      s.el.classList.toggle('is-cur', cur); s.el.classList.toggle('is-side', side);
      s.sheet.inert = !cur;
      if (cur) s.sheet.removeAttribute('aria-hidden'); else s.sheet.setAttribute('aria-hidden', 'true');
      s.tag.tabIndex = side ? 0 : -1;
      s.tag.setAttribute('aria-hidden', side ? 'false' : 'true');
      render(s);
    });
  };
  const ui = announce => {
    prevBtn.setAttribute('aria-disabled', String(idx === 0));
    nextBtn.setAttribute('aria-disabled', String(idx === N - 1));
    if (announce && live) live.textContent = `Value ${idx + 1} of ${N}: ${S[idx].title}`;
  };
  const refocus = () => {
    const f = document.activeElement;
    if (f && f.getAttribute && f.getAttribute('aria-disabled') === 'true') (f === nextBtn ? prevBtn : nextBtn).focus({ preventScroll: true });
    else if (f && f.classList && f.classList.contains('sx-tag') && f.tabIndex < 0) vs.focus({ preventScroll: true });
  };

  /* ---------- the hand-off ---------- */
  const run = dir => {
    const c = idx, t = c + dir;
    target = t;
    const T = S.map((s, i) => targetFor(i - t));
    busy = true; root.__ambHold = true; vs.classList.add('is-moving');
    const inc = S[t], out = S[c];
    gsap.set(inc.all, { opacity: 0 });
    inc.el.classList.add('is-cur'); inc.sheet.inert = false; inc.sheet.removeAttribute('aria-hidden');
    inc.z = 21;
    tl = gsap.timeline({ onUpdate: renderAll, onComplete: () => finish(t) });
    tl.to(out.val.children, { opacity: 0, duration: 0.25, ease: 'power1.in' }, 0);
    S.forEach((s, i) => {
      const q = T[i];
      if (i === c) {
        tl.to(s, { o: 0, duration: 0.75, ease: 'power2.inOut' }, 0)
          .to(s, { x: q.x, y: q.y, sc: q.sc, a: q.a, z: q.z, duration: 1.0, ease: 'power2.inOut' }, 0.3)
          .to(s, { tg: q.tg, duration: 0.4, ease: 'none' }, 0.9);
      } else if (i === t) {
        tl.to(s, { x: 0, y: 0, sc: 1, a: 1, tg: 0, duration: 1.0, ease: 'power2.inOut' }, 0.2)
          .to(s, { o: 1, duration: 0.85, ease: 'power2.inOut' }, 0.45);
      } else {
        tl.to(s, { x: q.x, y: q.y, sc: q.sc, a: q.a, tg: q.tg, z: q.z, duration: 0.9, ease: 'power2.inOut' }, 0.3);
      }
    });
    tl.call(() => { textTl = writeIn(inc); }, null, 0.85);
  };
  const finish = t => {
    tl = null; busy = false; vs.classList.remove('is-moving'); root.__ambHold = false;
    S.forEach(s => gsap.set(s.val.children, { clearProps: 'opacity' }));
    place(t); ui(true); refocus();
    if (pending) { const p = pending; pending = 0; go(p); }
  };
  const fade = t => {
    clearText(); place(t); ui(true); refocus();
    gsap.fromTo(S[t].val, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'none', clearProps: 'opacity' });
  };

  function go(dir) {
    const t = idx + dir;
    if (t < 0 || t >= N || !opened) return;
    if (busy) { if (!pending) pending = dir; return; }
    if (textTl) { textTl.progress(1); textTl = null; }
    if (!onScreen) { clearText(); place(t); ui(true); refocus(); return; }
    if (reduced) return fade(t);
    run(dir);
  }
  const cancel = () => {
    pending = 0;
    if (textTl) { textTl.kill(); textTl = null; }
    if (!tl) return;
    const done = tl; tl = null; done.kill();
    busy = false; vs.classList.remove('is-moving'); root.__ambHold = false;
    clearText();
    place(target || idx); ui(true);
  };

  /* ---------- controls ---------- */
  const press = (btn, dir) => btn.addEventListener('click', () => { if (btn.getAttribute('aria-disabled') === 'true') return; go(dir); });
  press(prevBtn, -1); press(nextBtn, 1);
  S.forEach(s => s.tag.addEventListener('click', () => { const d = s.i - idx; if (Math.abs(d) === 1) go(d); }));
  vs.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  });
  let sx = 0, sy = 0, sid = -1;
  vs.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; sid = e.pointerId; sx = e.clientX; sy = e.clientY; }, { passive: true });
  vs.addEventListener('pointerup', e => {
    if (e.pointerId !== sid) return; sid = -1;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) >= 40 && Math.abs(dx) > 1.5 * Math.abs(dy)) go(dx < 0 ? 1 : -1);
  });
  vs.addEventListener('pointercancel', () => { sid = -1; });

  /* ---------- entrance: the middle scroll unrolls while the side scrolls slip out from behind it ---------- */
  measure(); place(0); ui(false);
  const open = () => {
    opened = true;
    if (reduced) { vs.classList.add('is-ready'); return; }
    measure();
    S.forEach((s, i) => { if (i === 0) { s.o = 0; s.a = 1; } else { s.x = 0; s.y = 0; s.sc = 0.94; s.a = 0; s.tg = 0; s.z = 15 - Math.abs(i); } render(s); });
    gsap.set(arrows, { opacity: 0 });
    gsap.set(S[0].all, { opacity: 0 });
    vs.classList.add('is-ready', 'is-moving');
    root.__ambHold = true; busy = true; target = 0;
    tl = gsap.timeline({
      onUpdate: renderAll,
      onComplete: () => { tl = null; busy = false; vs.classList.remove('is-moving'); root.__ambHold = false; gsap.set(arrows, { clearProps: 'opacity' }); place(0); ui(false); if (pending) { const p = pending; pending = 0; go(p); } },
    });
    tl.to(S[0], { o: 1, duration: 1.4, ease: 'power3.inOut' }, 0);
    S.forEach((s, i) => {
      if (i === 0) return;
      const q = targetFor(i);
      tl.to(s, { x: q.x, y: q.y, sc: q.sc, a: q.a, tg: q.tg, duration: 1.1, ease: 'power3.out' }, 0.35);
    });
    tl.to(arrows, { opacity: 1, duration: 0.5, ease: 'none' }, 1.0)
      .call(() => { textTl = writeIn(S[0]); }, null, 0.85);
  };

  let rz = 0;
  const onResize = () => { cancel(); clearTimeout(rz); rz = setTimeout(() => { measure(); place(idx); }, 60); };
  addEventListener('resize', onResize);
  mq.addEventListener ? mq.addEventListener('change', onResize) : mq.addListener(onResize);

  ScrollTrigger.create({ trigger: vs, start: 'top 78%', once: true, onEnter: open });
  if (reduced) { opened = true; vs.classList.add('is-ready'); }
  ScrollTrigger.create({
    trigger: vs, start: 'top bottom', end: 'bottom top',
    onToggle: self => { onScreen = self.isActive; vs.classList.toggle('is-off', !self.isActive); if (!self.isActive && opened) cancel(); },
  });

  vs.__scroll = { go, get index() { return idx; }, get tl() { return tl; } };

  const bg = root.querySelector('.values-bg-in');
  if (!reduced && bg) gsap.fromTo(bg, { yPercent: -3 }, { yPercent: 3, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true } });
}
