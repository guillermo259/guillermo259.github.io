// Lee lo que ve el visitante en index.html y es/index.html y a partir de ahí genera
// los datos estructurados, llms.txt y las versiones de CSS y JS. Después lo comprueba todo.
//   node scripts/seo.mjs          genera y comprueba
//   node scripts/seo.mjs --check  solo comprueba, sin escribir
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8').replace(/\r\n/g, '\n');
const SITE = 'https://ggermo.dev/';
const PERSON = `${SITE}#person`;
const AGENCY = 'https://jg-digital-studio.pages.dev/';
const PAGES = [{ file: 'index.html', url: SITE, lang: 'en' }, { file: 'es/index.html', url: `${SITE}es/`, lang: 'es' }];
const checkOnly = process.argv.includes('--check');
const errors = [];
const expect = (ok, message) => { if (!ok) errors.push(message); };

/* ---------- Leer la página ---------- */
const text = (html = '') => html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const one = (html, re) => text(html.match(re)?.[1]);
const all = (html, re) => [...html.matchAll(re)].map((m) => m[1]);
const meta = (html, name) => html.match(new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`))?.[1] ?? '';

function facts(source) {
  const html = source.replace(/<!--[\s\S]*?-->/g, '');
  const group = (id) => {
    const body = html.split(`id="${id}" data-tab`)[1].split('class="group-title"')[1];
    return all(body.split(/<div class="group"|<\/section>/)[0], /<details data-file="[^"]*">([\s\S]*?)<\/details>/g).map((d) => ({
      name: one(d, /<h3>([\s\S]*?)<\/h3>/),
      kind: one(d, /class="kind">([\s\S]*?)<\/span>/),
      about: one(d, /class="sum">([\s\S]*?)<\/span>/),
      points: all(d, /<li>([\s\S]*?)<\/li>/g).map(text),
      numbers: [...d.matchAll(/<dt>([\s\S]*?)<\/dt><dd>([\s\S]*?)<\/dd>/g)].map((m) => `${text(m[1])}: ${text(m[2])}`),
      tags: one(d, /class="tags">([\s\S]*?)<\/p>/).split(', ').filter(Boolean),
      links: [...d.matchAll(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => ({ url: m[1], label: text(m[2]) })),
    }));
  };
  const profile = [...html.split('class="win fetch"')[1].split('</dl>')[0].matchAll(/<dt>([\s\S]*?)<\/dt><dd[^>]*>([\s\S]*?)<\/dd>/g)].map((m) => [text(m[1]), text(m[2])]);
  return {
    title: one(html, /<title>([\s\S]*?)<\/title>/),
    description: meta(html, 'description'),
    lead: one(html, /class="lead">([\s\S]*?)<\/p>/),
    profile,
    stack: [...html.matchAll(/<tr><th scope="row">([\s\S]*?)<\/th><td><span class="yr">(\d+)/g)].map((m) => ({ name: text(m[1]), years: +m[2] })),
    skills: [...html.split('id="skills"')[1].split('</section>')[0].matchAll(/<h3 class="title">([\s\S]*?)<\/h3><ul>([\s\S]*?)<\/ul>/g)].map((m) => ({ name: text(m[1]), items: all(m[2], /<li>([\s\S]*?)<\/li>/g).map(text) })),
    products: group('products'), cases: group('cases'), code: group('open-source'),
    email: html.match(/href="mailto:([^"?]+)"/)[1],
    phone: `+${html.match(/href="https:\/\/wa\.me\/(\d+)"/)[1]}`,
  };
}

/* ---------- Datos estructurados ---------- */
function graph(f, { url, lang }) {
  const t = (en, es) => (lang === 'es' ? es : en);
  const github = (p) => p.links.find((l) => l.url.startsWith('https://github.com/'))?.url;
  const works = [
    ...f.products.map((p) => ({
      '@type': 'SoftwareApplication', name: p.name, description: p.about, url: p.links[0].url,
      applicationCategory: 'WebApplication', operatingSystem: 'Web', creator: { '@id': `${AGENCY}#organization` },
    })),
    ...f.code.map((p) => ({
      '@type': 'SoftwareSourceCode', name: p.name, description: p.about, codeRepository: github(p),
      url: p.links[0].url, programmingLanguage: p.tags[0], author: { '@id': PERSON },
    })),
  ];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${SITE}#website`, url: SITE, name: 'Guillermo Hernández', inLanguage: ['en', 'es'], publisher: { '@id': PERSON } },
      { '@type': 'ProfilePage', '@id': `${url}#page`, url, name: f.title, description: f.description, inLanguage: lang, isPartOf: { '@id': `${SITE}#website` }, mainEntity: { '@id': PERSON } },
      {
        '@type': 'Person', '@id': PERSON, name: 'Guillermo Hernández', url: SITE, description: f.description,
        jobTitle: t('Full-Stack Engineer', 'Desarrollador full-stack'), email: `mailto:${f.email}`, telephone: f.phone,
        address: { '@type': 'PostalAddress', addressLocality: 'Doral', addressRegion: 'FL', addressCountry: 'US' },
        knowsAbout: [...f.skills.map((s) => s.name), ...f.stack.map((s) => s.name)],
        worksFor: { '@id': `${AGENCY}#organization` },
        sameAs: ['https://github.com/guillermo259', 'https://twitter.com/guillermoH259'],
      },
      { '@type': 'Organization', '@id': `${AGENCY}#organization`, name: 'JG Digital Studio', url: AGENCY, founder: { '@id': PERSON } },
      { '@type': 'ItemList', '@id': `${url}#projects`, name: t('Projects', 'Proyectos'), itemListElement: works.map((item, i) => ({ '@type': 'ListItem', position: i + 1, item })) },
    ],
  };
}

