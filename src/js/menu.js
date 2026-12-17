// Mobile menu: aria-expanded toggle, Esc closes, Tab stays inside the menu.
export function init() {
  const btn = document.querySelector('.nav-toggle');
  const menu = document.getElementById('menu');
  if (!btn || !menu) return;
  const root = document.documentElement;
  const label = btn.querySelector('.nav-toggle-label');
  const links = () => [btn, ...menu.querySelectorAll('a[href]')];

  const set = (open, restore = true) => {
    btn.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
    root.classList.toggle('menu-open', open);
    if (label) label.textContent = open ? 'Close' : 'Menu';
    if (open) menu.querySelector('a')?.focus();
    else if (restore) btn.focus();
  };
  const isOpen = () => btn.getAttribute('aria-expanded') === 'true';

  btn.addEventListener('click', () => set(!isOpen()));
  menu.addEventListener('click', e => { if (e.target.closest('a')) set(false, false); });
  document.addEventListener('keydown', e => {
    if (!isOpen()) return;
    if (e.key === 'Escape') { set(false); return; }
    if (e.key !== 'Tab') return;
    const f = links(), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  matchMedia('(min-width: 821px)').addEventListener('change', e => { if (e.matches && isOpen()) set(false, false); });
}
