(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const es = document.documentElement.lang === 'es';
const t = (english, spanish) => (es ? spanish : english);
const locale = t('en-US', 'es-US');
const MAIL = 'guillermoH259@gmail.com';
const LINKS = {
  github: 'https://github.com/guillermo259',
  twitter: 'https://twitter.com/guillermoH259',
  linkedin: 'https://linkedin.com/in/guillermo-hernandez',
};
$('#year').textContent = new Date().getFullYear();

async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}
function flash(btn, text) {
  const old = btn.dataset.label ||= btn.textContent;
  btn.textContent = text;
  clearTimeout(btn._t);
  btn._t = setTimeout(() => { btn.textContent = old; }, 1800);
}

/* ---------- GitHub activity (real data, or nothing) ---------- */
const plural = (n) => `${n.toLocaleString('en-US')} ${t('contribution', n === 1 ? 'contribución' : 'contribuciones')}${!es && n !== 1 ? 's' : ''}`;
fetch('https://github-contributions-api.jogruber.de/v4/guillermo259?y=last')
  .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(({ contributions: days }) => {
    if (!days?.length) return;
    const heat = $('#heat');
    const pad = new Date(days[0].date + 'T00:00Z').getUTCDay();
    const weeks = Math.ceil((pad + days.length) / 7);
    const cells = [...Array(pad).fill(null), ...days];
    cells.forEach((d, i) => {
      const el = document.createElement('i');
      el.className = d ? `l${d.level}` : 'pad';
      if (Math.floor(i / 7) < weeks - 27) el.classList.add('old');
      if (d) el.title = `${d.date}: ${plural(d.count)}`;
      heat.append(el);
    });
    if (innerWidth > 640) heat.style.gridTemplateColumns = `repeat(${weeks}, 1fr)`;
    const total = days.reduce((n, d) => n + d.count, 0);
    heat.setAttribute('role', 'img');
    heat.setAttribute('aria-label', t(`Calendar of ${plural(total)} on GitHub in the last year`, `Calendario con ${plural(total)} en GitHub en el último año`));
    heat.hidden = false;
    $('#heat-text').firstChild.textContent = t(`${plural(total)} in the last year. See them on `, `${plural(total)} en el último año. Míralas en `);
  })
  .catch(() => {});