/* ---------- llms.txt ---------- */
function llms(en, es) {
  const list = (items) => items.map((p) => `- [${p.name}](${p.links[0].url}): ${p.about}${p.numbers.length ? ` ${p.numbers.join('. ')}.` : ''}`).join('\n');
  return `# Guillermo Hernández

> ${en.description}

${en.lead}

${en.profile.map(([k, v]) => `- ${k}: ${v}`).join('\n')}
- Agency: co-founder of [JG Digital Studio](${AGENCY})

## Pages

- [Portfolio in English](${SITE}): profile, projects, tech stack, client reviews and contact
- [Portafolio en español](${SITE}es/): ${es.description}

## Products

${list(en.products)}

## Client work

${list(en.cases)}

## Open source

${list(en.code)}

## Skills

${en.skills.map((s) => `- ${s.name}: ${s.items.join(', ')}`).join('\n')}
- Years of experience by tool: ${en.stack.map((s) => `${s.name} ${s.years}`).join(', ')}

## Contact

- WhatsApp: [${en.phone}](https://wa.me/${en.phone.slice(1)})
- Email: ${en.email}
`;
}

/* ---------- Generar ---------- */
const hash = (f) => createHash('sha256').update(read(f)).digest('hex').slice(0, 8);
const save = (file, content) => {
  const same = existsSync(new URL(file, root)) && read(file) === content;
  if (same) return;
  if (checkOnly) return errors.push(`${file} está desactualizado: ejecuta node scripts/seo.mjs`);
  writeFileSync(new URL(file, root), content);
  console.log(`Actualizado: ${file}`);
};
const parsed = PAGES.map((page) => {
  const f = facts(read(page.file));
  const html = read(page.file)
    .replace(/(<script type="application\/ld\+json">)[\s\S]*?(<\/script>)/, (_, a, b) => `${a}\n${JSON.stringify(graph(f, page)).replace(/</g, '\\u003c')}\n${b}`)
    .replace(/(\/site\/(style\.css|main\.js))(\?v=\w+)?"/g, (_, path, name) => `${path}?v=${hash(`site/${name}`)}"`);
  save(page.file, html);
  return { ...page, f, html };
});
save('llms.txt', llms(parsed[0].f, parsed[1].f));

/* ---------- Comprobar ---------- */
for (const { file, url, f, html } of parsed) {
  const is = (ok, message) => expect(ok, `${file}: ${message}`);
  is(f.title.length <= 65, `el título tiene ${f.title.length} caracteres (máximo 65)`);
  is(f.description.length >= 70 && f.description.length <= 160, `la descripción tiene ${f.description.length} caracteres (70 a 160)`);
  is(html.includes(`<link rel="canonical" href="${url}">`), 'falta la dirección canónica');
  for (const p of PAGES) is(html.includes(`hreflang="${p.lang}" href="${p.url}"`), `falta hreflang ${p.lang}`);
  is((html.match(/<h1/g) || []).length === 1, 'debe haber un solo h1');
  is(!/<img(?![^>]*\balt=)/.test(html), 'hay una imagen sin alt');
  is(meta(html, 'og:image').startsWith(SITE) && existsSync(new URL(meta(html, 'og:image').replace(SITE, ''), root)), 'la imagen para compartir no existe');
  is(f.products.length > 0 && f.cases.length > 0 && f.code.length > 0 && f.skills.length > 0 && f.stack.length > 0, 'no se pudo leer alguna sección');
  is([...f.products, ...f.cases, ...f.code].every((p) => p.name && p.about && p.links.length), 'hay un proyecto sin nombre, resumen o enlace');
  is([...html.matchAll(/<a href="https?:[^>]*>/g)].every((m) => m[0].includes('target="_blank"')), 'hay un enlace externo que no abre en pestaña nueva');
  is(read('sitemap.xml').includes(`<loc>${url}</loc>`), 'falta en sitemap.xml');
  const ld = JSON.parse(html.match(/ld\+json">([\s\S]*?)<\/script>/)[1]);
  is(ld['@graph'].length === 5, 'datos estructurados incompletos');
}
expect(['products', 'cases', 'code', 'stack'].every((k) => parsed[0].f[k].length === parsed[1].f[k].length), 'las dos páginas no tienen los mismos elementos');
// El directorio (lab.ggermo.dev) está en la rama main y debe listar los mismos proyectos
try {
  execFileSync('git', ['fetch', '-q', 'origin', 'main'], { cwd: root, stdio: 'ignore', timeout: 15000 });
} catch {} // Sin conexión se usa la última copia descargada
for (const [i, file] of ['index.html', 'es/index.html'].entries()) {
  let lab;
  try {
    lab = execFileSync('git', ['show', `origin/main:${file}`], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch { console.warn(`Aviso: no se pudo leer ${file} de la rama main, así que no se comparó con el directorio`); continue; }
  const names = all(lab, /<h2>([\s\S]*?)<\/h2>/g).map(text).sort().join(', ');
  expect(names === parsed[i].f.code.map((p) => p.name).sort().join(', '), `${file}: no lista los mismos proyectos open source que la rama main`);
}
expect(read('robots.txt').includes(`Sitemap: ${SITE}sitemap.xml`), 'robots.txt no indica el sitemap');

if (errors.length) { console.error(errors.map((e) => `✗ ${e}`).join('\n')); process.exit(1); }
console.log(`✓ SEO y GEO correctos en ${fileURLToPath(root)}`);
