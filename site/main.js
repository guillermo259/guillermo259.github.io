(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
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
const plural = (n) => `${n.toLocaleString('en-US')} contribution${n === 1 ? '' : 's'}`;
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
    heat.setAttribute('aria-label', `Calendar of ${plural(total)} on GitHub in the last year`);
    heat.hidden = false;
    $('#heat-text').firstChild.textContent = `${plural(total)} in the last year. See them on `;
  })
  .catch(() => {});

/* ---------- Verse of the day ---------- */
const VERSES = [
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
$('#vctl').addEventListener('click', async (e) => {
  const v = e.target.dataset.v;
  if (!v) return;
  if (v === 'copy') flash(e.target, (await copy(verseText())) ? 'Copied' : 'Copy failed');
  else showVerse(v === '0' ? today : verse + Number(v));
});
VERSES.forEach(([ref, , theme], i) => {
  const li = document.createElement('li');
  const b = document.createElement('button');
  const t = document.createElement('span');
  b.type = 'button';
  t.textContent = ` ${theme}`;
  b.append(ref, t);
  b.onclick = () => { showVerse(i); $('#v-all').open = false; $('.verse').scrollIntoView({ block: 'nearest' }); };
  li.append(b);
  $('#v-list').append(li);
});

/* ---------- Contact ---------- */
$('#copy-mail').hidden = false;
$('#copy-mail').onclick = async (e) => flash(e.currentTarget, (await copy(MAIL)) ? 'Copied' : 'Copy failed');
const form = $('#form');
form.noValidate = true;
const required = $$('[required]', form);
function check(f) {
  const msg = f.validity.valueMissing || !f.value.trim() ? 'Fill in this field.'
    : f.validity.typeMismatch ? 'Use a format like name@example.com.' : '';
  $('#' + f.getAttribute('aria-describedby')).textContent = msg;
  f.setAttribute('aria-invalid', String(!!msg));
  return !msg;
}
required.forEach((f) => f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') check(f); }));
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const bad = required.filter((f) => !check(f));
  if (bad.length) return bad[0].focus();
  const d = new FormData(form);
  const body = [...d].map(([k, v]) => (k === 'Message' ? `\n${v}` : `${k}: ${v}`)).join('\n');
  location.href = `mailto:${MAIL}?subject=${encodeURIComponent(`New project: ${d.get('Scope')}`)}&body=${encodeURIComponent(body)}`;
  $('#form-note').textContent = `Your email app should open now. If it does not, write to ${MAIL}.`;
});

/* ---------- Shell ---------- */
const sections = $$('[data-dir]');
const dirs = sections.filter((s) => s.dataset.dir);
const files = $$('[data-file]');
const cli = $('#cli'), out = $('#out'), panel = $('#panel'), toggle = $('#toggle');
const wide = matchMedia('(min-width: 60rem)');
const filesIn = (s) => $$('[data-file]', s).map((f) => f.dataset.file);
const ALIAS = { stack: 'tech-stack', updates: 'changelog', blog: 'changelog' };
let here = sections[0];
let past = [], cursor = 0;

function setOpen(open) {
  panel.hidden = !open;
  toggle.hidden = !open;
  if (open) out.scrollTop = out.scrollHeight;
}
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
  if (matchMedia('(pointer: coarse)').matches) cli.blur();
  if (hash) history.replaceState(null, '', hash);
  pinned = el.closest('[data-dir]');
  el.scrollIntoView({ block: 'start' });
  locate();
}
const clean = (p) => p.toLowerCase().replace(/^~\/?|^\.\/|^\//, '').replace(/\/$/, '');
function findDir(arg) {
  const p = clean(arg);
  if (['', '..', 'home', 'about'].includes(p)) return sections[0];
  if (p === '.') return here;
  const name = p.replace(/^\.\.\//, '');
  return dirs.find((s) => s.dataset.dir === (ALIAS[name] || name));
}
function findFile(arg) {
  const parts = clean(arg).split('/');
  const name = parts.at(-1).replace(/\.md$/, '') + '.md';
  return files.find((f) => f.dataset.file === name);
}
function openFile(f) {
  f.open = true;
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
  $('.title', tui).textContent = section.dataset.dir;
  const list = $('[role=tablist]', tui);
  list.setAttribute('aria-label', section.dataset.dir);
  const pick = (n, focus) => {
    const at = Math.max(0, Math.min(items.length - 1, n));
    tabs.forEach((t, i) => {
      t.setAttribute('aria-selected', String(i === at));
      t.tabIndex = i === at ? 0 : -1;
      panes[i].hidden = i !== at;
    });
    $('.count', tui).textContent = `${at + 1} of ${items.length}`;
    lists.get(section).at = at;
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
    tab.append(d.dataset.file, Object.assign($('.kind', d).cloneNode(true), { className: 'k' }));
    tab.onclick = () => pick(i);
    const pane = document.createElement('div');
    pane.className = 'win pane';
    pane.id = `pane-${id}`;
    pane.tabIndex = 0;
    pane.setAttribute('role', 'tabpanel');
    pane.setAttribute('aria-labelledby', tab.id);
    const title = Object.assign(document.createElement('p'), { className: 'title', textContent: d.dataset.file });
    pane.append(title, $('h3', d).cloneNode(true), $('.sum', d).cloneNode(true), $('.doc', d).cloneNode(true));
    d._pick = () => pick(i);
    tabs.push(tab);
    panes.push(pane);
    list.append(tab);
    tui.append(pane);
  });
  lists.set(section, { pick, at: 0 });
  list.addEventListener('keydown', (e) => {
    const { at } = lists.get(section);
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: items.length }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pick(to, true);
  });
  pick(0);
  box.after(tui);
});