/* ---------- Verse of the day ---------- */
// Same order in both lists. English text: King James Version
const VERSES_ES = [
  ["Filipenses 4:13", "Todo lo puedo en Cristo que me fortalece.", "Fortaleza"],
  ["Salmos 23:1", "El Señor es mi pastor; nada me faltará.", "Confianza"],
  ["Jeremías 29:11", "Porque yo sé los planes que tengo para vosotros —declara el Señor— planes de bienestar y no de calamidad, para daros un futuro y una esperanza.", "Esperanza"],
  ["Proverbios 3:5-6", "Fíate de Jehová de todo tu corazón, y no te apoyes en tu propia prudencia. Reconócelo en todos tus caminos, y él enderezará tus veredas.", "Sabiduría"],
  ["Isaías 40:31", "Pero los que esperan en Jehová tendrán nuevas fuerzas; levantarán alas como las águilas; correrán, y no se cansarán; caminarán, y no se fatigarán.", "Renovación"],
  ["Josué 1:9", "Mira que te mando que te esfuerces y seas valiente; no temas ni desmayes, porque Jehová tu Dios estará contigo en dondequiera que vayas.", "Valentía"],
  ["Romanos 8:28", "Y sabemos que para los que aman a Dios, todas las cosas cooperan para bien, esto es, para los que conforme a su propósito son llamados.", "Propósito"],
  ["Salmos 46:1", "Dios es nuestro amparo y fortaleza, nuestro pronto auxilio en las tribulaciones.", "Protección"],
  ["Mateo 11:28", "Venid a mí todos los que estáis trabajados y cargados, y yo os haré descansar.", "Paz"],
  ["Salmos 119:105", "Lámpara es a mis pies tu palabra, y lumbrera a mi camino.", "Guía"],
  ["Proverbios 16:3", "Encomienda a Jehová tus obras, y tus pensamientos serán afirmados.", "Éxito"],
  ["2 Timoteo 1:7", "Porque no nos ha dado Dios espíritu de cobardía, sino de poder, de amor y de dominio propio.", "Poder"],
  ["1 Corintios 16:14", "Todas vuestras cosas sean hechas con amor.", "Amor"],
  ["Hebreos 11:1", "Es, pues, la fe la certeza de lo que se espera, la convicción de lo que no se ve.", "Fe"],
  ["Salmos 37:4", "Deléitate asimismo en Jehová, y él te concederá las peticiones de tu corazón.", "Gozo"],
  ["Juan 14:27", "La paz os dejo, mi paz os doy; yo no os la doy como el mundo la da. No se turbe vuestro corazón, ni tenga miedo.", "Paz"],
  ["Colosenses 3:23", "Y todo lo que hagáis, hacedlo de corazón, como para el Señor y no para los hombres.", "Dedicación"],
  ["Salmos 118:24", "Este es el día que hizo Jehová; nos gozaremos y alegraremos en él.", "Gratitud"],
  ["Mateo 6:33", "Mas buscad primeramente el reino de Dios y su justicia, y todas estas cosas os serán añadidas.", "Prioridad"],
  ["1 Pedro 5:7", "Echando toda vuestra ansiedad sobre él, porque él tiene cuidado de vosotros.", "Cuidado"]
];
const VERSES = es ? VERSES_ES : [
  ["Philippians 4:13", "I can do all things through Christ which strengtheneth me.", "Strength"],
  ["Psalm 23:1", "The LORD is my shepherd; I shall not want.", "Trust"],
  ["Jeremiah 29:11", "For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end.", "Hope"],
  ["Proverbs 3:5-6", "Trust in the LORD with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths.", "Wisdom"],
  ["Isaiah 40:31", "But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.", "Renewal"],
  ["Joshua 1:9", "Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.", "Courage"],
  ["Romans 8:28", "And we know that all things work together for good to them that love God, to them who are the called according to his purpose.", "Purpose"],
  ["Psalm 46:1", "God is our refuge and strength, a very present help in trouble.", "Protection"],
  ["Matthew 11:28", "Come unto me, all ye that labour and are heavy laden, and I will give you rest.", "Peace"],
  ["Psalm 119:105", "Thy word is a lamp unto my feet, and a light unto my path.", "Guidance"],
  ["Proverbs 16:3", "Commit thy works unto the LORD, and thy thoughts shall be established.", "Success"],
  ["2 Timothy 1:7", "For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind.", "Power"],
  ["1 Corinthians 16:14", "Let all your things be done with charity.", "Love"],
  ["Hebrews 11:1", "Now faith is the substance of things hoped for, the evidence of things not seen.", "Faith"],
  ["Psalm 37:4", "Delight thyself also in the LORD; and he shall give thee the desires of thine heart.", "Joy"],
  ["John 14:27", "Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you. Let not your heart be troubled, neither let it be afraid.", "Peace"],
  ["Colossians 3:23", "And whatsoever ye do, do it heartily, as to the Lord, and not unto men;", "Dedication"],
  ["Psalm 118:24", "This is the day which the LORD hath made; we will rejoice and be glad in it.", "Gratitude"],
  ["Matthew 6:33", "But seek ye first the kingdom of God, and his righteousness; and all these things shall be added unto you.", "Priority"],
  ["1 Peter 5:7", "Casting all your care upon him; for he careth for you.", "Care"]
];
const now = new Date();
const day = Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(now.getFullYear(), 0, 0)) / 864e5);
const today = day % VERSES.length;
let verse = today;
const verseText = () => `"${VERSES[verse][1]}" (${VERSES[verse][0]})`;
function showVerse(i) {
  verse = (i + VERSES.length) % VERSES.length;
  const [ref, text, theme] = VERSES[verse];
  $('#v-ref').textContent = ref;
  $('#v-text').textContent = text;
  $('#v-theme').textContent = theme;
}
showVerse(today);
$('#vctl').hidden = $('#v-all').hidden = false;
$('#vctl').addEventListener('click', (e) => {
  if (e.target.dataset.v) showVerse(verse + Number(e.target.dataset.v));
});
VERSES.forEach(([ref, , theme], i) => {
  const li = document.createElement('li');
  const b = document.createElement('button');
  const about = document.createElement('span');
  b.type = 'button';
  about.textContent = ` ${theme}`;
  b.append(ref, about);
  b.onclick = () => { showVerse(i); $('#v-all').open = false; $('.verse').scrollIntoView({ block: 'nearest' }); };
  li.append(b);
  $('#v-list').append(li);
});

