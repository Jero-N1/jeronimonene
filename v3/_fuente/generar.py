"""Genera las páginas HTML de la v3 a partir de proyectos.json.
Uso: python3 v3/_fuente/imagenes.py && python3 v3/_fuente/generar.py
Orden de proyectos.json = orden de la galería (primero Diseño, luego Visualización)."""
import json, os, hashlib
from html import escape as e
AQUI = os.path.dirname(os.path.abspath(__file__)); V3 = os.path.dirname(AQUI)
P = json.load(open(os.path.join(AQUI, 'proyectos.json')))
M = json.load(open(os.path.join(AQUI, 'medidas.json')))
CAT = {'diseno': ('ARQUITECTURA', 'ARCHITECTURE'), 'visualizacion': ('VISUALIZACIÓN', 'VISUALIZATION')}
HERO = ['studio-pilates', 'renovacion-vivienda', 'restaurante-bahia', 'vivienda-rural', 'sol-fernandez']
por = {p['slug']: p for p in P}

def ver(ruta):
    return ruta + '?v=' + hashlib.md5(open(os.path.join(V3, ruta), 'rb').read()).hexdigest()[:8]
def t(par, tag='span', attrs=''):
    """Texto en dos idiomas: español en el HTML, inglés en data-en."""
    return f'<{tag}{" " + attrs if attrs else ""} data-en="{e(par[1])}">{e(par[0])}</{tag}>'
def rod(es, en=None):
    en = en or es
    return f'<span class="mascara"><span data-ui class="rodillo" data-texto="{es}" data-en="{en}">{es}</span></span>'
def img(n, b, sizes, alt='', extra=''):
    w, h = M[n]
    return (f'<img src="{b}img/p/{n}-1900.webp" srcset="{b}img/p/{n}-900.webp {min(900, w)}w, {b}img/p/{n}-1900.webp {min(1900, w)}w" '
            f'sizes="{sizes}" width="{w}" height="{h}" alt="{e(alt)}"{" " + extra if extra else ""}>')

def cabeza(titulo, desc, b, extra=''):
    return f'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(titulo)}</title>
<meta name="description" content="{e(desc)}">
<meta name="robots" content="noindex"><!-- quitar al reemplazar el sitio actual -->
<link rel="preload" href="{b}fonts/archivo-expanded-black.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{b}fonts/space-mono-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{b}{ver('css/v3.css')}">
<script>
(function (d) {{
  var c = d.classList, q = function (m) {{ return matchMedia(m).matches; }};
  c.add('js');
  if (q('(prefers-reduced-motion: reduce)')) c.add('quieto');
  else if (q('(min-width: 900px) and (min-height: 560px)')) c.add('horizontal');
{extra}}})(document.documentElement);
</script>
</head>
'''

def barra(b, home=False):
    gal = '#galeria' if home else b + 'index.html#galeria'
    return f'''<header class="barra" id="barra">
  <a class="marca" href="{'#inicio' if home else b + 'index.html'}" data-ir="inicio" aria-label="Jerónimo Nene Toro, inicio"><span class="mascara"><span data-ui><b>JERÓNIMO</b> NENE TORO</span></span></a>
  <nav class="barra-nav" aria-label="Principal">
    <a class="enlace enlace-centro" href="{gal}" data-ir="galeria">{rod('PROYECTOS', 'PROJECTS')}</a>
    <a class="enlace" href="#contacto" data-contacto>{rod('CONTACTO', 'CONTACT')}</a>
  </nav>
</header>
'''
def pie(b, activo, home=False):
    gal = '#galeria' if home else b + 'index.html#galeria'
    cur = lambda n: ' aria-current="page"' if activo == n else ''
    return f'''<footer class="pie{' con-activo' if activo else ''}" id="pie">
  <span class="mascara"><span data-ui>© 2026</span></span>
  <nav class="pie-nav" aria-label="Secciones">
    <a class="enlace" href="{gal}" data-ir="galeria"{cur('galeria')}>{rod('GALERÍA', 'GALLERY')}</a>
    <a class="enlace" href="{b}flipbook.html"{cur('flipbook')}>{rod('FLIPBOOK')}</a>
  </nav>
  <span class="idiomas mascara"><span data-ui><button type="button" data-idioma="en" lang="en" aria-label="English">EN</button> <button type="button" data-idioma="es" aria-label="Español" aria-pressed="true">ES</button></span></span>