/* ---------- Themes ---------- */
const THEMES = ['ggermo', 'tokyo-night', 'catppuccin', 'gruvbox', 'nord'];
const root = document.documentElement;
function setTheme(name) {
  root.dataset.theme = name;
  try { localStorage.theme = name; } catch {}
  $('#theme').textContent = name;
  $('#theme').setAttribute('aria-label', `Theme: ${name}. Switch to the next one`);
  $('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
}
const nextTheme = () => setTheme(THEMES[(THEMES.indexOf(root.dataset.theme) + 1) % THEMES.length]);
setTheme(THEMES.includes(root.dataset.theme) ? root.dataset.theme : THEMES[0]);
$('#theme').hidden = $('#menu').hidden = $('#clock').hidden = false;
$('#theme').onclick = nextTheme;

/* ---------- Clock: the time where Guillermo works ---------- */
const clock = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: '2-digit' });
const tick = () => { $('#clock').textContent = `Doral, ${clock.format(new Date())}`; };
tick();
setInterval(tick, 10000);

/* ---------- Launcher ---------- */
const launcher = $('#launcher'), q = $('#q'), hits = $('#hits');
const ENTRIES = [
  ...sections.map((s, i) => [s.dataset.dir ? `${s.dataset.dir}/` : 'home', `workspace ${i + 1}`, () => go(s, `#${s.id}`)]),
  ...files.map((f) => [f.dataset.file, $('h3', f).textContent, () => openFile(f)]),
  ...THEMES.map((t) => [t, 'theme', () => setTheme(t)]),
  ...Object.entries(LINKS).map(([n, url]) => [n, 'opens in a new tab', () => window.open(url, '_blank', 'noopener')]),
];
let found = [], sel = 0;
function mark(n) {
  sel = found.length ? (n + found.length) % found.length : 0;
  [...hits.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === sel)));
  const li = found.length ? hits.children[sel] : null;
  if (li) { q.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest' }); }
  else q.removeAttribute('aria-activedescendant');
}
function search() {
  const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
  found = ENTRIES.filter(([a, b]) => words.every((w) => `${a} ${b}`.toLowerCase().includes(w)));
  hits.replaceChildren(...found.map(([a, b], i) => {
    const li = document.createElement('li');
    li.id = `hit-${i}`;
    li.setAttribute('role', 'option');
    li.append(a, Object.assign(document.createElement('span'), { textContent: b }));
    li.onclick = () => launch(i);
    return li;
  }));
  if (!found.length) {
    const li = Object.assign(document.createElement('li'), { textContent: 'No matches. Try "projects".' });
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
  q.focus();
}
$('#menu').onclick = openLauncher;
q.addEventListener('input', search);
q.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); mark(sel + (e.key === 'ArrowDown' ? 1 : -1)); }
  else if (e.key === 'Enter') { e.preventDefault(); launch(sel); }
});
launcher.addEventListener('click', (e) => { if (e.target === launcher) launcher.close(); });
let keysOn = true;