/* ---------- Contact ---------- */
$('#copy-mail').hidden = false;
$('#copy-mail').onclick = async (e) => flash(e.currentTarget, (await copy(MAIL)) ? t('Copied', 'Copiado') : t('Copy failed', 'No se pudo copiar'));
const form = $('#form'), nameField = $('#f-name');
form.noValidate = true;
$$('.js', form).forEach((el) => { el.hidden = false; });
const topic = () => $('[name=text]:checked', form);
function check(field, ok, message) {
  $('#' + (field.getAttribute('aria-describedby') || 'e-topic')).textContent = ok ? '' : message;
  if (field === nameField) field.setAttribute('aria-invalid', String(!ok));
  return ok;
}
const checkTopic = () => check($('[name=text]', form), topic(), t('Choose a topic.', 'Elige un tema.'));
const checkName = () => check(nameField, nameField.value.trim(), t('Write your name.', 'Escribe tu nombre.'));
$('.chips').addEventListener('change', checkTopic);
nameField.addEventListener('input', () => { if (nameField.getAttribute('aria-invalid') === 'true') checkName(); });
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const topicOk = checkTopic(), nameOk = checkName();
  if (!topicOk) return $('[name=text]', form).focus();
  if (!nameOk) return nameField.focus();
  const hello = topic().value.replace('Guillermo, ', () => `Guillermo, ${t("I'm", 'soy')} ${nameField.value.trim()}. `);
  const text = [hello.replace('. quiero', '. Quiero'), $('#f-msg').value.trim()].filter(Boolean).join('\n\n');
  const url = `${form.action}?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank', 'noopener');
  const link = Object.assign(document.createElement('a'), { href: url, target: '_blank', rel: 'noopener', textContent: t('Open it here', 'Ábrelo aquí') });
  $('#form-note').replaceChildren(t('WhatsApp did not open? ', '¿No se abrió WhatsApp? '), link, '.');
});

/* ---------- Shell ---------- */
const sections = $$('[data-dir]');
const dirs = sections.filter((s) => s.dataset.dir);
const files = $$('[data-file]');
const cli = $('#cli'), out = $('#out'), panel = $('#panel'), toggle = $('#toggle');
const wide = matchMedia('(min-width: 60rem)');
const small = matchMedia('(max-width: 40rem)');
const touch = matchMedia('(pointer: coarse)');
const shell = $('#shell');
const filesIn = (s) => $$('[data-file]', s).map((f) => f.dataset.file);
// Section names work in both languages
const ALIAS = { 'tech-stack': 'stack', tecnologias: 'stack', proyectos: 'projects', articulos: 'articles', changelog: 'articles', blog: 'articles', resenas: 'reviews', opiniones: 'reviews', recomendaciones: 'reviews', habilidades: 'skills', contacto: 'contact' };
let here = sections[0];
let past = [], cursor = 0;

function setOpen(open) {
  panel.hidden = !open;
  toggle.hidden = !open;
  if (open) out.scrollTop = out.scrollHeight;
}
// Keep the menu above the on-screen keyboard
const view = window.visualViewport;
view?.addEventListener('resize', () => {
  if (view.scale < 1.05) document.documentElement.style.setProperty('--visible', `${Math.round(view.height)}px`);
});
function print(text, cls) {
  const line = document.createElement('div');
  if (cls) line.className = cls;
  line.textContent = text;
  out.append(line);
  while (out.childElementCount > 200) out.firstChild.remove();
  out.scrollTop = out.scrollHeight;
}
const fail = (text) => { print(text, 'bad'); };

// The prompt always shows the section you are reading
// A section you jump to stays current until you scroll by hand
let queued = false, pinned = null;
function locate() {
  queued = false;
  const line = Math.min(innerHeight * 0.4, 260);
  const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
  here = pinned || (atEnd ? sections.at(-1) : sections.filter((s) => s.getBoundingClientRect().top <= line).at(-1) || sections[0]);
  $('#cwd').textContent = here.dataset.dir ? `~/${here.dataset.dir}` : '~';
  $$('.bar nav a').forEach((a) => {
    if (a.hash === `#${here.id}`) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(locate); } }, { passive: true });
addEventListener('resize', locate);
const unpin = () => { pinned = null; };
['wheel', 'touchmove', 'pointerdown'].forEach((t) => addEventListener(t, unpin, { passive: true }));
addEventListener('keydown', (e) => { if (/^(Arrow|Page|Home|End|Tab| )/.test(e.key)) unpin(); });
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', () => { pinned = sections.find((s) => `#${s.id}` === a.hash) || null; locate(); }));

