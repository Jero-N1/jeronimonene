"""Genera las páginas HTML del sitio a partir de proyectos.json.
Uso: python3 _fuente/imagenes.py && python3 _fuente/generar.py
Orden de proyectos.json = orden de la galería (primero Diseño, luego Visualización)."""
import json, os, hashlib
from html import escape as e
AQUI = os.path.dirname(os.path.abspath(__file__)); V3 = os.path.dirname(AQUI)
P = json.load(open(os.path.join(AQUI, 'proyectos.json')))
M = json.load(open(os.path.join(AQUI, 'medidas.json')))
CAT = {'diseno': ('ARQUITECTURA', 'ARCHITECTURE'), 'visualizacion': ('VISUALIZACIÓN', 'VISUALIZATION')}
HERO = ['tayrona', 'studio-pilates', 'restaurante-bahia', 'renovacion-vivienda', 'sol-fernandez']   # el primero es siempre el primer proyecto de la galería
por = {p['slug']: p for p in P}
# El correo de contacto no va escrito aquí: se toma de la variable de entorno CORREO_CONTACTO
CORREO = os.environ.get('CORREO_CONTACTO') or exit('Falta CORREO_CONTACTO: ejecuta  CORREO_CONTACTO=tu@correo python3 _fuente/generar.py')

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
<link rel="icon" href="{b}favicon.ico" sizes="48x48">
<link rel="icon" href="{b}img/icono-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="{b}apple-touch-icon.png">
<meta name="theme-color" content="#ffffff">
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
  <span class="mascara pie-izq"><span data-ui>© 2026 <a class="enlace-legal" href="{b}legal.html"{cur('legal')}>LEGAL</a></span></span>
  <nav class="pie-nav" aria-label="Secciones">
    <a class="enlace" href="{gal}" data-ir="galeria"{cur('galeria')}>{rod('GALERÍA', 'GALLERY')}</a>
    <a class="enlace" href="{b}flipbook.html"{cur('flipbook')}>{rod('FLIPBOOK')}</a>
  </nav>
  <span class="idiomas mascara"><span data-ui><button type="button" data-idioma="en" lang="en" aria-label="English">EN</button> <button type="button" data-idioma="es" aria-label="Español" aria-pressed="true">ES</button></span></span>
</footer>
'''
def contacto(B=''):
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
      <p class="c-dato" style="--i:1">{t(('Arquitecto', 'Architect'))}<br><a class="c-link" href="mailto:§CORREO§">§CORREO§</a></p>
      <ul class="c-dato" style="--i:2">{redes}</ul>
      <p class="c-dato" style="--i:3">Colombia</p>
    </div>
    <form class="cajetin" id="formulario" action="https://formsubmit.co/§CORREO§" method="post">
      {celda('c-campo c-mitad', lab('nombre', 'NOMBRE', 'NAME') + '<input id="c-nombre" name="name" type="text" autocomplete="name" required>')}{celda('c-campo c-mitad', lab('correo', 'CORREO', 'EMAIL') + '<input id="c-correo" name="email" type="email" autocomplete="email" required>')}<fieldset class="c-servicios"><legend class="solo-lector" data-en="Service (optional)">Servicio (opcional)</legend>
      {celda('c-rotulo', t(('SERVICIO', 'SERVICE')) + t(('Opcional', 'Optional'), 'small'))}{serv}</fieldset>
      {celda('c-campo c-mensaje', lab('mensaje', 'CUÉNTAME TU PROYECTO', 'TELL ME ABOUT YOUR PROJECT') + '<textarea id="c-mensaje" name="message" rows="3" required></textarea>')}{celda('c-enviar', t(('ENVIAR', 'SEND'), 'span', 'id="enviarTexto"') + '<span aria-hidden="true">→</span>', 'button', 'type="submit"')}<p class="c-nota" style="--i:{n[0] + 1}">{t(('Al enviar aceptas el tratamiento de tus datos según la', 'By sending you accept the processing of your data under the'))} <a href="{B}legal.html">{t(('política de privacidad', 'privacy policy'))}</a>.</p><input class="c-trampa" type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true">
    </form>
  </div>
  <div class="c-pie"><span>© 2026 <a class="enlace-legal" href="{B}legal.html">LEGAL</a></span><p class="c-aviso" id="aviso" role="status"></p><span class="idiomas"><button type="button" data-idioma="en" lang="en" aria-label="English">EN</button> <button type="button" data-idioma="es" aria-label="Español" aria-pressed="true">ES</button></span></div>
</section>
'''
def scripts(b, *propios):
    return ''.join(f'<script src="{b}{ver(s)}"></script>\n' for s in ('js/vendor/gsap.min.js', 'js/vendor/lenis.min.js', 'js/comun.js') + propios) + '</body>\n</html>\n'