</footer>
'''
def contacto():
    """Contacto como lámina de manual: título en una línea, datos pequeños a la izquierda
    y el formulario como cajetín a la derecha."""
    n = [0]
    def celda(clase, dentro, tag='div', attrs=''):
        n[0] += 1
        return f'<{tag} class="celda {clase}" style="--i:{n[0]}"{" " + attrs if attrs else ""}>{dentro}</{tag}>\n      '
    lab = lambda id, es, en: t((es, en), 'label', f'for="c-{id}"')
    serv = ''.join(celda('c-opcion', f'<input type="checkbox" name="servicio" value="{es.capitalize()}"><span class="marca-x" aria-hidden="true"></span>{t((es, en))}', 'label')
                   for es, en in (('DISEÑO', 'DESIGN'), ('PLANIMETRÍA', 'DRAWINGS'), ('VISUALIZACIÓN', 'VISUALIZATION')))
    ext = ' target="_blank" rel="noopener"'
    def dato(i, num, etq, dentro):
        return f'<div class="c-dato" style="--i:{i}"><p class="c-etq"><span class="c-num">{num}</span>{t(etq)}</p>{dentro}</div>\n      '
    redes = ''.join(f'<li><a class="c-link" href="{u}"{ext}>{x}</a></li>' for x, u in (
        ('Instagram', 'https://instagram.com/'), ('LinkedIn', 'https://www.linkedin.com/in/jeronimo-nene'), ('Behance', 'https://www.behance.net/jernimonenetoro')))
    return f'''<section class="contacto" id="contacto" aria-labelledby="contactoTitulo">
  <div class="c-barra">
    <button class="c-marca" type="button" id="marcaContacto" aria-label="Volver" data-en-label="Back"><b>JERÓNIMO</b> NENE TORO</button>
    {t(('LÁMINA 01/01 — CONTACTO', 'SHEET 01/01 — CONTACT'), 'span', 'class="c-lamina" aria-hidden="true"')}
    <button class="cerrar enlace" type="button" id="cerrarContacto"><span class="mascara">{t(('CERRAR', 'CLOSE'), 'span', 'class="rodillo" data-texto="CERRAR"')}</span></button>
  </div>
  <h2 class="c-titulo" id="contactoTitulo" aria-label="Trabajemos juntos" data-en-label="Let's work together"><span class="mascara c-1" aria-hidden="true"><span data-letras data-en="LET’S WORK">TRABAJEMOS</span></span><span class="mascara c-2" aria-hidden="true"><span data-letras data-en="TOGETHER">JUNTOS</span></span></h2>
  <div class="c-cuerpo">
    <div class="c-info">
      {dato(1, '01', ('CORREO', 'EMAIL'), '<a class="c-link" href="mailto:jernen302@gmail.com">jernen302@gmail.com</a>')}{dato(2, '02', ('REDES', 'SOCIAL'), f'<ul>{redes}</ul>')}{dato(3, '03', ('UBICACIÓN', 'LOCATION'), '<p>Colombia</p>')}{dato(4, '04', ('SERVICIOS', 'SERVICES'), t(('Diseño, planimetría y visualización arquitectónica.', 'Architectural design, drawings and visualization.'), 'p'))}</div>
    <form class="cajetin" id="formulario" action="https://formsubmit.co/jernen302@gmail.com" method="post">
      {celda('c-campo c-mitad', lab('nombre', 'NOMBRE', 'NAME') + '<input id="c-nombre" name="name" type="text" autocomplete="name" required>')}{celda('c-campo c-mitad', lab('correo', 'CORREO', 'EMAIL') + '<input id="c-correo" name="email" type="email" autocomplete="email" required>')}<fieldset class="c-servicios"><legend class="solo-lector" data-en="Service (optional)">Servicio (opcional)</legend>
      {celda('c-rotulo', t(('SERVICIO', 'SERVICE')) + t(('Opcional, uno o varios', 'Optional, one or more'), 'small'))}{serv}</fieldset>
      {celda('c-campo c-mensaje', lab('mensaje', 'CUÉNTAME TU PROYECTO', 'TELL ME ABOUT YOUR PROJECT') + '<textarea id="c-mensaje" name="message" rows="3" required></textarea>')}{celda('c-enviar', t(('ENVIAR', 'SEND'), 'span', 'id="enviarTexto"') + '<span aria-hidden="true">→</span>', 'button', 'type="submit"')}<input class="c-trampa" type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">
    </form>
  </div>
  <div class="c-pie"><span>© 2026</span><p class="c-aviso" id="aviso" role="status"></p><span class="idiomas"><button type="button" data-idioma="en" lang="en" aria-label="English">EN</button> <button type="button" data-idioma="es" aria-label="Español" aria-pressed="true">ES</button></span></div>