function go(el, hash) {
  setOpen(false);
  if (hash) history.replaceState(null, '', hash);
  pinned = el.closest('[data-dir]');
  el.scrollIntoView({ block: 'start' });
  locate();
}
const clean = (p) => p.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^~\/?|^\.\/|^\//, '').replace(/\/$/, '');
function findDir(arg) {
  const p = clean(arg);
  if (['', '..', 'home', 'about', 'inicio'].includes(p)) return sections[0];
  if (p === '.') return here;
  const name = p.replace(/^\.\.\//, '');
  return dirs.find((s) => s.id === (ALIAS[name] || name));
}
function findFile(arg) {
  const parts = clean(arg).split('/');
  const name = parts.at(-1).replace(/\.md$/, '') + '.md';
  return files.find((f) => f.dataset.file === name);
}
function openFile(f) {
  f.open = true;
  const group = f.closest('.group');
  if (group) showGroup(group);
  if (wide.matches) { f._pick(); go(f.closest('[data-dir]')); } else go(f);
}

/* ---------- lazygit-style list and preview, built from the <details> ---------- */
const lists = new Map();
$$('.files').forEach((box) => {
  const section = box.closest('[data-dir]');
  const items = $$('details', box);
  const tui = document.createElement('div');
  tui.className = 'tiles tui';
  tui.innerHTML = '<div class="win list"><p class="title"></p><div role="tablist" aria-orientation="vertical"></div><p class="count"></p></div>';
  const heading = (box.closest('.group') ? $('.group-title', box.parentElement) : $('h2', section)).textContent;
  $('.title', tui).textContent = heading;
  const list = $('[role=tablist]', tui);
  list.setAttribute('aria-label', heading);
  const pick = (n, focus) => {
    const at = Math.max(0, Math.min(items.length - 1, n));
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === at));
      tab.tabIndex = i === at ? 0 : -1;
      panes[i].hidden = i !== at;
    });
    $('.count', tui).textContent = `${at + 1} ${t('of', 'de')} ${items.length}`;
    lists.get(box).at = at;
    if (focus) tabs[at].focus({ preventScroll: true });
  };
  const tabs = [], panes = [];
  items.forEach((d, i) => {
    const id = d.dataset.file.replace('.md', '');
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.id = `tab-${id}`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', `pane-${id}`);
    tab.append(Object.assign(document.createElement('span'), { textContent: $('h3', d).textContent }), Object.assign($('.kind', d).cloneNode(true), { className: 'k' }));
    tab.onclick = () => pick(i);
    const pane = document.createElement('div');
    pane.className = 'win pane';
    pane.id = `pane-${id}`;
    pane.tabIndex = 0;
    pane.setAttribute('role', 'tabpanel');
    pane.setAttribute('aria-labelledby', tab.id);
    const title = Object.assign(document.createElement('p'), { className: 'title', textContent: $('.kind', d).textContent });
    pane.append(title, $('h3', d).cloneNode(true), $('.sum', d).cloneNode(true), $('.doc', d).cloneNode(true));
    d._pick = () => pick(i);
    tabs.push(tab);
    panes.push(pane);
    list.append(tab);
    tui.append(pane);
  });
  lists.set(box, { pick, at: 0 });
  list.addEventListener('keydown', (e) => {
    const { at } = lists.get(box);
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: items.length }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pick(to, true);
  });
  pick(0);
  box.after(tui);
});

/* ---------- Tabs that split a section into groups ---------- */
const groups = $$('.group');
function showGroup(group, focus) {
  $$('.group', group.parentElement).forEach((g) => {
    const on = g === group, tab = document.getElementById(`tab-${g.id}`);
    g.hidden = !on;
    tab.setAttribute('aria-selected', String(on));
    tab.tabIndex = on ? 0 : -1;
    if (on && focus) tab.focus({ preventScroll: true });
  });
}
new Set(groups.map((g) => g.parentElement)).forEach((section) => {
  const mine = $$('.group', section);
  const bar = document.createElement('div');
  bar.className = 'groups';
  bar.setAttribute('role', 'tablist');
  bar.setAttribute('aria-label', $('h2', section).textContent);
  mine.forEach((g) => {
    const tab = Object.assign(document.createElement('button'), { type: 'button', id: `tab-${g.id}`, textContent: g.dataset.tab });
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', g.id);
    tab.onclick = () => showGroup(g);
    g.setAttribute('role', 'tabpanel');
    g.setAttribute('aria-labelledby', tab.id);
    $('.group-title', g).classList.add('sr');
    bar.append(tab);
  });
  bar.addEventListener('keydown', (e) => {
    const at = mine.findIndex((g) => !g.hidden);
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: mine.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    showGroup(mine[(to + mine.length) % mine.length], true);
  });
  mine[0].before(bar);
  showGroup(mine[0]);
});

