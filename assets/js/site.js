// On every page: dark mode, keyboard shortcuts, pull-to-refresh and loading pages ahead of time.
function toggleScene() {
  const root = document.documentElement, next = root.dataset.scene === 'dusk' ? 'morning' : 'dusk';
  root.dataset.scene = next;
  try { localStorage.scene = next } catch {}
  window.sound?.(next);
  dispatchEvent(new Event('scenechange'));
}
document.querySelector('.scene').addEventListener('click', toggleScene);
// Stop pull-to-refresh. CSS covers normal browsers, but in-app ones (Instagram, LinkedIn and so on) need the drag itself cancelled.
let fromX = 0, fromY = 0, panel = null;
addEventListener('touchstart', e => { [fromX, fromY] = [e.touches[0].clientX, e.touches[0].clientY]; panel = e.target.closest?.('.games'); }, { passive: true });
addEventListener('touchmove', e => {
  const down = e.touches[0].clientY - fromY, top = panel ? panel.scrollTop : scrollY;
  if (e.cancelable && e.touches.length === 1 && top <= 0 && down > 0 && down >= Math.abs(e.touches[0].clientX - fromX)) e.preventDefault();
}, { passive: false });
// Fetch the other pages ahead of time, so opening them is instant: the menu ones once this page is idle, the rest when pointed at.
const ready = new Set([location.pathname]);
const warm = a => {
  if (!a || a.origin !== location.origin || !a.pathname.endsWith('/') || ready.has(a.pathname) || navigator.connection?.saveData) return;
  ready.add(a.pathname); fetch(a.pathname, { priority: 'low' }).catch(() => ready.delete(a.pathname));
};
addEventListener('load', () => setTimeout(() => document.querySelectorAll('.top a').forEach(warm), 1500));
for (const t of ['pointerover', 'touchstart', 'focusin']) addEventListener(t, e => warm(e.target.closest?.('a')), { passive: true });
const openGames = () => import(document.querySelector('[data-games-src]').dataset.gamesSrc).then(m => m.toggle());
document.querySelectorAll('[data-games]').forEach(b => b.addEventListener('click', openGames));
// D switches dark mode, M mutes and G opens the games, but not while typing or as part of a shortcut such as Cmd+D
addEventListener('keydown', e => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
  if (e.key.toLowerCase() === 'd') toggleScene();
  if (e.key.toLowerCase() === 'g') openGames();
  if (e.key.toLowerCase() === 'm') toggleSound();
});