def etiqueta(p): return p.get('etiqueta') or CAT[p['cat']]
def rotulo(p, ids=False):
    c, r = etiqueta(p), p['rotulo']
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
        p = por[s]; c = etiqueta(p); r = p['rotulo']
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
    return (p['textos'][0], p['textos'][1:]) if p['textos'] else (None, [])

# Tamaño de cada imagen en la página de proyecto: g (grande), m (mediano), p (esquema pequeño, se apila de a dos)
ESQUEMA = ('esquema', 'mapa', 'zonas de', 'perfil', 'localización', 'recorrido', 'frentes', 'red de', 'detalles', 'unidades',
           'equipamientos', 'espacio público', 'apartamento tipo', 'cortes transversales')
PLANO = ('planta', 'corte', 'isometría', 'axonometría', 'implantación', 'fachada')
def tamano(d, k):
    if len(d) > 3: return d[3].rstrip('+')
    es = d[1].lower()
    if any(x in es for x in ESQUEMA): return 'p'
    if any(x in es for x in PLANO): return 'm'
    return 'g' if k % 2 == 0 else 'm'

def proyecto(i, p):
    b = '../'; sig = P[(i + 1) % len(P)]; ims = list(p['imagenes']); prim, resto = parrafos(p)
    rel = lambda d: M[d[0]][0] / M[d[0]][1]
    def foto(d, clase):
        n, es, en = d[:3]; w, h = M[n]
        leyenda = t((es.upper(), en.upper()), 'figcaption')
        f = f'<span class="foto">{img(n, b, "(max-width:900px) 100vw, 60vw", es, "loading=lazy decoding=async")}</span>'
        return f'<figure class="cuadro {clase}" style="--r:{w / h:.4f}">{f + leyenda}</figure>'
    ficha = ''.join(f'<div>{t((x[0], x[1]), "dt")}{t((x[2], x[3]), "dd")}</div>' for x in p['ficha'])
    # Texto corto: una foto debajo, como en el Canva
    apoyo = ''
    if (prim is None or len(prim[0]) < 220) and len(ims) > 1:
        n, es, en = ims.pop()[:3]
        apoyo = f'<span class="foto apoyo">{img(n, b, "(max-width:900px) 100vw, 45vw", es, "loading=lazy decoding=async")}</span>'
    largo = ' largo' if sum(len(x[2]) for x in p['ficha']) + len(prim[0] if prim else '') > 760 else ''
    cuerpo = f'<section class="bloque presenta{largo}">{t([n.upper() for n in p["nombre"]], "h1")}<dl class="datos">{ficha}</dl>{t(prim, "p") if prim else ""}{apoyo}</section>\n'
    # Dos tamaños: g (todo el alto) y m (alto fijo del proyecto: uno para rectangulares y otro para cuadradas).
    # Las marcadas con "+" se apilan con la siguiente, todas con el mismo ancho.
    grupos, k = [], 0
    while ims:
        d = ims.pop(0); c = tamano(d, k); k += c != 'p'
        pila = [d]
        while (len(pila[-1]) > 3 and pila[-1][3].endswith('+')) and ims: pila.append(ims.pop(0))
        if len(pila) == 1 and c == 'p' and rel(d) >= 1.15 and ims and len(ims[0]) <= 3 and tamano(ims[0], k) == 'p' and rel(ims[0]) >= 1.15:
            pila.append(ims.pop(0))
        if len(pila) > 1:
            pk = 1 / sum(1 / rel(x) for x in pila)
            grupos.append(f'<div class="pila" style="--pk:{pk:.4f};--n:{len(pila)}">' + ''.join(foto(x, 'p') for x in pila) + '</div>')
        else:
            if rel(d) < 0.6: c = 'g'   # dibujos muy verticales: a todo el alto
            # "g:0.5": grande a una fracción del alto, para dibujos que deben compartir escala
            fr = c.split(':')[1] if c.startswith('g:') else ''
            c = 'g'   # toda imagen suelta va grande; "g:0.5" la deja a una fracción del alto (cortes muy largos)
            f = foto(d, c)
            if fr: f = f.replace('style="--r:', f'style="--k:{fr};--r:', 1)
            grupos.append(f)
    # Párrafos en su propia columna: uno largo, o dos cortos uno encima del otro
    bloques = []
    while resto:
        x = resto.pop(0)
        if len(x[0]) < 380 and resto and len(resto[0][0]) < 480: bloques.append([x, resto.pop(0)])
        else: bloques.append([x])
    # Entre un texto y el siguiente van al menos dos grupos de imágenes; si sobran textos, se unen
    G = len(grupos)
    while len(bloques) > max(1, G // 2) and len(bloques) > 1: bloques[-2] = bloques[-2] + bloques.pop()
    marcas, ant = [], 0
    for j in range(len(bloques)):
        m = max(round((j + 1) * G / (len(bloques) + 1)), ant + 2)
        marcas.append(min(m, G)); ant = m
    marcas = set(marcas)
    for j, gr in enumerate(grupos, 1):
        cuerpo += gr + '\n'
        if j in marcas and bloques: cuerpo += '<section class="bloque">' + ''.join(t(x, 'p') for x in bloques.pop(0)) + '</section>\n'
    for bl in bloques: cuerpo += '<section class="bloque">' + ''.join(t(x, 'p') for x in bl) + '</section>\n'
    extra = '''  try { if (sessionStorage.getItem('jnt-paso') === location.pathname.split('/').pop()) c.add('desde-foto'); sessionStorage.removeItem('jnt-paso'); } catch (e) {}
  if (!c.contains('quieto')) c.add('con-entrada');
'''
    c = CAT[p['cat']]
    return cabeza(f"{p['nombre'][0]} — Jerónimo Nene Toro", (p['textos'][0][0][:155] if p['textos'] else ', '.join(i[1] for i in p['imagenes'][:4]) + '. Jerónimo Nene Toro.'), b, extra) + f'''<body class="pagina-proyecto">
{barra(b)}
<main id="principal">
  <div class="recorrido" id="recorrido"><div class="escenario">
    <div class="pista" id="pista" style="--mr:{p.get('medio', [0.5, 0.7])[0]};--ms:{p.get('medio', [0.5, 0.7])[1]}">
      <div class="portada" id="portada"><span class="portada-int">{img(p['portada'], b, '(max-width:900px) 180vw, 100vw', p['nombre'][0], 'fetchpriority="high" decoding="sync"')}</span><span class="velo"></span>{rotulo(p).replace('<span class="rotulo-', '<span data-ui class="rotulo-')}</div>
{cuerpo}      <a class="siguiente" href="{sig['slug']}.html"><span class="sig-texto">{t(('SIGUIENTE', 'NEXT'), 'span', 'class="sig-aviso"')}{t([n.upper() for n in sig['nombre']], 'span', 'class="sig-nombre"')}</span><span class="foto">{img(sig['portada'], b, '(max-width:900px) 100vw, 60vw', '', 'loading="lazy" decoding="async"')}</span></a>
    </div>
    <span class="avance" id="avance" aria-hidden="true"></span>
  </div></div>
</main>
{pie(b, None)}
{contacto(b)}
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
    <div class="libro-caja" id="caja"><div id="libro" data-img="img/flipbook/" aria-label="Portafolio, 52 páginas"></div></div>
    <button class="libro-paso" id="siguiente" type="button"><span class="mascara">{t(('SIGUIENTE', 'NEXT'), 'span', 'data-ui')}</span></button>
  </div>
  <span class="avance" id="avance" aria-hidden="true"></span>
</main>
{pie('', 'flipbook')}
{contacto()}
''' + scripts('', 'js/vendor/page-flip.browser.js', 'js/flipbook.js')

LEGAL = [
 (('Titular', 'Owner'), [
  ('Este sitio pertenece a Jerónimo Nene Toro, arquitecto con base en Colombia, responsable de los datos que envías a través de él.', 'This website belongs to Jerónimo Nene Toro, an architect based in Colombia, who is responsible for the data you send through it.'),
  ('Contacto: §CORREO§ · Sitio: jeronimonenetoro.com', 'Contact: §CORREO§ · Website: jeronimonenetoro.com')]),
 (('Propiedad intelectual', 'Copyright'), [
  ('© 2026 Jerónimo Nene Toro. Todos los derechos reservados. Los proyectos, imágenes, renders, planos, textos y el diseño de este sitio son obra de su autor, salvo que se indique otra cosa.', '© 2026 Jerónimo Nene Toro. All rights reserved. The projects, images, renderings, drawings, texts and design of this website are the work of its author, unless stated otherwise.'),
  ('No está permitido copiar, reproducir, distribuir, modificar ni usar este contenido con fines comerciales, incluido el entrenamiento de modelos de inteligencia artificial, sin autorización escrita. Puedes enlazar y citar el sitio mencionando al autor.', 'You may not copy, reproduce, distribute, modify or use this content for commercial purposes, including training artificial intelligence models, without written permission. You may link to and quote the site with credit to the author.'),
  ('Los proyectos académicos hechos en grupo se muestran como parte del portafolio; sus derechos se comparten con sus coautores y la institución correspondiente.', 'Academic group projects are shown as part of the portfolio; their rights are shared with their co-authors and the corresponding institution.')]),
 (('Datos que se recogen', 'Data collected'), [
  ('Solo los que escribes en el formulario de contacto: nombre, correo, servicio de interés y mensaje. Este sitio no usa cookies de seguimiento, analítica ni publicidad.', 'Only what you type into the contact form: name, email, service of interest and message. This website does not use tracking, analytics or advertising cookies.')]),
 (('Para qué y con qué base', 'Purpose and legal basis'), [
  ('Los datos se usan solo para responder tu mensaje y, si lo pides, preparar una propuesta de trabajo. La base es tu consentimiento al enviar el formulario y la aplicación de medidas precontractuales a petición tuya (artículo 6.1 a y b del Reglamento General de Protección de Datos de la UE), y la Ley 1581 de 2012 de Colombia.', 'Your data is used only to reply to your message and, if you ask, to prepare a work proposal. The legal basis is your consent when sending the form and steps taken at your request before a contract (Article 6(1)(a) and (b) of the EU General Data Protection Regulation), and Colombian Law 1581 of 2012.')]),
 (('Quién los recibe', 'Who receives it'), [
  ('El formulario se envía mediante FormSubmit (formsubmit.co), que lo reenvía a mi correo de Gmail (Google). Estos servicios pueden tratar los datos fuera de tu país, incluido Estados Unidos. El sitio está alojado en GitHub Pages, que puede registrar datos técnicos como la dirección IP por motivos de seguridad.', 'The form is sent through FormSubmit (formsubmit.co), which forwards it to my Gmail (Google) inbox. These services may process data outside your country, including the United States. The website is hosted on GitHub Pages, which may log technical data such as your IP address for security reasons.'),
  ('Tus datos no se venden ni se ceden a nadie más.', 'Your data is never sold or shared with anyone else.')]),
 (('Cuánto tiempo', 'How long'), [
  ('Se conservan mientras dure la conversación y hasta dos años después del último contacto, salvo que una relación profesional obligue a guardarlos más tiempo.', 'It is kept for as long as the conversation lasts and up to two years after the last contact, unless a professional relationship requires keeping it longer.')]),
 (('Tus derechos', 'Your rights'), [
  ('Puedes pedir acceso, corrección, borrado, oposición, limitación o portabilidad de tus datos, y retirar tu consentimiento en cualquier momento, escribiendo a §CORREO§.', 'You can ask to access, correct, delete, object to, restrict or port your data, and withdraw your consent at any time, by writing to §CORREO§.')]),
 (('Cambios', 'Changes'), [
  ('Este texto puede actualizarse. Última actualización: 22 de diciembre de 2026.', 'This text may be updated. Last updated: December 22, 2026.')]),
]

def legal():
    extra = "  if (!c.contains('quieto')) c.add('con-entrada');\n"
    secs = ''
    for i, (tit, ps) in enumerate(LEGAL, 1):
        secs += (f'    <section class="legal-sec"><h2><span class="legal-num">{i:02d}</span>{t(tit)}</h2>'
                 f'<div class="legal-txt">{"".join(t(x, "p") for x in ps)}</div></section>\n')
    return cabeza('Privacidad y aviso legal — Jerónimo Nene Toro', 'Política de privacidad, aviso legal y derechos de autor de Jerónimo Nene Toro.', '', extra) + f'''<body class="pagina-legal">
{barra('')}
<main id="principal" class="legal">
  <header class="legal-cab">
    <h1 class="mascara">{t(('PRIVACIDAD Y AVISO LEGAL', 'PRIVACY AND LEGAL NOTICE'), 'span', 'data-ui')}</h1>
    <p class="legal-lamina">{t(('LÁMINA 02/02 — LEGAL', 'SHEET 02/02 — LEGAL'))}</p>
  </header>
{secs}</main>
{pie('', 'legal')}
{contacto()}
''' + scripts('', 'js/legal.js')

def escribir(r, s): open(os.path.join(V3, r), 'w').write(s.replace('§CORREO§', CORREO))
# Direcciones antiguas (sitio anterior y vista previa /v3/) que ahora llevan a su página nueva
def redireccion(destino):
    return f'''<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>Jerónimo Nene Toro</title><meta name="robots" content="noindex">
<link rel="canonical" href="{destino}"><meta http-equiv="refresh" content="0; url={destino}">
<script>location.replace({json.dumps(destino)}{'' if '#' in destino else ' + location.hash'})</script></head>
<body><a href="{destino}">Jerónimo Nene Toro</a></body></html>
'''
SITIO = 'https://jeronimonenetoro.com/'
REDIRECCIONES = {'contacto.html': 'index.html#contacto', 'proyectos/vivienda-rural.html': 'proyectos/miscelanea.html',
                 **{f'trabajo/{x}.html': 'index.html#galeria' for x in ('diseno', 'diseno-interior', 'planos', 'visualizacion')},
                 'v3/index.html': 'index.html', 'v3/flipbook.html': 'flipbook.html', 'v3/legal.html': 'legal.html',
                 **{f'v3/proyectos/{p["slug"]}.html': f'proyectos/{p["slug"]}.html' for p in P}}
escribir('index.html', home()); escribir('flipbook.html', flipbook()); escribir('legal.html', legal())
for viejo, nuevo in REDIRECCIONES.items():
    os.makedirs(os.path.join(V3, os.path.dirname(viejo)), exist_ok=True)
    escribir(viejo, redireccion(SITIO + nuevo))
paginas = ['', 'flipbook.html', 'legal.html'] + [f"proyectos/{p['slug']}.html" for p in P]
escribir('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
         + ''.join(f'  <url><loc>{SITIO}{x}</loc></url>\n' for x in paginas) + '</urlset>\n')
escribir('robots.txt', f'User-agent: *\nAllow: /\nSitemap: {SITIO}sitemap.xml\n')
for i, p in enumerate(P): escribir(f"proyectos/{p['slug']}.html", proyecto(i, p))
print(len(P) + 3, 'páginas')
