// Writes sectors/<slug>.html from one template and data.mjs. Run from the repo root: node gen.mjs <repo>
import fs from 'node:fs';
import path from 'node:path';
import { sectors } from './data.mjs';

const root = process.argv[2];
const idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const esc = s => s.replace(/&(?!amp;|lt;|gt;|quot;|#)/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const raw = s => s; // already-escaped html in data (names with <em>)

// ---- shared shell, taken from the home page so logo and menu stay identical ----
const icon = idx.match(/<link rel="icon"[^>]*>/)[0];
const nav = idx.slice(idx.indexOf('<header class="nav"'), idx.indexOf('<main id="main">'))
  .replace(/href="#top"/g, 'href="/"')
  .replace(/href="#(about|values|sectors|partnerships|contact)"/g, 'href="/#$1"');
const foot = idx.slice(idx.indexOf('<footer class="footer">'), idx.indexOf('</footer>') + 9)
  .replace(/href="#top"/g, 'href="/"')
  .replace(/href="#(about|values|sectors|partnerships|contact)"/g, 'href="/#$1"');

const pad = n => String(n).padStart(2, '0');
const img = (i, extra = '') => `<img src="${i.src}" width="${i.w}" height="${i.h}" alt="${esc(i.alt)}" decoding="async"${extra}>`;
const heroSrc = h => h.k
  ? `src="/img/sector-${h.k}-1600.webp" srcset="/img/sector-${h.k}-1600.webp 1600w, /img/sector-${h.k}-800.webp 800w" sizes="(min-width: 1440px) 1360px, 100vw"`
  : `src="${h.src}"`;
const thumbOf = s => s.hero.k ? `/img/sector-${s.hero.k}-800.webp` : s.hero.src;

function page(s, i) {
  const prev = sectors[(i + 7) % 8], next = sectors[(i + 1) % 8];
  let sec = 1; // 01 is the "The sector" section, labelled below
  const label = (t) => `<p class="eyebrow sec-label"><span class="sec-no" aria-hidden="true">${pad(++sec)}</span><span class="sec-rule" aria-hidden="true"></span>${t}</p>`;

  const stats = s.stats.length ? `
      <section class="sp-section sp-facts" aria-labelledby="facts-t">
        <div class="wrap">
          ${label('Key facts')}
          <h2 id="facts-t" class="h2 sp-h2" data-reveal="lines">By the <em>numbers</em></h2>
          <ul class="stats sp-stats sp-stats--${s.stats.length}" role="list">
${s.stats.map(t => `            <li class="stat sp-stat"><p class="sp-fig">${t.pre ? `<span class="sp-pre">${t.pre}</span>` : ''}${t.text ? `<span class="sp-word">${t.text}</span>` : `<span class="cnt" data-to="${t.to}" data-dec="${t.dec || 0}"><span class="cnt-v">${t.dec ? t.to.toFixed(t.dec) : t.to}</span><span class="cnt-g" aria-hidden="true">${t.dec ? t.to.toFixed(t.dec) : t.to}</span></span>`}${t.unit ? `<span class="sp-unit">${t.unit}</span>` : ''}${t.suf ? `<span class="sp-unit sp-suf">${t.suf}</span>` : ''}</p><p class="sp-label">${esc(t.label)}</p></li>`).join('\n')}
          </ul>
        </div>
      </section>` : '';

  const cards = `
      <section class="sp-section sp-companies" aria-labelledby="cos-t">
        <div class="wrap">
          ${label('Companies')}
          <h2 id="cos-t" class="h2 sp-h2" data-reveal="lines">${s.companiesTitle}</h2>
          <ul class="sp-cards sp-cards--${s.companies.length}" role="list">
${s.companies.map(c => `            <li class="sp-card">
              <div class="sp-card-top">${c.logo ? `<span class="sp-card-logo${c.logo.wide ? ' is-wide' : ''}">${img(c.logo, ' loading="lazy"')}</span>` : ''}<p class="eyebrow">${esc(c.tag)}</p></div>
              <h3 class="h3 sp-card-name">${esc(c.name)}</h3>
              <p class="sp-card-text">${esc(c.text)}</p>${c.chips ? `
              <ul class="sp-chips" role="list">${c.chips.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
            </li>`).join('\n')}
          </ul>${s.brands ? `
          <div class="sp-brands-wrap">
            <h3 class="eyebrow sp-brands-t">Authorised distributor of</h3>
            <ul class="sp-brands" role="list">${s.brands.map(b => `<li class="sp-brand${b.sq ? ' is-sq' : ''}"><img src="${b.src}" width="${b.w}" height="${b.h}" alt="${esc(b.name)} logo" loading="lazy" decoding="async"></li>`).join('')}</ul>
          </div>` : ''}
        </div>
      </section>`;

  const gallery = s.gallery ? `
      <section class="sp-section sp-gallery" aria-labelledby="gal-t">
        <div class="wrap">
          ${label('In pictures')}
          <h2 id="gal-t" class="h2 sp-h2" data-reveal="lines">From the <em>field</em></h2>
          <ul class="sp-gal sp-gal--${s.gallery.length}${s.gallery[0].wide ? ' is-wide' : ''}" role="list">
${s.gallery.map(g => `            <li class="media sp-gal-item" style="--ar:${g.w} / ${g.h};--g:${(g.w / g.h).toFixed(3)};--nw:${g.w}px">${img(g, ' loading="lazy"')}</li>`).join('\n')}
          </ul>
        </div>
      </section>` : '';

  const aside = s.figs ? `
        <div class="sp-aside">
${s.figs.map(g => `          <div class="media sp-aside-item" style="--ar:${g.w} / ${g.h};--nw:${g.w}px">${img(g, ' loading="lazy"')}</div>`).join('\n')}
        </div>` : '';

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
        <div class="wrap sp-about-grid${s.figs ? ' has-aside' : ''}">
          <div class="sp-about-head">
            <p class="eyebrow sec-label"><span class="sec-no" aria-hidden="true">01</span><span class="sec-rule" aria-hidden="true"></span>The sector</p>
            <h2 id="about-t" class="h2 sp-h2" data-reveal="lines">What <em>we do</em></h2>
          </div>
          <div class="sp-prose">
${s.paras.map((p, k) => `            <p class="${k === 0 ? 'sp-lead ' : ''}sp-lit">${esc(p.t)}</p>`).join('\n')}
          </div>${aside}
        </div>
      </section>
${stats}
${cards}
${gallery}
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

fs.mkdirSync(path.join(root, 'sectors'), { recursive: true });
sectors.forEach((s, i) => fs.writeFileSync(path.join(root, 'sectors', s.slug + '.html'), page(s, i)));

// facts table for the report
const rows = ['| Sector | Statement | PDF page |', '|---|---|---|'];
for (const s of sectors) {
  s.paras.forEach(p => rows.push(`| ${s.plain} | ${p.t.replace(/\|/g, '/')} | ${p.pg} |`));
  s.stats.forEach(t => rows.push(`| ${s.plain} | Stat: ${[t.pre, t.text || t.to, t.unit, t.suf].filter(Boolean).join(' ')} ${t.label} | ${t.pg} |`));
  s.companies.forEach(c => rows.push(`| ${s.plain} | Card ${c.name}: ${c.text}${c.chips ? ' [' + c.chips.join('; ') + ']' : ''} | ${c.pg} |`));
}
fs.writeFileSync(path.join(process.argv[3] || '.', 'facts-table.md'), rows.join('\n') + '\n');
console.log('wrote', sectors.length, 'pages');
