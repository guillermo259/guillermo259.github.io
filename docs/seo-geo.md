# SEO y GEO del portafolio

Qué se hizo para que buscadores (SEO) y asistentes de IA (GEO) entiendan `ggermo.dev`, cómo mantenerlo y qué falta. Sigue la guía `seo-geo-sitio` de la base de conocimientos.

Revisado el 29 de diciembre de 2026.

## Estado

Todo lo de la tabla está publicado en `https://ggermo.dev`, que ya puede aparecer en Google. Los cambios futuros hay que [publicarlos a mano](#publicar).

| Punto de la guía | Qué se hizo | Dónde |
| --- | --- | --- |
| Datos estructurados | Sitio, página de perfil, persona, agencia y proyectos | Los dos HTML |
| Preguntas frecuentes | No se usan ([motivo](#decisiones)) | |
| `llms.txt` | Resumen del sitio para asistentes de IA, sacado de la página | `llms.txt` |
| Bots de IA | Permitidos de forma expresa: OpenAI, Anthropic, Perplexity, Google y Apple | `robots.txt` |
| Títulos y descripciones | Únicos por idioma, con Doral, Florida. Descripciones de hasta 160 caracteres | Los dos HTML |
| Idiomas | Una dirección por idioma, con `canonical` y `hreflang` | Los dos HTML y `sitemap.xml` |
| Imagen para compartir | Una por idioma, de 1200 × 630 | `site/og.png` y `site/og-es.png` |
| `noindex` | Solo en `gg.jg-local.com` y `*.pages.dev`, para no duplicar el sitio | `_headers` |
| Página de error | Una dirección que no existe devuelve un 404 real, no la portada | `404.html` |
| Rendimiento | El fondo animado se dibuja en un worker, fuera del hilo de la página | `site/bg-terminal.js` y `site/main.js` |
| Enlaces externos | Se abren en otra pestaña, con una flecha y aviso para lectores de pantalla | Los dos HTML y `site/style.css` |

## Mantenimiento

Los textos se editan en `index.html` y `es/index.html`. Después de cualquier cambio en esos archivos, en `site/style.css` o en `site/main.js`, ejecuta:

```bash
node scripts/seo.mjs
```

El script no necesita instalar nada. Hace tres cosas:

1. Lee lo que ve el visitante y con eso rehace los datos estructurados y `llms.txt`. No los edites a mano: se sobrescriben.
2. Añade una versión a los enlaces de `style.css` y `main.js`, para que nadie vea una copia vieja.
3. Comprueba títulos, descripciones, idiomas, imágenes, enlaces externos, sitemap y robots. Si algo falla, dice qué y termina con error.

Para comprobar sin escribir nada:

```bash
node scripts/seo.mjs --check
```

Si añades una página, inclúyela en `sitemap.xml` y en la lista `PAGES` del script.

Unos pocos datos están escritos en `scripts/seo.mjs`: nombre, cargo, ciudad, dirección de la agencia, y perfiles de GitHub y X. Si cambian, edítalos ahí.

## Publicar

El sitio se publica a mano; un push no lo actualiza. Desde la raíz del repositorio, en la rama `portafolio`:

```bash
node scripts/seo.mjs
rm -rf dist && mkdir dist
cp -r index.html 404.html favicon.png robots.txt sitemap.xml llms.txt _headers es site dist/
npx wrangler pages deploy dist --project-name gg-portfolio --branch main
```

`--branch main` es el nombre de la rama de producción en Cloudflare. No tiene que ver con la rama `main` de GitHub, así que no lo cambies.

`dist/` y `.wrangler/` están en `.gitignore`.

Después, borra de la caché de Cloudflare los archivos que cambiaron. Publicar de nuevo no la vacía. En el panel: dominio `ggermo.dev` → **Caching** → **Configuration** → **Custom Purge**, con estas direcciones:

```text
https://ggermo.dev/robots.txt
https://ggermo.dev/sitemap.xml
https://ggermo.dev/llms.txt
https://ggermo.dev/site/bg-terminal.js
```

### Comprobar en línea

```bash
curl -sI https://ggermo.dev/ | grep -i x-robots-tag            # No debe salir nada
curl -sI https://gg.jg-local.com/ | grep -i x-robots-tag       # Debe decir noindex
curl -s -o /dev/null -w '%{http_code}\n' https://ggermo.dev/no-existe   # Debe decir 404
curl -s https://ggermo.dev/llms.txt | head -3                  # Debe empezar por "# Guillermo Hernández"
```

## Mediciones

Lighthouse en móvil simulado, siempre en `https://ggermo.dev`. La columna «Antes» es una sola prueba en español; las otras, dos pruebas por idioma.

| | Antes | Español | Inglés |
| --- | --- | --- | --- |
| SEO | 69 | 100 | 100 |
| Accesibilidad | 100 | 100 | 100 |
| Buenas prácticas | 100 | 100 | 100 |
| Rendimiento | 55 | 97 y 99 | 99 |
| Aparece el contenido principal (LCP) | 4,1 s | 1,8 s | 1,8 s |
| Bloqueo de la página (TBT) | 3480 ms | 0 ms | 0 ms |
| Saltos de contenido (CLS) | 0 | 0,001 o menos | 0 |

- Se cumplen los objetivos: LCP de hasta 2,5 s y CLS de hasta 0,1.
- El bloqueo venía del fondo animado: al crearse, la página esperaba a la tarjeta gráfica. Se corrigió dibujándolo en un worker.
- No se ha medido en un teléfono real, ni en Safari o Firefox.

## Pendiente

### Necesita a Guillermo

- [ ] **Confirmar su LinkedIn.** El pie enlaza a `linkedin.com/in/guillermo-hernandez`, sin confirmar. Por eso no está en los datos estructurados. Si es correcto, añádelo a `sameAs` en `scripts/seo.mjs`.
- [ ] **Dar de alta el sitio en Google Search Console** y enviar `https://ggermo.dev/sitemap.xml`.
- [ ] **Hacer lo mismo en Bing Webmaster Tools.**
- [ ] **Decidir si quiere analítica.** Hoy no hay ninguna.
- [ ] **Elegir una licencia** para Génesis, Aurea Pax, StickerStats, Planeta Lo-Fi, ChromaToken y localSkills, como ya tienen DeskWarp y JammmOptimizer. Sin ella, nadie tiene permiso claro para reutilizarlos.

### Después de publicar

- [ ] Pasar las dos páginas por la [prueba de resultados enriquecidos](https://search.google.com/test/rich-results) y el [validador de Schema.org](https://validator.schema.org/).
- [ ] Repetir la medición en [PageSpeed Insights](https://pagespeed.web.dev/).

### Más adelante

- [ ] **`www.ggermo.dev` no funciona.** Conviene que redirija a `ggermo.dev`.
- [ ] **Dominio definitivo de la agencia.** Al estrenarlo, reemplaza `https://jg-digital-studio.pages.dev` en los dos HTML y en `scripts/seo.mjs`, y ejecuta el script.

## Decisiones

- **Las reseñas no están en los datos estructurados.** Google no muestra estrellas de reseñas que un negocio publica sobre sí mismo, y estas se copiaron de Google Maps.
- **No hay preguntas frecuentes.** La guía las recomienda, pero aquí repetían lo que ya dice la página. Tampoco se dejaron ocultas: Google pide que el contenido marcado así sea visible.
- **Permitir a los bots de IA incluye el entrenamiento de modelos**, no solo las búsquedas. Para impedirlo, separa `GPTBot`, `ClaudeBot`, `Google-Extended` y `Applebot-Extended` en un grupo con `Disallow: /`.
- **Solo hay datos que ya estaban en el sitio.** Nada se inventó ni se completó.
