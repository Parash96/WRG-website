// Writes sectors/<slug>.html and the home ring cards (index.html between the sectors:ring markers) from data.mjs.
// Usage: node scripts/gen-sectors/gen.mjs [repo-root] [report-dir]   (node scripts/gen-sectors/gen.mjs)
// It also fails the run on: a company without a PDF page, the same motion on adjacent blocks, stale-prone wording,
// or an image budget overrun (first load about 900 KB, page total about 2.5 MB).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sectors } from './data.mjs';

const root = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'));
const reportDir = process.argv[3];
let idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const esc = s => String(s).replace(/&(?!amp;|lt;|gt;|quot;|#)/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const plainText = h => h.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const errors = [];

// ---- shared shell, taken from the home page so logo and menu stay identical ----
const icon = idx.match(/<link rel="icon"[^>]*>/)[0];
const fix = h => h.replace(/href="#top"/g, 'href="/"').replace(/href="#(about|values|sectors|partnerships|contact)"/g, 'href="/#$1"');
const nav = fix(idx.slice(idx.indexOf('<header class="nav"'), idx.indexOf('<main id="main">')));
const foot = fix(idx.slice(idx.indexOf('<footer class="footer">'), idx.indexOf('</footer>') + 9));

const pad = n => String(n).padStart(2, '0');
const pub = f => path.join(root, 'public', f);
const size = f => { try { return fs.statSync(pub(f)).size; } catch { errors.push(`missing image file ${f}`); return 0; } };

// ---------- checks ----------
const BAD = [
  [/\b(19|20)\d{2}\b/, 'a year'], [/\bexpected\b/i, 'expected'], [/\bwill\b/i, 'will'], [/\bupcoming\b/i, 'upcoming'],
  [/under construction/i, 'under construction'], [/\brecently\b/i, 'recently'], [/\bcurrently\b/i, 'currently'], [/\bpending\b/i, 'pending'],
  [/\brevenue\b/i, 'revenue'], [/\bturnover\b/i, 'turnover'], [/\b(leading|largest|best|premier|most influential|world-class|renowned|prestigious)\b/i, 'superlative'],
  [/\bbeing developed\b|\bin development\b|\bis scheduled\b|\bcommissioned\b/i, 'status claim'],
  [/\b(smooth|taste|heritage|premium spirits|finest|fine spirits)\b/i, 'promotional spirits wording'],
];
const ALLOW = [/\b2010\b/, /\b2024\b/]; // founding years the PDF prints (IEM, WRG Medtech); they do not go stale
function lint(where, text) {
  let t = plainText(text);
  ALLOW.forEach(a => { t = t.replace(a, ''); });
  for (const [re, what] of BAD) if (re.test(t)) errors.push(`lint (${what}) in ${where}: ${t.slice(0, 90)}`);
}

function imgFiles(s) {
  const files = [];
  const add = (f, hero) => files.push({ f, hero: !!hero });
  s.hero.k ? add(`img/sector-${s.hero.k}-1600.webp`, true) : add(s.hero.src.replace(/^\//, ''), true);
  if (s.context) add(`img/sectors/${s.context.base}-1600.webp`);
  (s.strip || []).forEach(i => add(i.src.replace(/^\//, '')));
  s.companies.forEach(c => {
    [c.logo, ...(c.images || []), ...(c.wideImages || []), ...(c.logos || []), ...((c.steps || []).map(x => x.img))].filter(Boolean).forEach(i => add(i.src.replace(/^\//, '')));
    (c.brandLogos || []).forEach(b => add(b.src.replace(/^\//, '')));
  });
  return files;
}

sectors.forEach(s => {
  const w = `page ${s.slug}`;
  [s.title, s.desc, s.lede, s.ringText, ...s.ringFig, ...s.paras.map(p => p.t), ...s.stats.map(t => t.label)].forEach(t => lint(w, t));
  s.companies.forEach((c, i) => {
    if (!c.pg) errors.push(`${w}: company ${c.id} has no pdf page`);
    if (!c.motion) errors.push(`${w}: company ${c.id} has no motion`);
    if (i && s.companies[i - 1].motion === c.motion) errors.push(`${w}: ${c.id} repeats motion ${c.motion} of the previous block`);
    (c.facts || []).forEach(f => { if (!f.pg) errors.push(`${w}: a fact of ${c.id} has no pdf page`); lint(`${w}/${c.id}`, f.t); });
    [c.desc, c.role, ...(c.brands || [])].forEach(t => lint(`${w}/${c.id}`, t));
    const sent = c.desc.split(/(?<=\.)\s+/).length;
    if (sent < 2 || sent > 4) errors.push(`${w}: ${c.id} description has ${sent} sentences`);
    if (c.motion === 'pin-swap' && s.slug !== 'healthcare') errors.push(`${w}: pin-swap is for healthcare only`);
    [c.logo, ...(c.images || []), ...(c.wideImages || []), ...(c.steps || []).map(x => x.img)].filter(Boolean).forEach(im => { if (im.source !== 'pdf') errors.push(`${w}/${c.id}: stock photo inside a company block`); });
  });
  const files = imgFiles(s);
  const uniq = [...new Set(files.map(x => x.f))];
  const total = uniq.reduce((a, f) => a + size(f), 0);
  const first = files.filter(x => x.hero).reduce((a, x) => a + size(x.f), 0);
  s.weight = { first, total };
  if (first > 900e3) errors.push(`${w}: first-load images ${Math.round(first / 1e3)} KB over budget`);
  if (total > 2.5e6) errors.push(`${w}: total images ${Math.round(total / 1e3)} KB over budget`);
});

// ---------- rendering ----------
const stockImg = (c, extra = '') => `<img src="/img/sectors/${c.base}-1600.webp" srcset="/img/sectors/${c.base}-1600.webp 1600w, /img/sectors/${c.base}-800.webp 800w" sizes="(min-width: 1440px) 1360px, 100vw" width="${c.w}" height="${c.h}" alt="${esc(c.alt)}" decoding="async"${extra}>`;
const img = (i, extra = ' loading="lazy"') => `<img src="${i.src}" width="${i.w}" height="${i.h}" alt="${esc(i.alt)}" decoding="async"${extra}>`;
const heroSrc = h => h.k
  ? `src="/img/sector-${h.k}-1600.webp" srcset="/img/sector-${h.k}-1600.webp 1600w, /img/sector-${h.k}-800.webp 800w" sizes="(min-width: 1440px) 1360px, 100vw"`
  : `src="${h.src}"`;
const thumbOf = s => s.hero.k ? `/img/sector-${s.hero.k}-800.webp` : s.hero.src;
const fmt = t => (t.dec ? t.to.toFixed(t.dec) : String(t.to));
const cnt = t => `<span class="cnt" data-to="${t.to}" data-dec="${t.dec || 0}"><span class="cnt-v">${fmt(t)}</span><span class="cnt-g" aria-hidden="true">${fmt(t)}</span></span>`;
const fig = t => `${t.pre ? `<span class="sp-pre">${t.pre}</span>` : ''}${t.text ? `<span class="sp-word">${t.text}</span>` : (t.plain ? `<span class="co-plain">${fmt(t)}</span>` : cnt(t))}${t.unit ? `<span class="sp-unit">${t.unit}</span>` : ''}${t.suf ? `<span class="sp-unit sp-suf">${t.suf}</span>` : ''}`;

const figure = (i, cls = '') => `<figure class="co-img${cls}" style="--ar:${i.w} / ${i.h};--nw:${i.w}px;--g:${(i.w / i.h).toFixed(3)}">${img(i)}${i.cap ? `<figcaption>${esc(i.cap)}</figcaption>` : ''}</figure>`;

function company(c, k) {
  const m = c.motion;
  const imgs = c.images || [];
  const hasMedia = imgs.length || (c.wideImages || []).length || c.steps || c.logos;
  const wide = (c.wideImages || []).length || c.steps;
  let media = '';
  if (c.steps) {
    media = `
          <div class="co-swap" data-swap>
            <p class="eyebrow co-swap-t">${esc(c.swapTitle)}</p>
            <ol class="co-steps" role="list">
${c.steps.map((st, j) => `              <li class="co-step${j === 0 ? ' is-active' : ''}" data-step>
                <h4 class="co-step-t"><span class="co-step-no" aria-hidden="true">${pad(j + 1)}</span>${esc(st.t)}</h4>
                <div class="co-step-media">${st.img ? figure(st.img) : `<div class="co-step-type" aria-hidden="true"><span>${esc(st.t)}</span></div>`}</div>
              </li>`).join('\n')}
            </ol>
          </div>`;
  } else if (c.wideImages) {
    media = `<div class="co-media co-media--wide">${c.wideImages.map(i => figure(i)).join('')}</div>`;
  } else if (imgs.length) {
    media = `<div class="co-media co-media--${imgs.length > 1 ? 'stack' : 'one'}${imgs[0].w < 500 ? ' is-small' : ''}">${imgs.map(i => figure(i)).join('')}</div>`;
  } else if (c.logos) {
    media = `<div class="co-media co-media--logos"><ul class="co-logos" role="list">${c.logos.map(l => `<li class="co-logo-card"><img src="${l.src}" width="${l.w}" height="${l.h}" alt="${esc(l.alt)}" loading="lazy" decoding="async"><span>${esc(l.cap)}</span></li>`).join('')}</ul></div>`;
  } else if (c.figure) {
    media = `<div class="co-media co-media--num"><div class="co-num"><p class="sp-fig co-num-fig">${fig(c.figure)}</p><p class="sp-label">${esc(c.figure.label)}</p></div></div>`;
  } else if (c.logo) {
    media = `<div class="co-media co-media--logo"><div class="co-logo-big${c.logo.wide ? ' is-wide' : ''}"><img src="${c.logo.src}" width="${c.logo.w}" height="${c.logo.h}" alt="${esc(c.logo.alt)}" loading="lazy" decoding="async"></div></div>`;
  } else {
    media = `<div class="co-media co-media--mark" aria-hidden="true"><div class="co-mark"><svg viewBox="48 36 746 700" focusable="false"><defs><mask id="co-m-${c.id}" maskUnits="userSpaceOnUse" x="0" y="0" width="840" height="800"><rect width="840" height="800" fill="#fff"/><path fill="#000" d="M66 512 L312 200 L430 435 L305 650 L305 800 L0 800 L0 512 Z"/><path fill="#000" d="M305 650 L578 332 L762 540 L840 540 L840 800 L200 800 Z"/></mask></defs><circle cx="421" cy="409" r="369" fill="currentColor" mask="url(#co-m-${c.id})"/><path fill="currentColor" d="M260 380 L108 608 L124 628 Z"/><path fill="currentColor" d="M512 472 L324 712 L366 725 Z"/></svg><p>${esc(c.role)}</p></div></div>`;
  }
  // the logo chip sits above the name when real media is shown next to it
  const showChip = c.logo && (imgs.length || wide || c.figure || c.logos);
  const figInBody = c.figure && (imgs.length || wide);
  const body = `
        <div class="co-body">
          <p class="eyebrow co-role">${esc(c.role)}</p>
          ${showChip ? `<span class="co-chip${c.logo.wide ? ' is-wide' : ''}"><img src="${c.logo.src}" width="${c.logo.w}" height="${c.logo.h}" alt="${esc(c.logo.alt)}" loading="lazy" decoding="async"></span>` : ''}
          <h3 class="h3 co-name">${esc(c.name)}</h3>
          <p class="co-desc">${esc(c.desc)}</p>${figInBody ? `
          <div class="co-figure"><p class="sp-fig co-num-fig">${fig(c.figure)}</p><p class="sp-label">${esc(c.figure.label)}</p></div>` : ''}${(c.facts || []).length ? `
          <ul class="co-facts" role="list">${c.facts.map(f => `<li>${esc(f.t)}</li>`).join('')}</ul>` : ''}${(c.brands || []).length ? `
          <ul class="sp-chips co-chips" role="list">${c.brands.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${c.brandLogos ? `
          <div class="sp-brands-wrap co-brands"><h4 class="eyebrow sp-brands-t">Authorised distributor of</h4>
            <ul class="sp-brands" role="list">${c.brandLogos.map(b => `<li class="sp-brand${b.sq ? ' is-sq' : ''}"><img src="${b.src}" width="${b.w}" height="${b.h}" alt="${esc(b.name)} logo" loading="lazy" decoding="async"></li>`).join('')}</ul></div>` : ''}
        </div>`;
  const layout = c.steps ? 'pin' : wide ? 'wide' : hasMedia || c.figure || c.logo ? 'split' : 'split';
  const head = c.steps ? '' : '';
  return `          <article class="co co--${m} co--${layout}${k % 2 ? ' is-flip' : ''}" id="${c.id}" data-motion="${m}">${c.steps ? `${body}\n${media}` : `
          ${media}${body}`}
          </article>`;
}

function page(s, i) {
  const prev = sectors[(i + 7) % 8], next = sectors[(i + 1) % 8];
  let sec = 1;
  const label = t => `<p class="eyebrow sec-label"><span class="sec-no" aria-hidden="true">${pad(++sec)}</span><span class="sec-rule" aria-hidden="true"></span>${t}</p>`;
  const stats = s.stats.length ? `
      <section class="sp-section sp-facts" aria-labelledby="facts-t">
        <div class="wrap">
          ${label('Key facts')}
          <h2 id="facts-t" class="h2 sp-h2" data-reveal="lines">By the <em>numbers</em></h2>
          <ul class="stats sp-stats sp-stats--${s.stats.length}" role="list">
${s.stats.map(t => `            <li class="stat sp-stat"><p class="sp-fig">${fig(t)}</p><p class="sp-label">${esc(t.label)}</p></li>`).join('\n')}
          </ul>
        </div>
      </section>` : '';
  const context = s.context ? `
      <section class="sp-context" aria-label="${esc(s.context.cap)}">
        <div class="wrap">
          <figure class="co-ctx" data-motion="mask-scale" style="--ar:${s.context.w} / ${s.context.h}">${stockImg(s.context, ' loading="lazy"')}<figcaption>${esc(s.context.cap)}<span class="co-tag">Stock photograph</span></figcaption></figure>
        </div>
      </section>` : '';
  const strip = s.strip ? `
          <ul class="co-strip" role="list" aria-label="${esc(s.stripCap)}">
${s.strip.map(t => `            <li class="co-strip-item" style="--ar:${t.w} / ${t.h};--g:${(t.w / t.h).toFixed(3)};--nw:${t.w}px"><figure class="co-img">${img(t)}<figcaption>${esc(t.cap)}</figcaption></figure></li>`).join('\n')}
          </ul>
          <p class="co-strip-cap">${esc(s.stripCap)}</p>` : '';
  const cos = `
      <section class="sp-section sp-companies" aria-labelledby="cos-t">
        <div class="wrap">
          ${label('Companies')}
          <h2 id="cos-t" class="h2 sp-h2" data-reveal="lines">${s.companiesTitle}</h2>${strip}
          <div class="co-list">
${s.companies.map(company).join('\n')}
          </div>
        </div>
      </section>`;
  const jsonld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebPage', name: s.title, description: s.desc, isPartOf: { '@type': 'Organization', name: 'White Rock Group' } });
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(s.title)}</title>
    <meta name="description" content="${esc(s.desc)}" />
    <meta name="theme-color" content="#F6F3EC" />
    <meta property="og:title" content="${esc(s.title)}" />
    <meta property="og:description" content="${esc(s.desc)}" />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary" />
    <script>(function(d){var c=d.documentElement.classList;c.add('has-js');if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;c.add('js');setTimeout(function(){if(!window.__wrg)c.remove('js','has-js')},6000)})(document)</script>
    ${icon}
    <link rel="preload" as="image" href="${s.hero.k ? `/img/sector-${s.hero.k}-1600.webp` : s.hero.src}" imagesrcset="${s.hero.k ? `/img/sector-${s.hero.k}-1600.webp 1600w, /img/sector-${s.hero.k}-800.webp 800w` : ''}" imagesizes="(min-width: 1440px) 1360px, 100vw" fetchpriority="high">
    <script type="module" src="/src/sector-page.js"></script>
  </head>
  <body class="sector-page" data-sector="${s.slug}">
    <a class="skip" href="#main">Skip to content</a>
    <div class="bg" aria-hidden="true"><div class="bg-light"></div><div class="grain"></div></div>
    <div class="progress" aria-hidden="true"><i></i></div>
    <div class="wipe" aria-hidden="true"></div>

    ${nav.trim()}
    <main id="main">
      <section class="sp-hero" aria-labelledby="sector-title">
        <div class="wrap sp-hero-head">
          <div class="sp-hero-title">
            <p class="eyebrow sp-crumb"><a class="link" href="/#sectors">Sectors</a><span aria-hidden="true"> / </span><span>${pad(s.n)} of 08</span></p>
            <h1 id="sector-title" class="sp-title" data-reveal="lines">${s.name}</h1>
          </div>
          <div class="sp-hero-side">
            <p class="sp-cos">${esc(s.cos)}</p>
            <p class="lede sp-lede">${esc(s.lede)}</p>
          </div>
        </div>
        <div class="wrap sp-hero-body">
          <div class="media sp-hero-media${s.hero.banner ? ' is-banner' : ''}" style="--pos:${s.hero.pos}">
            <img ${heroSrc(s.hero)} width="${s.hero.w}" height="${s.hero.h}" alt="${esc(s.hero.alt)}" decoding="async" fetchpriority="high">
          </div>
        </div>
      </section>

      <section class="sp-section sp-about" aria-labelledby="about-t">
        <div class="wrap sp-about-grid">
          <div class="sp-about-head">
            <p class="eyebrow sec-label"><span class="sec-no" aria-hidden="true">01</span><span class="sec-rule" aria-hidden="true"></span>The sector</p>
            <h2 id="about-t" class="h2 sp-h2" data-reveal="lines">What <em>we do</em></h2>
          </div>
          <div class="sp-prose">
${s.paras.map((p, k) => `            <p class="${k === 0 ? 'sp-lead ' : ''}sp-lit">${esc(p.t)}</p>`).join('\n')}
          </div>
        </div>
      </section>
${stats}
${context}
${cos}
      <nav class="sp-section sp-pager" aria-label="More sectors">
        <div class="wrap">
          <div class="sp-pager-grid">
            <a class="sp-pager-link is-prev" href="/sectors/${prev.slug}.html" rel="prev">
              <span class="sp-pager-thumb media" aria-hidden="true"><img src="${thumbOf(prev)}" alt="" width="${prev.hero.k ? 800 : prev.hero.w}" height="${prev.hero.k ? Math.round(800 * prev.hero.h / prev.hero.w) : prev.hero.h}" loading="lazy" decoding="async"></span>
              <span class="sp-pager-text"><span class="eyebrow">Previous · ${pad(prev.n)}</span><span class="sp-pager-name">${esc(prev.short || prev.plain)}</span></span>
            </a>
            <a class="sp-pager-link is-next" href="/sectors/${next.slug}.html" rel="next">
              <span class="sp-pager-text"><span class="eyebrow">Next · ${pad(next.n)}</span><span class="sp-pager-name">${esc(next.short || next.plain)}</span></span>
              <span class="sp-pager-thumb media" aria-hidden="true"><img src="${thumbOf(next)}" alt="" width="${next.hero.k ? 800 : next.hero.w}" height="${next.hero.k ? Math.round(800 * next.hero.h / next.hero.w) : next.hero.h}" loading="lazy" decoding="async"></span>
            </a>
          </div>
          <p class="sp-back"><a class="btn btn-ghost" href="/#sectors"><svg class="btn-arrow btn-arrow-l" width="18" height="12" viewBox="0 0 18 12" aria-hidden="true" focusable="false"><path d="M18 6H2M7 1L2 6l5 5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg><span>Back to all sectors</span></a></p>
        </div>
      </nav>
    </main>

    ${foot}
  </body>
</html>
`;
}

// ---- home ring cards: written between the markers, so data.mjs stays the one source ----
const ringMedia = s => {
  const r = s.ring;
  if (r.type === 'type') return `<div class="media panel-media media--type" aria-hidden="true"><svg class="type-mark" viewBox="48 36 746 700" focusable="false"><defs><mask id="wrg-tm-${s.n}" maskUnits="userSpaceOnUse" x="0" y="0" width="840" height="800"><rect width="840" height="800" fill="#fff"/><path fill="#000" d="M66 512 L312 200 L430 435 L305 650 L305 800 L0 800 L0 512 Z"/><path fill="#000" d="M305 650 L578 332 L762 540 L840 540 L840 800 L200 800 Z"/></mask></defs><circle cx="421" cy="409" r="369" fill="currentColor" mask="url(#wrg-tm-${s.n})"/><path fill="currentColor" d="M260 380 L108 608 L124 628 Z"/><path fill="currentColor" d="M512 472 L324 712 L366 725 Z"/></svg><p class="type-fig">${r.fig}</p><p class="type-cap">${r.cap}</p></div>`;
  const set = `/img/sector-${r.k}-1600.webp 1600w, /img/sector-${r.k}-800.webp 800w`;
  return `<div class="media panel-media"><picture><source type="image/webp" srcset="${set}" sizes="(min-width: 821px) 30vw, 60vw"><img src="/img/sector-${r.k}-1600.webp" srcset="${set}" sizes="(min-width: 821px) 30vw, 60vw" width="${r.w}" height="${r.h}" alt="${esc(r.alt)}" loading="lazy" decoding="async"></picture></div>`;
};
const ring = sectors.map((s, i) => `            <a class="panel" href="/sectors/${s.slug}.html" style="--i:${i}" draggable="false">
              ${ringMedia(s)}
              <div class="panel-body">
                <p class="panel-no" aria-hidden="true">${pad(s.n)}</p>
                <h3 class="h3" id="sec-${s.n}">${s.name.replace(/&amp;/g, '&amp;')}</h3>
                <p class="panel-cos">${esc(s.cos)}</p>
                <p class="panel-text">${esc(s.ringText)}</p>
                <p class="panel-fig"><strong>${s.ringFig[0]}</strong><span>${esc(s.ringFig[1])}</span></p>
              </div>
            </a>`).join('\n');
// the home h3 shows the plain name (Manufacturing for 04), as it always did
const homeName = s => s.short && s.n === 4 ? 'Manufacturing' : s.plain.replace(/&/g, '&amp;');
const ringHtml = ring.replace(/<h3 class="h3" id="sec-(\d)">[^<]*<\/h3>/g, (m, n) => `<h3 class="h3" id="sec-${n}">${homeName(sectors[n - 1])}</h3>`);
sectors.forEach(s => lint('ring ' + s.slug, s.ringText));
if (errors.length) { console.error('gen-sectors FAILED:\n- ' + errors.join('\n- ')); process.exit(1); }

const A = '<!-- sectors:ring:start -->', B = '<!-- sectors:ring:end -->';
const a = idx.indexOf(A), b = idx.indexOf(B);
if (a < 0 || b < 0) { console.error('ring markers missing in index.html'); process.exit(1); }
const newIdx = idx.slice(0, a + A.length) + '\n' + ringHtml + '\n' + idx.slice(b);
if (newIdx !== idx) fs.writeFileSync(path.join(root, 'index.html'), newIdx);

fs.mkdirSync(path.join(root, 'sectors'), { recursive: true });
sectors.forEach((s, i) => fs.writeFileSync(path.join(root, 'sectors', s.slug + '.html'), page(s, i)));

// facts and image tables for the report
if (reportDir) {
  const rows = ['| Sector | Statement | PDF page |', '|---|---|---|'];
  const irows = ['| Sector | Slot | Source | Used where |', '|---|---|---|---|'];
  for (const s of sectors) {
    s.paras.forEach(p => rows.push(`| ${s.plain} | ${p.t.replace(/\|/g, '/')} | ${p.pg} |`));
    s.stats.forEach(t => rows.push(`| ${s.plain} | Stat: ${[t.pre, t.text || t.to, t.unit, t.suf].filter(Boolean).join(' ')} ${t.label} | ${t.pg} |`));
    s.companies.forEach(c => {
      rows.push(`| ${s.plain} | ${c.name}: ${c.desc} | ${c.pg} |`);
      (c.facts || []).forEach(f => rows.push(`| ${s.plain} | ${c.name} fact: ${f.t} | ${f.pg} |`));
      [c.logo, ...(c.images || []), ...(c.wideImages || []), ...(c.logos || []), ...(c.steps || []).map(x => x.img)].filter(Boolean).forEach(im => irows.push(`| ${s.plain} | ${im.src.split('/').pop()} | ${im.source === 'pdf' ? 'PDF page ' + im.pg : ''} | ${c.name} block |`));
    });
    (s.strip || []).forEach(im => irows.push(`| ${s.plain} | ${im.src.split('/').pop()} | PDF page ${im.pg} | photo strip |`));
    if (s.context) irows.push(`| ${s.plain} | ${s.context.base}-{800,1600}.webp | ${s.context.url} (${s.context.credit}, Unsplash) | context band |`);
    irows.push(`| ${s.plain} | page weight | first load ${Math.round(s.weight.first / 1e3)} KB, all images ${Math.round(s.weight.total / 1e3)} KB | |`);
  }
  fs.writeFileSync(path.join(reportDir, 'facts-table.md'), rows.join('\n') + '\n');
  fs.writeFileSync(path.join(reportDir, 'image-table.md'), irows.join('\n') + '\n');
}
console.log('wrote', sectors.length, 'pages and the ring');
