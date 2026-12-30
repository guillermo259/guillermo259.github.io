# Directorio open source

[lab.ggermo.dev](https://lab.ggermo.dev/es/) reúne los juegos y herramientas open source de Guillermo Hernández en una cuadrícula. Está en español e inglés y tiene los cinco temas de [ggermo.dev](https://ggermo.dev/es/).

<img src="img/og-es.png" width="800" alt="Cuadrícula con las ilustraciones de los ocho proyectos open source">

## Las dos ramas

| Rama | Sitio | Cómo se publica |
| --- | --- | --- |
| `main` (esta) | [lab.ggermo.dev](https://lab.ggermo.dev/) | Sola, con cada push, en GitHub Pages |
| [`portafolio`](https://github.com/guillermo259/guillermo259.github.io/tree/portafolio) | [ggermo.dev](https://ggermo.dev/) | A mano, en Cloudflare Pages |

> **No las fusiones entre sí.** Son dos sitios distintos y uno reemplazaría al otro.

Los juegos y herramientas se publican desde sus propios repositorios y aparecen en el mismo dominio, por ejemplo `lab.ggermo.dev/genesis/`.

## Añadir un proyecto

1. Copia una tarjeta en `index.html` y `es/index.html`. Cambia los textos, los enlaces y la ilustración.
2. Añádelo también a los datos estructurados (`ld+json`) de las dos páginas y actualiza el número de proyectos en la descripción.
3. Dale en `style.css` el color de fondo de su ilustración: `--c`. El resto lo pone el tema.
4. Haz commit y push. Se publica en unos minutos.
5. Añádelo en la rama `portafolio` y ejecuta allí `node scripts/seo.mjs`, que avisa si los dos sitios no listan los mismos proyectos.

La cuadrícula tiene cuatro columnas. Una tarjeta con la clase `wide` ocupa dos.

## Idioma

Las páginas en inglés llevan a su versión `/es/` si el navegador está en español. Si el visitante cambia de idioma con el enlace, se recuerda su elección. Las páginas en español nunca redirigen, para que los enlaces directos y los buscadores lleguen a ellas.

El código está al principio del `<head>` de cada página.

## Temas

Sus colores están copiados al principio de `style.css`. Si cambias uno en `site/style.css`, en la rama `portafolio`, cámbialo también aquí.

Al entrar desde el portafolio, el directorio abre con el tema que tenías puesto.

## Verlo en tu equipo

Es HTML, CSS y JavaScript, sin dependencias ni compilación:

```bash
git clone https://github.com/guillermo259/guillermo259.github.io.git
cd guillermo259.github.io
python -m http.server 8080
```

Luego abre <http://localhost:8080>. Los enlaces a los juegos solo funcionan en línea.

## Archivos que no debes borrar

- `CNAME`: mantiene el dominio `lab.ggermo.dev`.
- `.nojekyll`: hace que GitHub publique los archivos tal cual.
