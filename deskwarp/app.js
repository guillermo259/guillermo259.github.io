// Cada pestaña abre su ventana. Con teclado no se anima (la acción debe ser instantánea).
const demo = document.querySelector('.demo');
const status = demo.querySelector('[role=status]');
let z = 1;

function set(id, open, animate) {
  const tab = demo.querySelector(`.tab[data-app=${id}]`);
  const win = demo.querySelector(`.win[data-app=${id}]`);
  demo.classList.toggle('instant', !animate);
  if (open) {
    // origen del movimiento: la pestaña. offsetLeft/Top no incluyen la transformación en curso.
    const t = tab.getBoundingClientRect(), d = win.offsetParent.getBoundingClientRect();
    win.style.setProperty('--dx', `${t.left - d.left - win.offsetLeft}px`);
    win.style.setProperty('--dy', `${t.top - d.top - win.offsetTop}px`);
    win.style.zIndex = ++z;
    win.getBoundingClientRect();
  }
  tab.setAttribute('aria-pressed', open);
  win.classList.toggle('open', open);
  demo.querySelector(`.dock [data-app=${id}]`).classList.toggle('open', open);
  demo.querySelector('.empty').hidden = !!demo.querySelector('.win.open');
  status.textContent = (open ? status.dataset.open : status.dataset.closed).replace('%', tab.dataset.name);
}

demo.addEventListener('click', (e) => {
  const tab = e.target.closest('.tab');
  const close = e.target.closest('.bar button');
  if (tab) set(tab.dataset.app, tab.getAttribute('aria-pressed') !== 'true', e.detail > 0);
  if (close) {
    const id = close.closest('.win').dataset.app;
    set(id, false, e.detail > 0);
    demo.querySelector(`.tab[data-app=${id}]`).focus({ preventScroll: true });
  }
});
demo.querySelectorAll('.tab').forEach((b) => (b.disabled = false));