</section>
'''
def scripts(b, *propios):
    return ''.join(f'<script src="{b}{ver(s)}"></script>\n' for s in ('js/vendor/gsap.min.js', 'js/vendor/lenis.min.js', 'js/comun.js') + propios) + '</body>\n</html>\n'

def rotulo(p, ids=False):
    c, r = CAT[p['cat']], p['rotulo']
    i = (' id="rotuloCat"', ' id="rotuloProy"') if ids else ('', '')
    ui = ' data-ui' if ids else ''
    return (f'<span class="rotulo"{" id=rotulo" if ids else ""}><span class="mascara"><span class="rotulo-cat"{i[0]}{ui} data-en="{c[1]}">{c[0]}</span></span>'
            f'<span class="mascara"><span class="rotulo-proy"{i[1]}{ui} data-en="{e(r[1])}">{e(r[0])}</span></span></span>')

def nombre(p, attrs=''):
    lug = f'<span class="mascara">{t(p["lugar"], "span", 'class="nombre-lugar"')}</span>' if p['lugar'][0] else ''
    return f'<span class="nombre"{attrs}><span class="mascara">{t([x.upper() for x in p["nombre"]], "span", 'class="nombre-proy"')}</span>{lug}</span>'

def home():
    lam = ''
    for i, s in enumerate(HERO):
        p = por[s]; c = CAT[p['cat']]; r = p['rotulo']
        lam += (f'''      <span class="lamina{' es-activa' if i == 0 else ''}" data-cat="{c[0]}" data-cat-en="{c[1]}" data-proyecto="{e(r[0])}" data-proyecto-en="{e(r[1])}" data-href="proyectos/{s}.html"><span class="lamina-int">'''
                + img(p['portada'], '', '(max-width:900px) 180vw, 92vw', '', 'fetchpriority="high"' if i == 0 else 'fetchpriority="low"') + '</span></span>\n')
    tarj = ''
    for i, p in enumerate(P):
        tarj += (f'''      <li class="ficha{' hueco' if i == 0 else ''}" data-cat="{p['cat']}" id="p-{p['slug']}" style="--r:{p['r']}"><a class="tarjeta" href="proyectos/{p['slug']}.html" aria-label="{e(p['nombre'][0])}">'''
                 f'''<span class="foto">{img(p['portada'], '', '(max-width:900px) 100vw, 45vw', '', 'loading="lazy" decoding="async"')}</span><span class="sombra"></span>{nombre(p)}</a></li>\n''')
    tarj += '      <li class="ficha fin" id="fin"><a class="tarjeta" href="#contacto" data-contacto aria-label="Contacto" data-en-label="Contact"></a></li>\n'
    intro = '''  // La carga se ve al llegar y al recargar; no al volver desde otra página del sitio
  var visto = false, tipo = '';
  try { visto = sessionStorage.getItem('jnt-dentro') === '1'; } catch (e) {}
  try { tipo = performance.getEntriesByType('navigation')[0].type; } catch (e) {}
  if (!c.contains('quieto')) c.add(tipo === 'reload' || (!visto && !location.hash && tipo !== 'back_forward') ? 'con-intro' : 'con-entrada');
'''
    return cabeza('Jerónimo Nene Toro — Portafolio de Arquitectura', 'Portafolio de arquitectura y visualización de Jerónimo Nene Toro.', '', intro) + f'''<body class="home">
{barra('', True)}
<main id="principal">
  <h1 class="solo-lector" data-en="Jerónimo Nene Toro, architect">Jerónimo Nene Toro, arquitecto</h1>
  <div class="recorrido" id="recorrido"><div class="escenario" id="inicio">

    <div class="escena" id="escena">
      <a class="hero" id="hero" href="proyectos/{HERO[0]}.html" aria-labelledby="rotuloCat rotuloProy">
        <span class="marco" id="marco">
          <span class="rafaga" id="rafaga" aria-hidden="true"></span>
{lam}          <span class="velo" data-velo></span><span class="sombra"></span>
        </span>
        {rotulo(por[HERO[0]], True)}
        {nombre(por[HERO[0]], ' id="nombreHero" aria-hidden="true"')}
      </a>
      <div class="firma" id="firma" aria-hidden="true">
        <div class="mascara firma-1"><span id="firmaNombre">JERÓNIMO</span></div>
        <div class="mascara firma-2"><span id="firmaApellido">NENE TORO</span></div>
      </div>
    </div>

    <div class="galeria" id="galeria">
      <div class="pestanas" id="pestanas">
        <button type="button" class="pestana es-activa" data-grupo="diseno"><span class="mascara"><span data-en="DESIGN">DISEÑO</span></span></button>
        <button type="button" class="pestana" data-grupo="visualizacion"><span class="mascara"><span data-en="VISUALIZATION">VISUALIZACIÓN</span></span></button>
      </div>
      <ul class="tira" id="tira">
{tarj}      </ul>
    </div>
    <span class="avance" id="avance" aria-hidden="true"></span>
  </div></div>