/* ---------- Hero background: loads after the page, tinted with the theme ---------- */
let background = null;
const bgOptions = () => ({
  glyphs: 'characters', scale: 1.6, gridMul: [2.8, 1], digitSize: 1.3, timeScale: 0.35, scanlineIntensity: 0.3,
  flickerAmount: 0.5, curvature: 0.12, brightness: 0.8, glow: 0.4, vignette: 0.15,
  tint: getComputedStyle(document.documentElement).getPropertyValue('--brand').trim(),
  dpr: Math.min(devicePixelRatio, small.matches ? 1 : 1.5),
});
const idle = window.requestIdleCallback || ((run) => setTimeout(run, 200));
const loaded = new Promise((done) => { if (document.readyState === 'complete') done(); else addEventListener('load', done, { once: true }); });
loaded.then(() => new Promise((done) => idle(done))).then(() => import('/site/bg-terminal.js')).then(async ({ default: mount }) => {
  const canvas = document.createElement('canvas');
  $('#bg').append(canvas);
  background = await mount($('#bg'), bgOptions());
  if (background) background.set(bgOptions()); // The theme may have changed while it loaded
  else canvas.remove();
}).catch(() => {}); // Without WebGL the hero keeps its plain background

/* ---------- Themes ---------- */
const THEMES = ['ggermo', 'tokyo-night', 'catppuccin', 'gruvbox', 'nord'];
const root = document.documentElement;
function setTheme(name) {
  root.dataset.theme = name;
  try { localStorage.theme = name; } catch {}
  $('#theme').textContent = name;
  $('#theme').setAttribute('aria-label', t(`Theme: ${name}. Switch to the next one`, `Tema: ${name}. Cambiar al siguiente`));
  background?.set(bgOptions());
  $('.all a').hash = name; // The lab opens with the same theme
  $('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
}
const nextTheme = () => setTheme(THEMES[(THEMES.indexOf(root.dataset.theme) + 1) % THEMES.length]);
setTheme(THEMES.includes(root.dataset.theme) ? root.dataset.theme : THEMES[0]);
$('#theme').hidden = $('#menu').hidden = $('#clock').hidden = false;
$('#theme').onclick = nextTheme;

/* ---------- Clock: the time where Guillermo works ---------- */
const clock = new Intl.DateTimeFormat(locale, { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: '2-digit' });
const tick = () => { $('#clock').textContent = `Doral, ${clock.format(new Date())}`; };
tick();
setInterval(tick, 10000);

/* ---------- Launcher ---------- */
const launcher = $('#launcher'), q = $('#q'), hits = $('#hits');
const ENTRIES = [
  ...sections.map((s, i) => [s.id === 'home' ? t('Home', 'Inicio') : $('h2', s).textContent, `${t('section', 'sección')} ${i + 1}`, () => go(s, `#${s.id}`)]),
  ...files.map((f) => [$('h3', f).textContent, $('.kind', f).textContent, () => openFile(f)]),
  [t('Español', 'English'), t('language', 'idioma'), () => $('#lang').click()],
  ...THEMES.map((name) => [name, t('theme', 'tema'), () => setTheme(name)]),
  ...Object.entries(LINKS).map(([n, url]) => [n, t('opens in a new tab', 'se abre en otra pestaña'), () => window.open(url, '_blank', 'noopener')]),
];
let found = [], sel = 0;
function mark(n) {
  sel = found.length ? (n + found.length) % found.length : 0;
  [...hits.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === sel)));
  const li = found.length ? hits.children[sel] : null;
  if (li) {
    q.setAttribute('aria-activedescendant', li.id);
    // Scroll the list only: scrollIntoView would also move the page
    const box = hits.getBoundingClientRect(), row = li.getBoundingClientRect();
    if (row.top < box.top) hits.scrollTop -= box.top - row.top;
    else if (row.bottom > box.bottom) hits.scrollTop += row.bottom - box.bottom;
  }
  else q.removeAttribute('aria-activedescendant');
}
function search() {
  const plain = (x) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const words = plain(q.value).split(/\s+/).filter(Boolean);
  found = ENTRIES.filter(([a, b]) => words.every((w) => plain(`${a} ${b}`).includes(w)));
  hits.replaceChildren(...found.map(([a, b], i) => {
    const li = document.createElement('li');
    li.id = `hit-${i}`;
    li.setAttribute('role', 'option');
    li.append(a, Object.assign(document.createElement('span'), { textContent: b }));
    li.onclick = () => launch(i);
    return li;
  }));
  if (!found.length) {
    const li = Object.assign(document.createElement('li'), { textContent: t('No matches. Try "projects".', 'Sin resultados. Prueba "proyectos".') });
    li.setAttribute('role', 'option');
    li.setAttribute('aria-disabled', 'true');
    hits.append(li);
  }
  mark(0);
}
function launch(i) {
  if (!found[i]) return;
  launcher.close();
  found[i][2]();
}
function openLauncher() {
  setOpen(false);
  q.value = '';
  launcher.showModal();
  search();
  hits.scrollTop = 0;
  // On touch screens, focusing the search would open the keyboard over the menu
  (touch.matches || small.matches ? launcher : q).focus({ preventScroll: true });
}
$('#menu').onclick = openLauncher;
$('#shut').onclick = () => launcher.close();
q.addEventListener('input', search);
q.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); mark(sel + (e.key === 'ArrowDown' ? 1 : -1)); }
  else if (e.key === 'Enter') { e.preventDefault(); launch(sel); }
});
launcher.addEventListener('click', (e) => { if (e.target === launcher) launcher.close(); });
let keysOn = true;

