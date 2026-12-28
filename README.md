# Jerónimo Nene Toro — portafolio

Sitio publicado en https://jeronimonenetoro.com (GitHub Pages, rama `main`).

## Cómo se actualiza

Las páginas HTML se generan; no se editan a mano.

- Contenido: `_fuente/proyectos.json` (textos ES/EN, ficha, portada, imágenes y orden de la galería).
- Plantillas: `_fuente/generar.py`.
- Fotos originales: `img/*.jpg`. Las versiones web van en `img/p/`.

```
python3 _fuente/imagenes.py
CORREO_CONTACTO=tu@correo python3 _fuente/generar.py
```

El correo de contacto no está escrito en el código: el generador lo toma de la variable `CORREO_CONTACTO`.

## Estructura

- `css/v3.css`: la base es el flujo vertical (celular); `html.horizontal` es escritorio (desde 900 px).
- `js/comun.js`: scroll, idioma, contacto y transiciones. `js/home.js`: carga, hero y galería. `js/proyecto.js` y `js/flipbook.js`: sus páginas.
- `contacto.html`, `trabajo/` y `v3/` solo redirigen las direcciones antiguas a las nuevas.