</main>
{pie('', None, True)}
{contacto()}
''' + scripts('', 'js/home.js')

def parrafos(p):
    return p['textos'][0], p['textos'][1:]

def proyecto(i, p):
    b = '../'; sig = P[(i + 1) % len(P)]; ims = list(p['imagenes']); prim, resto = parrafos(p)
    def foto(d, clase, arriba=False):
        n, es, en = d; w, h = M[n]
        leyenda = t((es.upper(), en.upper()), 'figcaption')
        f = f'<span class="foto">{img(n, b, "(max-width:900px) 100vw, 60vw", es, "loading=lazy decoding=async")}</span>'
        return f'<figure class="cuadro {clase}" style="--r:{w / h:.4f}">{leyenda + f if arriba else f + leyenda}</figure>\n'
    ficha = ''.join(f'<div>{t((x[0], x[1]), "dt")}{t((x[2], x[3]), "dd")}</div>' for x in p['ficha'])
    # Texto corto: una foto debajo, como en el Canva
    apoyo = ''
    if len(prim[0]) < 220 and len(ims) > 1:
        n, es, en = ims.pop()
        apoyo = f'<span class="foto apoyo">{img(n, b, "(max-width:900px) 100vw, 45vw", es, "loading=lazy decoding=async")}</span>'
    cuerpo = f'<section class="bloque presenta">{t([n.upper() for n in p["nombre"]], "h1")}<dl class="datos">{ficha}</dl>{t(prim, "p")}{apoyo}</section>\n'
    clases = [('alto', False), ('bajo', True), ('medio', False), ('alto', False), ('bajo', True)]
    k = 0
    while ims or resto:
        if ims:
            c, a = clases[k % len(clases)]; cuerpo += foto(ims.pop(0), c, a); k += 1
        if resto: cuerpo += f'<section class="bloque">{t(resto.pop(0), "p")}</section>\n'
    extra = '''  try { if (sessionStorage.getItem('jnt-paso') === location.pathname.split('/').pop()) c.add('desde-foto'); sessionStorage.removeItem('jnt-paso'); } catch (e) {}
  if (!c.contains('quieto')) c.add('con-entrada');
'''
    c = CAT[p['cat']]
    return cabeza(f"{p['nombre'][0]} — Jerónimo Nene Toro", p['textos'][0][0][:155], b, extra) + f'''<body class="pagina-proyecto">
{barra(b)}
<main id="principal">
  <div class="recorrido" id="recorrido"><div class="escenario">
    <div class="pista" id="pista">
      <div class="portada" id="portada"><span class="portada-int">{img(p['portada'], b, '(max-width:900px) 180vw, 100vw', p['nombre'][0], 'fetchpriority="high" decoding="sync"')}</span><span class="velo"></span>{rotulo(p).replace('<span class="rotulo-', '<span data-ui class="rotulo-')}</div>
{cuerpo}      <a class="siguiente" href="{sig['slug']}.html"><span class="sig-texto">{t(('SIGUIENTE', 'NEXT'), 'span', 'class="sig-aviso"')}{t([n.upper() for n in sig['nombre']], 'span', 'class="sig-nombre"')}</span><span class="foto">{img(sig['portada'], b, '(max-width:900px) 100vw, 60vw', '', 'loading="lazy" decoding="async"')}</span></a>
    </div>
    <span class="avance" id="avance" aria-hidden="true"></span>
  </div></div>
</main>
{pie(b, None)}
{contacto()}
''' + scripts(b, 'js/proyecto.js')

def flipbook():
    extra = "  if (!c.contains('quieto')) c.add('con-entrada');\n"
    return cabeza('Flipbook — Jerónimo Nene Toro', 'Portafolio de Jerónimo Nene Toro en formato libro.', '', extra) + f'''<body class="pagina-flipbook">
{barra('')}
<main id="principal">
  <h1 class="solo-lector">Flipbook</h1>
  <div class="libro-escena">
    <p class="libro-cuenta mascara"><span data-ui id="cuenta" aria-live="polite">1 / 27</span></p>
    <button class="libro-paso" id="anterior" type="button"><span class="mascara">{t(('ANTERIOR', 'PREVIOUS'), 'span', 'data-ui')}</span></button>
    <div class="libro-caja" id="caja"><div id="libro" data-img="../img/flipbook/" aria-label="Portafolio, 52 páginas"></div></div>
    <button class="libro-paso" id="siguiente" type="button"><span class="mascara">{t(('SIGUIENTE', 'NEXT'), 'span', 'data-ui')}</span></button>
  </div>
  <span class="avance" id="avance" aria-hidden="true"></span>
</main>
{pie('', 'flipbook')}
{contacto()}
''' + scripts('', 'js/vendor/page-flip.browser.js', 'js/flipbook.js')

def escribir(r, s): open(os.path.join(V3, r), 'w').write(s)
escribir('index.html', home()); escribir('flipbook.html', flipbook())
for i, p in enumerate(P): escribir(f"proyectos/{p['slug']}.html", proyecto(i, p))
print(len(P) + 2, 'páginas')
