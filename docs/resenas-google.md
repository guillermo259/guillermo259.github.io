# Reseñas de Google en vivo

Guía para que las reseñas de JG Digital Studio lleguen directamente de Google. Hoy son seis reseñas copiadas a mano en `index.html` y `es/index.html`.

Al terminar, la sección mostrará las tres más relevantes en su idioma original. Si Google falla, los visitantes seguirán viendo las reseñas copiadas.

## Cómo funciona

1. El visitante se acerca a la sección de reseñas.
2. La página llama a `/api/reviews`, una función de Cloudflare Pages.
3. La función pide las reseñas a Google con una clave que nunca llega al navegador.
4. La página reemplaza las reseñas copiadas por las recibidas.

Solo funciona en `ggermo.dev`. GitHub Pages no ejecuta funciones, así que allí se quedan las copiadas.

## 1. Crea la clave en Google Cloud

1. Entra en [Google Cloud](https://console.cloud.google.com/) y elige un proyecto con facturación activa.
2. Habilita **Places API (New)**.
3. Crea una clave de API y limítala a Places API (New).
4. En las cuotas de esa API, limita las consultas de detalles de lugar (`GetPlaceRequest`) a **30 al día**.

Google da 1,000 consultas gratis al mes de este tipo y después cobra 25 USD por cada 1,000. Con 30 al día no pasas de 930 al mes. Confirma los [precios actuales](https://developers.google.com/maps/billing-and-pricing/pricing) antes de empezar, porque pueden cambiar.

## 2. Confirma el identificador del negocio

Calculé este identificador a partir del enlace de Google Maps de la agencia:

```text
ChIJw7SLaFS_2YgR9NJAQTvvjwc
```

Aún no está comprobado con la API. Hazlo con tu clave. Esta consulta solo pide el nombre:

```bash
curl "https://places.googleapis.com/v1/places/ChIJw7SLaFS_2YgR9NJAQTvvjwc?fields=displayName&key=TU_CLAVE"
```

Debe responder `JG DIGITAL STUDIO`. Si no, búscalo en el [buscador de Place ID](https://developers.google.com/maps/documentation/places/web-service/place-id).

## 3. Crea la función

Guarda esto como `functions/api/reviews.js`:

```js
const PLACE_ID = 'ChIJw7SLaFS_2YgR9NJAQTvvjwc';

const reply = (body, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function onRequestGet({ request, env }) {
  // Solo responde a la propia página, para no gastar consultas en otros sitios
  if (request.headers.get('Sec-Fetch-Site') !== 'same-origin') return reply({ error: 'forbidden' }, 403);

  const google = await fetch(`https://places.googleapis.com/v1/places/${PLACE_ID}`, {
    headers: { 'X-Goog-Api-Key': env.GOOGLE_PLACES_KEY, 'X-Goog-FieldMask': 'reviews' },
  }).catch(() => null);
  if (!google?.ok) return reply({ error: 'google' }, 502);

  const { reviews = [] } = await google.json();
  return reply(
    reviews
      .filter((r) => r.originalText?.text)
      .slice(0, 3)
      .map((r) => ({
        text: r.originalText.text,
        lang: r.originalText.languageCode,
        rating: r.rating,
        date: r.publishTime,
        author: r.authorAttribution.displayName,
        authorUrl: r.authorAttribution.uri,
        photo: r.authorAttribution.photoUri,
        url: r.googleMapsUri,
      })),
  );
}
```

`originalText` es el texto en el idioma en que se escribió. No uses `text`, porque Google puede traducirlo.

## 4. Muestra las reseñas

En `site/main.js`, pega esto justo antes de `/* ---------- Contact ---------- */`:

```js
/* ---------- Google reviews: live, or the copied ones if anything fails ---------- */
const quotes = $('#quotes');
const node = (tag, props = {}, ...children) => {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...children);
  return el;
};
async function loadReviews() {
  const res = await fetch('/api/reviews');
  if (!res.ok) return;
  const reviews = await res.json();
  if (!reviews.length) return;
  const ago = (date) => {
    const months = Math.max(1, Math.round((Date.now() - new Date(date)) / 2629800000));
    const format = new Intl.RelativeTimeFormat(locale, { numeric: 'always' });
    return months < 12 ? format.format(-months, 'month') : format.format(-Math.floor(months / 12), 'year');
  };
  quotes.classList.add('live');
  quotes.replaceChildren(...reviews.map((r) => {
    const stars = node('p', { className: 'title stars' }, '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating));
    stars.setAttribute('role', 'img');
    stars.setAttribute('aria-label', t(`${r.rating} out of 5 stars`, `${r.rating} de 5 estrellas`));
    const photo = node('img', { src: r.photo, alt: '', width: 32, height: 32, referrerPolicy: 'no-referrer' });
    return node('figure', { className: 'win' },
      stars,
      node('blockquote', { lang: r.lang || '' }, r.text),
      node('figcaption', {},
        photo, node('b', {}, node('a', { href: r.authorUrl, target: '_blank', rel: 'noopener' }, r.author)), ` ${ago(r.date)} `,
        node('a', { href: r.url, target: '_blank', rel: 'noopener' }, t('View on Google Maps', 'Ver en Google Maps'))));
  }));
  quotes.after(node('p', { className: 'muted reviews-note' }, t(
    'Reviews from Google Maps, sorted by relevance. Only the first three with text are shown.',
    'Reseñas de Google Maps, ordenadas por relevancia. Solo se muestran las tres primeras con texto.')));
}
new IntersectionObserver((entries, observer) => {
  if (!entries.some((e) => e.isIntersecting)) return;
  observer.disconnect();
  loadReviews().catch(() => {});
}, { rootMargin: '400px' }).observe(quotes);
```

Al final de `site/style.css`, añade:

```css
.quotes figcaption img{border-radius:50%;vertical-align:middle;margin-right:1ch}
.reviews-note{margin:1rem .25rem 0}
@media (min-width:60rem){
  .quotes.live{grid-template-columns:repeat(3,minmax(0,1fr))}
  .quotes.live .win{grid-column:auto}
}
```

## 5. Guarda la clave en Cloudflare

El proyecto se llama `gg-portfolio` y está en la cuenta de JG Digital Studio. El comando te pedirá el valor. No escribas la clave en el código ni en un archivo del repositorio.

```bash
npx wrangler login
npx wrangler pages secret put GOOGLE_PLACES_KEY --project-name gg-portfolio
```

## 6. Publica

El sitio se publica a mano, no con cada push. Copia solo los archivos del sitio a `dist/` y ejecuta Wrangler desde la raíz del repositorio, para que encuentre la carpeta `functions/`:

```bash
node scripts/seo.mjs
rm -rf dist && mkdir dist
cp -r index.html 404.html favicon.png robots.txt sitemap.xml llms.txt _headers es site dist/
npx wrangler pages deploy dist --project-name gg-portfolio --branch main
```

El primer comando actualiza los datos para buscadores. En [seo-geo.md](seo-geo.md#publicar) está qué borrar de la caché después de publicar.

## 7. Comprueba

- [ ] En `https://ggermo.dev/es/#reviews` aparecen tres reseñas con foto, autor, fecha y enlace.
- [ ] En la versión en inglés, las reseñas siguen en su idioma original.
- [ ] La clave no aparece en el código de la página ni en las peticiones del navegador.
- [ ] Si cambias la clave por una inválida, vuelven a verse las seis reseñas copiadas.

## Reglas de Google que hay que respetar

- **No guardes las reseñas** que devuelve la API en archivos, bases de datos ni caché. Por eso la función usa `no-store`. El identificador del negocio sí se puede guardar.
- **Muestra siempre al autor** y el enlace a la reseña original.
- **Explica el orden y el filtro**, como hace la nota bajo las reseñas.
- **Indica que vienen de Google Maps.** Google prefiere su logotipo cuando hay espacio.
- **No ocultes las malas.** Si filtras por estrellas, tienes que decirlo en la nota.

Consulta las [políticas de Places API](https://developers.google.com/maps/documentation/places/web-service/policies) antes de publicar.

## Límites

- Google devuelve un máximo de cinco reseñas y elige cuáles.
- La API de Google Business Profile permite leerlas todas, pero requiere registrar la aplicación y que el dueño de la ficha dé permiso.