const NODIR = t('no such directory', 'no existe el directorio'), TRY = t('Try', 'Prueba');
const COMMANDS = {
  help: [t('list the commands', 'muestra los comandos'), () => {
    const width = 10;
    for (const [name, [about]] of Object.entries(COMMANDS)) if (about) print(name.padEnd(width) + about);
    print(t(`\nKeys: 1-${sections.length} sections, j and k move in a list, t theme, / prompt, Ctrl+K menu.`, `\nTeclas: 1-${sections.length} secciones, j y k se mueven en una lista, t tema, / terminal, Ctrl+K menú.`));
  }],
  ls: [t('list what is here', 'muestra lo que hay aquí'), (arg = '') => {
    if (arg.startsWith('-')) arg = '';
    const dir = arg ? findDir(arg) : here;
    if (!dir) return fail(`ls: ${arg}: ${NODIR}`);
    if (dir === sections[0]) return print(dirs.map((d) => d.dataset.dir + '/').join('\n'));
    const names = filesIn(dir);
    const items = names.length ? names
      : dir.id === 'stack' ? $$('tbody th', dir).map((t) => t.textContent)
      : dir.id === 'contact' ? ['whatsapp', 'email', ...Object.keys(LINKS)]
      : $$(dir.id === 'reviews' ? 'figcaption b' : 'h3', dir).map((t) => t.textContent);
    print(items.join('\n'));
  }],
  cd: [t('go to a section, as in cd projects', 'va a una sección, como cd proyectos'), (arg = '') => {
    const group = groups.find((g) => [g.id, clean(g.dataset.tab)].includes(clean(arg).split('/').at(-1).replace(/ /g, '-')));
    if (group) showGroup(group);
    const dir = group ? group.closest('[data-dir]') : findDir(arg);
    if (dir) return go(dir, `#${dir.id}`);
    fail(findFile(arg) ? `cd: ${arg}: ${t('not a directory. Try', 'no es un directorio. Prueba')} cat ${arg}` : `cd: ${arg}: ${NODIR}. ${TRY} ls ~`);
  }],
  cat: [t('open a file, as in cat servio.md', 'abre un archivo, como cat servio.md'), (arg) => {
    if (!arg) return fail(t('cat: name a file. Try ls projects', 'cat: indica un archivo. Prueba ls proyectos'));
    const f = findFile(arg);
    if (f) return openFile(f);
    fail(findDir(arg) ? `cat: ${arg}: ${t('is a directory. Try', 'es un directorio. Prueba')} cd ${arg}` : `cat: ${arg}: ${t('no such file', 'no existe el archivo')}`);
  }],
  open: [t('visit github, twitter or linkedin', 'visita github, twitter o linkedin'), (arg = '') => {
    const url = LINKS[arg.toLowerCase()];
    if (!url) return fail(`open: ${t('choose', 'elige')} ${Object.keys(LINKS).join(', ')}`);
    window.open(url, '_blank', 'noopener');
    print(url);
  }],
  theme: [t('change colors, as in theme nord', 'cambia los colores, como theme nord'), (name) => {
    if (!name) { nextTheme(); return print(root.dataset.theme); }
    if (!THEMES.includes(name)) return fail(`theme: ${t('choose', 'elige')} ${THEMES.join(', ')}`);
    setTheme(name);
    print(name);
  }],
  keys: [t('turn single-key shortcuts on or off', 'activa o desactiva los atajos de una tecla'), (v) => {
    if (v !== 'on' && v !== 'off') return print(t(`Shortcuts are ${keysOn ? 'on' : 'off'}. Type keys ${keysOn ? 'off' : 'on'} to change that.`, `Los atajos están ${keysOn ? 'activos' : 'desactivados'}. Escribe keys ${keysOn ? 'off' : 'on'} para cambiarlo.`));
    keysOn = v === 'on';
    print(t(`Shortcuts are ${v}.`, `Atajos ${keysOn ? 'activos' : 'desactivados'}.`));
  }],
  whoami: [t('who is behind this', 'quién está detrás de esto'), () => print(`Guillermo Hernández\n${$('#role').textContent}`)],
  fortune: [t('print a random verse', 'muestra un versículo al azar'), () => { showVerse(Math.floor(Math.random() * VERSES.length)); print(verseText()); }],
  lang: [t('switch to Spanish', 'cambia a inglés'), () => $('#lang').click()],
  hire: [t('start a WhatsApp chat', 'inicia una conversación por WhatsApp'), () => { go($('#contact'), '#contact'); $('[name=text]').focus({ preventScroll: true }); }],
  history: [t('show past commands', 'muestra los comandos anteriores'), () => print(past.map((c, i) => `${String(i + 1).padStart(3)}  ${c}`).join('\n'))],
  clear: [t('clear the output', 'limpia la salida'), () => { out.replaceChildren(); }],
  pwd: ['', () => print(here.dataset.dir ? `/home/ggermo/${here.dataset.dir}` : '/home/ggermo')],
  date: ['', () => print(new Date().toString())],
  echo: ['', (...a) => print(a.join(' '))],
  exit: ['', () => { setOpen(false); cli.blur(); }],
  sudo: ['', () => fail(t('ggermo is not in the sudoers file. This incident will be reported.', 'ggermo no está en el archivo sudoers. Se informará de este incidente.'))],
};

