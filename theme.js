// Mismos temas que ggermo.dev. El portafolio envía el suyo en la dirección: lab.ggermo.dev/#nord
const THEMES = ['ggermo', 'tokyo-night', 'catppuccin', 'gruvbox', 'nord'];
const root = document.documentElement, button = document.getElementById('theme');
function setTheme(name) {
  root.dataset.theme = name;
  try { localStorage.theme = name; } catch {}
  button.textContent = name;
  button.setAttribute('aria-label', root.lang === 'es' ? `Tema: ${name}. Cambiar al siguiente` : `Theme: ${name}. Switch to the next one`);
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
}
setTheme(THEMES.includes(root.dataset.theme) ? root.dataset.theme : THEMES[0]);
if (THEMES.includes(location.hash.slice(1))) history.replaceState(null, '', location.pathname);
button.hidden = false;
button.onclick = () => setTheme(THEMES[(THEMES.indexOf(root.dataset.theme) + 1) % THEMES.length]);
