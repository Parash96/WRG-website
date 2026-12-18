// Page transition between the home page and the sector pages: an ivory wipe with a gold edge rises over the
// page (450ms), then the browser navigates. The sector page starts covered and the wipe lifts (CSS only, see
// wipe.css). Skipped for modifier clicks, new tabs, reduced motion and downloads. bfcache: a page restored with
// the wipe still up has it removed on pageshow, so Back never shows a stuck wipe.
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)');
const DURATION = 450;
let leaving = false;

const wipe = () => {
  let w = document.querySelector('.wipe');
  if (!w) { w = document.createElement('div'); w.className = 'wipe'; w.setAttribute('aria-hidden', 'true'); document.body.appendChild(w); }
  return w;
};

export function leaveTo(href) {
  if (leaving) return;
  if (REDUCED.matches) { location.href = href; return; }
  leaving = true;
  wipe().classList.add('is-leaving');
  setTimeout(() => { location.href = href; }, DURATION);
}

// True when a click should be left to the browser (new tab, download, modifier keys, other button).
export function isPlainClick(e, a) {
  return !(e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (a && (a.target && a.target !== '_self' || a.hasAttribute('download'))));
}

// Same-origin links to another page (not an in-page #hash) play the exit.
export function bindExit(scope = document) {
  scope.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || !isPlainClick(e, a) || REDUCED.matches) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return; // hash-only
    e.preventDefault();
    leaveTo(url.href);
  });
}

addEventListener('pageshow', e => {
  leaving = false;
  if (e.persisted) document.querySelectorAll('.wipe.is-leaving').forEach(w => w.classList.remove('is-leaving'));
});