function run(raw) {
  const text = raw.trim();
  if (!text) return;
  setOpen(true);
  print(`${$('#cwd').textContent}$ ${text}`, 'in');
  past.push(text);
  cursor = past.length;
  const [name, ...args] = text.split(/\s+/);
  const key = name.toLowerCase();
  if (Object.hasOwn(COMMANDS, key)) return COMMANDS[key][1](...args);
  if (/^(\.\/)?hire(_me)?(\.sh)?$/.test(key)) return COMMANDS.hire[1]();
  // Bare names work too: "projects" or "servio.md"
  const dir = findDir(key), file = findFile(key);
  if (dir) return COMMANDS.cd[1](key);
  if (file) return openFile(file);
  fail(`${name}: ${t('command not found', 'comando no encontrado')}. ${TRY} help`);
}

function complete() {
  const value = cli.value;
  const parts = value.split(/\s+/);
  const last = parts.at(-1).toLowerCase();
  const cmd = parts[0].toLowerCase();
  const pool = parts.length < 2 ? Object.keys(COMMANDS)
    : cmd === 'open' ? Object.keys(LINKS)
    : cmd === 'theme' ? THEMES
    : cmd === 'cat' ? files.map((f) => f.dataset.file)
    : ['cd', 'ls'].includes(cmd) ? dirs.map((d) => d.dataset.dir) : [];
  const hits = pool.filter((n) => n.startsWith(last));
  if (!last || !hits.length) return false;
  let common = hits[0];
  while (!hits.every((h) => h.startsWith(common))) common = common.slice(0, -1);
  if (common === last) {
    if (hits.length < 2) return false;
    setOpen(true);
    print(hits.join('  '));
    return true;
  }
  parts[parts.length - 1] = common;
  cli.value = parts.join(' ') + (hits.length === 1 && parts.length === 1 ? ' ' : '');
  return true;
}

