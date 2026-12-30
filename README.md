<div align="center">

<img src="favicon.png" width="88" alt="Logo de Guillermo Hernández">

# Guillermo Hernández

**Desarrollador full-stack en Doral, Florida**

[Ver en español](https://ggermo.dev/es/) · [View in English](https://ggermo.dev/) · [WhatsApp](https://wa.me/17866227875) · [LinkedIn](https://linkedin.com/in/guillermo-hernandez)

<img src="site/og-es.png" width="800" alt="Portada del portafolio: un escritorio de terminal con el texto Ayudo a crecer a los negocios con software a medida, SEO y automatización">

</div>

Portafolio con proyectos, casos de éxito, experiencia y reseñas de clientes. Parece un escritorio de terminal, pero se usa como cualquier página: con el ratón, con el dedo o, en la computadora, escribiendo comandos.

## Las dos ramas

| Rama | Sitio | Cómo se publica |
| --- | --- | --- |
| `portafolio` (esta) | [ggermo.dev](https://ggermo.dev/) | [A mano, en Cloudflare Pages](docs/seo-geo.md#publicar) |
| [`main`](https://github.com/guillermo259/guillermo259.github.io/tree/main) | [lab.ggermo.dev](https://lab.ggermo.dev/), el directorio de proyectos open source | Sola, con cada push |

> **No las fusiones entre sí.** Son dos sitios distintos y uno reemplazaría al otro.

Para añadir un proyecto open source, agrégalo primero en `main` y súbelo. Después agrégalo aquí, en los dos HTML, y ejecuta `node scripts/seo.mjs`: avisa si los dos sitios no listan lo mismo.

## Qué incluye

- **Dos idiomas.** Cada uno tiene su propia dirección. La portada en inglés lleva a `/es/` si el navegador está en español, salvo que el visitante haya elegido inglés. Al cambiar, la pantalla se borra y se vuelve a escribir.
- **Terminal de verdad.** Autocompleta con `Tab` y guarda el historial. Aparece en computadoras; en teléfonos y tabletas se navega con el menú.
- **Cinco temas:** ggermo, tokyo-night, catppuccin, gruvbox y nord.
- **Contacto por WhatsApp** con el mensaje ya escrito.
- **Actividad real de GitHub** del último año.

## Cómo moverse

| Comando | Qué hace |
| --- | --- |
| `help` | Muestra todos los comandos |
| `ls` | Lista lo que hay en la sección |
| `cd proyectos` | Va a una sección |
| `cd casos` | Abre una pestaña de proyectos |
| `cat servio.md` | Abre un proyecto o caso |
| `theme nord` | Cambia los colores |
| `lang` | Cambia el idioma |
| `hire` | Va al formulario de WhatsApp |

| Tecla | Qué hace |
| --- | --- |
| `1` a `6` | Cambia de sección |
| `j` y `k` | Baja y sube en una lista |
| `t` | Cambia de tema |
| `/` | Va a la terminal |
| `Ctrl` + `K` | Abre el menú |

## Verlo en tu equipo

Es HTML, CSS y JavaScript sin dependencias ni compilación. Solo necesitas un servidor local:

```bash
git clone -b portafolio https://github.com/guillermo259/guillermo259.github.io.git
cd guillermo259.github.io
python -m http.server 8080
```

Luego abre <http://localhost:8080>.

## Estructura

```text
index.html         Página en inglés
es/index.html      Página en español
site/style.css     Estilos y temas
site/main.js       Terminal, menú, idioma y formulario
site/bg-terminal.js Fondo animado de la portada
site/og*.png       Imágenes para compartir en redes
404.html           Página de error
sitemap.xml        Las dos páginas, para los buscadores
robots.txt         Permisos para buscadores y asistentes de IA
llms.txt           Resumen para asistentes de IA (lo genera el script)
_headers           Cabeceras de Cloudflare Pages
scripts/seo.mjs    Genera y comprueba los datos para buscadores
docs/              Guías
```

> Los textos están en los dos archivos HTML. Si cambias uno, cambia también el otro y ejecuta `node scripts/seo.mjs`.
>
> La sección de artículos está desactivada. Para recuperarla, quita los comentarios que rodean la sección y su enlace del menú.
>
> Los productos y casos de JG Digital Studio enlazan a `https://jg-digital-studio.pages.dev`. Cuando la agencia estrene su dominio definitivo, reemplaza esa dirección en los dos archivos y en `scripts/seo.mjs`.

## Guías

- [SEO y GEO](docs/seo-geo.md): qué se hizo, cómo mantenerlo, cómo publicar y qué falta.
- [Reseñas de Google](docs/resenas-google.md): cómo mostrarlas en vivo.

## Créditos

El fondo de la portada es una adaptación de Faulty Terminal, de [React Bits](https://reactbits.dev) ([licencia](site/react-bits-LICENSE.md)).