const COMMANDS = {
  help: ['list the commands', () => {
    const width = 10;
    for (const [name, [about]] of Object.entries(COMMANDS)) if (about) print(name.padEnd(width) + about);
    print('\nKeys: 1-7 workspaces, j and k move in a list, t theme, / prompt, Ctrl+K menu.');
  }],
  ls: ['list what is here', (arg = '') => {
    if (arg.startsWith('-')) arg = '';
    const dir = arg ? findDir(arg) : here;
    if (!dir) return fail(`ls: ${arg}: no such directory`);
    if (dir === sections[0]) return print(dirs.map((d) => d.dataset.dir + '/').join('\n'));
    const names = filesIn(dir);
    const items = names.length ? names
      : dir.id === 'stack' ? $$('tbody th', dir).map((t) => t.textContent)
      : dir.id === 'contact' ? ['email', ...Object.keys(LINKS)]
      : $$(dir.id === 'reviews' ? 'figcaption b' : 'h3', dir).map((t) => t.textContent);
    print(items.join('\n'));
  }],
  cd: ['go to a section, as in cd projects', (arg = '') => {
    const dir = findDir(arg);
    if (dir) return go(dir, `#${dir.id}`);
    fail(findFile(arg) ? `cd: ${arg}: not a directory. Try cat ${arg}` : `cd: ${arg}: no such directory. Try ls ~`);
  }],
  cat: ['open a file, as in cat keyboard-site.md', (arg) => {
    if (!arg) return fail('cat: name a file. Try ls projects');
    const f = findFile(arg);
    if (f) return openFile(f);
    fail(findDir(arg) ? `cat: ${arg}: is a directory. Try cd ${arg}` : `cat: ${arg}: no such file`);
  }],
  open: ['visit github, twitter or linkedin', (arg = '') => {
    const url = LINKS[arg.toLowerCase()];
    if (!url) return fail(`open: choose ${Object.keys(LINKS).join(', ')}`);
    window.open(url, '_blank', 'noopener');
    print(url);
  }],
  theme: ['change colors, as in theme nord', (name) => {
    if (!name) { nextTheme(); return print(root.dataset.theme); }
    if (!THEMES.includes(name)) return fail(`theme: choose ${THEMES.join(', ')}`);
    setTheme(name);
    print(name);
  }],
  keys: ['turn single-key shortcuts on or off', (v) => {
    if (v !== 'on' && v !== 'off') return print(`Shortcuts are ${keysOn ? 'on' : 'off'}. Type keys ${keysOn ? 'off' : 'on'} to change that.`);
    keysOn = v === 'on';
    print(`Shortcuts are ${v}.`);
  }],
  whoami: ['who is behind this', () => print(`Guillermo Hernández\n${$('#role').textContent}`)],
  fortune: ['print a random verse', () => { showVerse(Math.floor(Math.random() * VERSES.length)); print(verseText()); }],
  hire: ['start a project', () => { go($('#contact'), '#contact'); $('#f-name').focus({ preventScroll: true }); }],
  history: ['show past commands', () => print(past.map((c, i) => `${String(i + 1).padStart(3)}  ${c}`).join('\n'))],
  clear: ['clear the output', () => { out.replaceChildren(); }],
  pwd: ['', () => print(here.dataset.dir ? `/home/ggermo/${here.dataset.dir}` : '/home/ggermo')],
  date: ['', () => print(new Date().toString())],
  echo: ['', (...a) => print(a.join(' '))],
  exit: ['', () => { setOpen(false); cli.blur(); }],
  sudo: ['', () => fail('ggermo is not in the sudoers file. This incident will be reported.')],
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
  // Bare names work too: "projects" or "keyboard-site.md"
  const dir = findDir(key), file = findFile(key);
  if (dir) return COMMANDS.cd[1](key);
  if (file) return openFile(file);
  fail(`${name}: command not found. Try help`);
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
$('#shell').addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (document.activeElement !== cli) cli.focus();
  setOpen(false);
});
toggle.onclick = () => { setOpen(false); cli.focus(); };
document.addEventListener('pointerdown', (e) => { if (!$('#shell').contains(e.target)) setOpen(false); });
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (!launcher.open) openLauncher();
    return;
  }
  if (!keysOn || launcher.open || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input, textarea, select')) return;
  const ws = sections[Number(e.key) - 1];
  const list = wide.matches && lists.get(here);
  if (e.key === '/') cli.focus();
  else if (ws && e.key !== ' ') go(ws, `#${ws.id}`);
  else if (e.key === 't') nextTheme();
  else if (list && (e.key === 'j' || e.key === 'k')) list.pick(list.at + (e.key === 'j' ? 1 : -1));
  else return;
  e.preventDefault();
});
$('#shell').hidden = false;
locate();
})();
