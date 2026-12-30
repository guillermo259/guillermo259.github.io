# Directorio open source

`lab.ggermo.dev` muestra los proyectos open source en una cuadrícula. Está en la carpeta `lab/` y se publica con GitHub Pages, aparte de `ggermo.dev`.

Los juegos y herramientas se publican desde sus propios repositorios y aparecen en el mismo dominio, por ejemplo `lab.ggermo.dev/genesis/`.

## Añadir un proyecto

1. Añádelo en `index.html` y `es/index.html`, dentro de `open-source`.
2. Copia una tarjeta en `lab/index.html` y `lab/es/index.html`. Cambia los textos, los enlaces y la ilustración.
3. Añádelo también a los datos estructurados (`ld+json`) de esas dos páginas y actualiza el número de proyectos en la descripción.
4. Dale sus colores en `lab/style.css`: `--c` es el fondo, `--t` el texto y `--a` la acción.
5. Ejecuta `node scripts/seo.mjs`. Avisa si las dos webs no listan los mismos proyectos.

La cuadrícula tiene cuatro columnas. Una tarjeta con la clase `wide` ocupa dos.

## Verlo en tu equipo

```bash
python -m http.server 8080 --directory lab
```

Los enlaces a los juegos solo funcionan en línea.

## Publicar

GitHub Pages lee la rama `gh-pages`, que solo contiene la carpeta `lab/`. Después de guardar los cambios en un commit:

```bash
git subtree push --prefix lab origin gh-pages
```

No borres `lab/CNAME`: mantiene el dominio.