$('#prompt').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = cli.value;
  cli.value = '';
  run(v);
});
cli.addEventListener('keydown', (e) => {
  if (e.key === 'Tab' && !e.shiftKey && cli.value && complete()) e.preventDefault();
  else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    e.preventDefault();
    cursor = Math.max(0, Math.min(past.length, cursor + (e.key === 'ArrowUp' ? -1 : 1)));
    cli.value = past[cursor] || '';
  }
});
shell.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (document.activeElement !== cli) cli.focus();
  setOpen(false);
});
toggle.onclick = () => { setOpen(false); cli.focus(); };
document.addEventListener('pointerdown', (e) => { if (!shell.contains(e.target)) setOpen(false); });
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (!launcher.open) openLauncher();
    return;
  }
  if (!keysOn || launcher.open || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input, textarea, select')) return;
  const ws = sections[Number(e.key) - 1];
  const list = wide.matches && [...lists].find(([box]) => here.contains(box) && !box.closest('[hidden]'))?.[1];
  if (e.key === '/') cli.focus();
  else if (ws && e.key !== ' ') go(ws, `#${ws.id}`);
  else if (e.key === 't') nextTheme();
  else if (list && (e.key === 'j' || e.key === 'k')) list.pick(list.at + (e.key === 'j' ? 1 : -1));
  else return;
  e.preventDefault();
});
shell.hidden = false;

/* ---------- Language: erase the screen, load the other page, write it again ---------- */
// Highlights only paint over the text, so the layout and screen readers never notice
const canType = 'highlights' in CSS && !matchMedia('(prefers-reduced-motion: reduce)').matches;
function visibleText() {
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const found = [], range = new Range();
  while (walk.nextNode()) {
    const node = walk.currentNode;
    if (!node.data.trim()) continue;
    range.selectNodeContents(node);
    const { top, bottom, width } = range.getBoundingClientRect();
    if (width && bottom > 0 && top < innerHeight) found.push({ node, late: Math.max(0, top) / innerHeight });
  }
  return found;
}
function type(ms, erase) {
  if (!canType) return Promise.resolve();
  const lines = visibleText(), start = performance.now();
  return new Promise((done) => {
    const frame = () => {
      const p = Math.min(1, (performance.now() - start) / ms);
      const untyped = new Highlight(), caret = new Highlight();
      caret.priority = 1;
      for (const { node, late } of lines) {
        // Lines further down start later, like a terminal printing
        const own = Math.max(0, Math.min(1, p * 1.6 - late * 0.6));
        const at = Math.round(node.length * (erase ? 1 - own : own));
        if (at >= node.length) continue;
        const rest = new Range();
        rest.setStart(node, at);
        rest.setEnd(node, node.length);
        untyped.add(rest);
        if (own > 0 && own < 1) {
          const block = new Range();
          block.setStart(node, at);
          block.setEnd(node, at + 1);
          caret.add(block);
        }
      }
      CSS.highlights.set('untyped', untyped);
      CSS.highlights.set('caret', caret);
      root.classList.remove('wait');
      if (p < 1) requestAnimationFrame(frame); else done();
    };
    frame();
  });
}
function typed() {
  if (canType) CSS.highlights.clear();
  root.classList.remove('retype', 'wait');
}
const lang = $('#lang');
let switching = false;
lang.addEventListener('click', async (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  if (switching) return;
  switching = true;
  // Keep the reader's place, open items and anything typed in the form
  const state = {
    id: here.id,
    top: here.getBoundingClientRect().top,
    open: files.map((f) => f.open),
    group: groups.findIndex((g) => !g.hidden),
    picks: [...lists.values()].map((l) => l.at),
    topic: $$('[name=text]', form).indexOf(topic()),
    name: nameField.value,
    msg: $('#f-msg').value,
  };
  try { sessionStorage.retype = JSON.stringify(state); } catch {}
  root.classList.add('retype');
  await type(350, true);
  location.href = lang.href;
});
// Coming back with the browser's back button
addEventListener('pageshow', (e) => { if (e.persisted) { switching = false; typed(); } });

let saved = null;
try { saved = JSON.parse(sessionStorage.retype || 'null'); sessionStorage.removeItem('retype'); } catch {}
if (saved) {
  files.forEach((f, i) => { f.open = saved.open[i]; });
  if (groups[saved.group]) showGroup(groups[saved.group]);
  [...lists.values()].forEach((l, i) => l.pick(saved.picks[i]));
  if (saved.topic >= 0) $$('[name=text]', form)[saved.topic].checked = true;
  nameField.value = saved.name;
  $('#f-msg').value = saved.msg;
  const section = document.getElementById(saved.id);
  if (section.id !== 'home') history.replaceState(null, '', `#${section.id}`);
  scrollTo({ top: section.getBoundingClientRect().top + scrollY - saved.top, behavior: 'instant' });
  pinned = section;
  lang.focus({ preventScroll: true, focusVisible: false });
  document.fonts.ready.then(() => type(1000)).then(typed);
} else typed();
locate();
})();
