import { gsap } from 'gsap';
import { reduced } from './smooth.js';

// Partnerships: 3D WRG (14 stacked copies, offset in 2D, one perspective rotation) + three clouds joined by lines.
// One gsap.ticker callback does all of it, and only while the stage is on screen and the tab is visible:
//   - logo yaw/pitch = idle sway + pointer + hovered-cloud bias + capped scroll velocity, lerped
//   - extrusion offset (--dx/--dy on the svg) follows the rotation
//   - each cloud bobs (transform only); its connector end follows the bob; a light pulse runs along each line
// Layout is read on resize / when the stage scrolls into range; nothing is measured per frame.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const D = 150;                                   // total extrusion depth, in svg user units

export function init() {
  const stage = document.querySelector('.pstage');
  if (!stage) return;
  const logo = stage.querySelector('.wrg3d');
  const rot = stage.querySelector('.wrg3d-rot');
  const svg = stage.querySelector('.wrg3d-svg');
  const clouds = [...stage.querySelectorAll('.cloud')];
  const conn = stage.querySelector('.pconn');
  const lines = [...stage.querySelectorAll('.pline')];
  const pulses = [...stage.querySelectorAll('.ppulse')];
  const wide = matchMedia('(min-width: 1100px)');
  const biasYaw = [-9, 9, 0], biasPitch = [-2, -2, -8];   // turn toward the hovered cloud

  let W = 0, H = 0, geo = [], anchors = [];
  const bob = clouds.map(() => 0);
  const ph = [0.4, 2.3, 4.1];
  let hover = -1, visible = false, started = false;
  let yaw = -12, pitch = 4, ptrX = 0, ptrY = 0, sx = 0, sy = 0, vel = 0, lastY = scrollY;

  function measure() {
    W = stage.offsetWidth; H = stage.offsetHeight;
    geo = clouds.map(c => ({ x: c.offsetLeft, y: c.offsetTop, w: c.offsetWidth, h: c.offsetHeight }));
    const lx = logo.offsetLeft, ly = logo.offsetTop, lw = logo.offsetWidth, lh = logo.offsetHeight;
    // letters sit at about 4%-91% across and 6%-78% down the svg box
    anchors = [
      { x: lx + lw * 0.24, y: ly + lh * 0.24 },
      { x: lx + lw * 0.74, y: ly + lh * 0.24 },
      { x: lx + lw * 0.5, y: ly + lh * 0.66 },
    ];
    if (conn) conn.setAttribute('viewBox', `0 0 ${W} ${H}`);
    draw();
  }

  function draw() {
    if (!wide.matches || !conn || !geo.length) return;
    for (let i = 0; i < 3; i++) {
      const g = geo[i], a = anchors[i], b = bob[i];
      let d;
      if (i < 2) {          // upper clouds: from the logo's top corners up into the cloud's lower edge
        const ex = g.x + g.w * (i === 0 ? 0.72 : 0.28), ey = g.y + g.h * 0.78 + b;
        d = `M${a.x} ${a.y}C${a.x} ${(a.y + ey) / 2} ${ex} ${(a.y + ey) / 2 + 30} ${ex} ${ey}`;
      } else {              // bottom cloud: down into its top
        const ex = g.x + g.w * 0.5, ey = g.y + g.h * 0.22 + b, my = a.y + (ey - a.y) * 0.5;
        d = `M${a.x} ${a.y}C${a.x} ${my} ${ex} ${my} ${ex} ${ey}`;
      }
      lines[i].setAttribute('d', d);
    }
  }

  function applyRot() {
    rot.style.transform = `perspective(1400px) rotateX(${pitch.toFixed(2)}deg) rotateY(${yaw.toFixed(2)}deg)`;
    const sy_ = Math.sin(yaw * Math.PI / 180), sp = Math.sin(pitch * Math.PI / 180);
    svg.style.setProperty('--dx', clamp(D * (0.5 - 2.4 * sy_), -D * 0.45, D * 1.25).toFixed(1) + 'px');
    svg.style.setProperty('--dy', clamp(D * (0.6 + 2.4 * sp), -D * 0.1, D * 1.1).toFixed(1) + 'px');
  }

  // Reduced motion: a still, slightly turned logo and finished lines.
  if (reduced) {
    applyRot();
    measure();
    addEventListener('resize', measure);
    addEventListener('load', measure);
    return;
  }

  clouds.forEach((c, i) => {
    c.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hover = i; lines[i].classList.add('is-hot'); } });
    c.addEventListener('pointerleave', () => { hover = -1; lines[i].classList.remove('is-hot'); });
  });
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    ptrX = e.clientX / innerWidth - 0.5; ptrY = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  // Entry: logo rises, lines draw, clouds pop in, staggered.
  const play = () => {
    if (started) return; started = true;
    stage.classList.add('is-in');
    const pops = clouds.map(c => c.querySelector('.cloud-pop'));
    gsap.timeline()
      .fromTo(logo, { opacity: 0, y: 56 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', clearProps: 'transform' })
      .to(lines, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', stagger: 0.15 }, '-=0.35')
      .fromTo(pops, { opacity: 0, scale: 0.86, y: 18 },
        { opacity: 1, scale: 1, y: 0, duration: 0.95, ease: 'power3.out', stagger: 0.18, clearProps: 'transform' }, '-=0.7')
      .add(() => { stage.classList.add('p-live'); });
  };

  // Everything pauses off-screen (and the ticker skips while the tab is hidden).
  const setLayers = on => {
    rot.style.willChange = on ? 'transform' : '';
    clouds.forEach(c => { c.style.willChange = on ? 'transform' : ''; });
    stage.classList.toggle('p-paused', !on);
  };
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; setLayers(visible); if (visible) measure(); }, { rootMargin: '10% 0px 10% 0px' }).observe(stage);
  new IntersectionObserver(([en]) => { if (en.isIntersecting) play(); }, { threshold: 0.18 }).observe(stage);

  let rt; const onResize = () => { clearTimeout(rt); rt = setTimeout(measure, 120); };
  addEventListener('resize', onResize);
  addEventListener('load', measure);
  if ('ResizeObserver' in window) new ResizeObserver(onResize).observe(stage);
  measure();

  let last = 0;
  gsap.ticker.add(time => {
    if (document.hidden || !visible) return;
    const dt = Math.min(time - last, 0.1); last = time;
    if (dt <= 0) return;
    const v = (scrollY - lastY) / dt; lastY = scrollY;           // scroll velocity, capped to ~3 degrees
    vel += (clamp(v / 500, -3, 3) - vel) * 0.08;
    sx += (ptrX - sx) * 0.06; sy += (ptrY - sy) * 0.06;

    const ty = Math.sin(time * 0.45) * 12 + sx * 14 + (hover >= 0 ? biasYaw[hover] : 0) + vel;
    const tp = Math.sin(time * 0.33 + 1) * 5 - sy * 6 + (hover >= 0 ? biasPitch[hover] : 0);
    yaw += (ty - yaw) * 0.06; pitch += (tp - pitch) * 0.06;
    applyRot();

    for (let i = 0; i < 3; i++) {
      bob[i] = Math.sin(time * (0.55 + i * 0.08) + ph[i]) * 8;
      clouds[i].style.transform = `translate3d(0,${bob[i].toFixed(2)}px,0)`;
    }
    if (!wide.matches) return;
    draw();
    if (!started) return;
    const live = stage.classList.contains('p-live');
    for (let i = 0; i < 3; i++) {
      const l = lines[i], t = (time * 0.2 + i * 0.31) % 1;
      const p = l.getPointAtLength(l.getTotalLength() * t);
      pulses[i].setAttribute('cx', p.x.toFixed(1)); pulses[i].setAttribute('cy', p.y.toFixed(1));
      pulses[i].style.opacity = live ? Math.sin(Math.PI * t).toFixed(2) : '0';
    }
  });
}
