/* ============================================
   Home v3
   1. Carga: ráfaga de fotos; la última se expande hasta el hero
   2. Hero: cambia de proyecto con el mismo gesto (sube desde abajo)
   3. Al bajar, el hero se encoge hasta ser la primera foto de la galería
   4. La galería corre de lado; al final sube la página roja
   ============================================ */
(function () {
  'use strict';
  var J = window.JNT, gsap = window.gsap, $ = J.$, raiz = document.documentElement;
  var marco = $('marco'), rafaga = $('rafaga'), hero = $('hero'), escena = $('escena'), rot = $('rotulo');
  var cat = $('rotuloCat'), proy = $('rotuloProy');
  var laminas = J.todos('.lamina'), ui = document.querySelectorAll('[data-ui]'), velo = document.querySelector('[data-velo]');

  var RAFAGA = ['d1-habitacion', 'v1-cocina', 'd5-tayrona-ilustracion', 'd2-lounge-2', 'interwind-hero', 'v2-vivienda-rural-fachada'];
  var PAUSA = 4.6;       // segundos que se queda cada proyecto
  var CAMBIO = 1.25;     // duración del cambio

  function imagen(l) { return l.querySelector('img'); }
  function dato(l, k) { return J.idioma === 'en' ? l.dataset[k + 'En'] : l.dataset[k]; }

  /* ---------- Hero: cambio de proyecto ---------- */
  var actual = 0, espera = null, cambiando = false, arriba = true, listo = false;

  function acercar(img) {
    gsap.fromTo(img, { scale: 1 }, { scale: 1.06, duration: PAUSA + CAMBIO * 2, ease: 'none', overwrite: true });
  }
  function cambiarTexto(el, texto, retraso) {
    gsap.timeline({ delay: retraso })
      .to(el, { yPercent: -105, duration: 0.4, ease: 'power3.in' })
      .add(function () { el.textContent = texto; })
      .fromTo(el, { yPercent: 105 }, { yPercent: 0, duration: 0.7, ease: 'expo.out' });
  }
  function programar() {
    if (espera) espera.kill();
    espera = null;
    if (!arriba) { if (actual !== 0) mostrar(0); return; }   // en la galería, el hero es siempre el primer proyecto
    espera = gsap.delayedCall(PAUSA, function () { mostrar((actual + 1) % laminas.length); });
  }
  function mostrar(n) {
    if (cambiando || n === actual) return;
    cambiando = true;
    var sale = laminas[actual], entra = laminas[n];
    // Nunca mostrar una foto a medio cargar
    J.conLimite(J.lista(imagen(entra)), 8000).then(function () {
      if (!imagen(entra).naturalWidth || (!arriba && n !== 0)) { cambiando = false; programar(); return; }
      entra.classList.add('es-activa');
      gsap.set(entra, { zIndex: 3 }); gsap.set(sale, { zIndex: 2 });
      acercar(imagen(entra));
      gsap.timeline({
        defaults: { duration: CAMBIO, ease: 'expo.inOut' },
        onComplete: function () {
          sale.classList.remove('es-activa');
          gsap.set([sale, sale.firstElementChild], { clearProps: 'transform' });
          actual = n; cambiando = false; programar();
        }
      })
        .fromTo(entra, { yPercent: 100 }, { yPercent: 0 }, 0)
        .fromTo(entra.firstElementChild, { yPercent: -70 }, { yPercent: 0 }, 0)
        .to(sale.firstElementChild, { yPercent: -18 }, 0)
        .add(function () { hero.href = entra.dataset.href; }, CAMBIO / 2);
      if (cat.textContent !== dato(entra, 'cat')) cambiarTexto(cat, dato(entra, 'cat'), 0.12);
      cambiarTexto(proy, dato(entra, 'proyecto'), 0.18);
    });
  }
  function arrancarHero() {
    listo = true;
    acercar(imagen(laminas[actual]));
    programar();
  }
  function alSubirOBajar(ahora) {
    if (ahora === arriba) return;
    arriba = ahora;
    if (listo && !cambiando) programar();
  }
  document.addEventListener('idioma', function () {
    var l = laminas[actual]; cat.textContent = dato(l, 'cat'); proy.textContent = dato(l, 'proyecto');
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) gsap.globalTimeline.pause(); else gsap.globalTimeline.resume();
  });
  hero.addEventListener('focus', function () { if (hero.matches(':focus-visible') && espera) espera.pause(); });
  hero.addEventListener('blur', function () { if (espera) espera.resume(); });

  /* ---------- Galería ---------- */
  var tira = $('tira'), galeria = $('galeria'), pestanas = J.todos('.pestana'), fichas = J.todos('.ficha');
  var g = null, ultimo = -1, centro = null;

  function activarGrupo(grupo) { pestanas.forEach(function (b) { b.classList.toggle('es-activa', b.dataset.grupo === grupo); b.setAttribute('aria-pressed', b.dataset.grupo === grupo); }); }

  function medir() {
    var vw = raiz.clientWidth, vh = innerHeight, primera = fichas[0].offsetWidth, ult = fichas[fichas.length - 1].offsetWidth;
    tira.style.paddingLeft = (vw - primera) / 2 + 'px';
    tira.style.paddingRight = (vw - ult) / 2 + 'px';
    g = { vw: vw, vh: vh, fx: escena.offsetLeft, fy: escena.offsetTop, fw: escena.offsetWidth, fh: escena.offsetHeight,
      cw: primera, ch: tira.offsetHeight, cy: tira.offsetTop, S: vh, T: tira.scrollWidth - vw, R: vh * 0.3 };
    g.x0 = (vw - primera) / 2;
    fichas.forEach(function (f) { f._c = f.offsetLeft + f.offsetWidth / 2; f._foto = f.querySelector('.foto'); });
    // Ancla del rótulo (abajo a la derecha) dentro del hero
    g.rx = rot.offsetLeft + rot.offsetWidth; g.ry = rot.offsetTop + rot.offsetHeight;
    $('recorrido').style.height = vh + g.S + g.T + g.R + vh + 'px';
    if (J.lenis) J.lenis.resize();
    ultimo = -1;
  }
  function yDe(ficha) { return g.S + J.limitar(ficha._c - g.vw / 2, 0, g.T); }
  J.finGaleria = function () { return g.S + g.T; };

  function pintar() {
    var y = J.lenis.scroll;
    if (y === ultimo || raiz.classList.contains('con-intro')) return;
    ultimo = y;
    var p = J.limitar(y / g.S, 0, 1), e = 0.5 - Math.cos(Math.PI * p) / 2, x = J.limitar(y - g.S, 0, g.T);
    alSubirOBajar(y < 4);

    // Hero -> primera foto: solo recorte, escala y traslación
    var h = g.fh + (g.ch - g.fh) * e, s = h / g.fh, w = g.fw + (g.cw - g.fw) * e;
    var lado = (g.fw - w / s) / 2, izq = g.fx + (g.x0 - x - g.fx) * e, sup = g.fy + (g.cy - g.fy) * e;
    marco.style.clipPath = p ? 'inset(0px ' + lado + 'px)' : '';
    marco.style.transform = p ? 'translate3d(' + (izq - lado * s - g.fx) + 'px,' + (sup - g.fy) + 'px,0) scale(' + s + ')' : '';
    // El rótulo va pegado a la esquina visible; solo cambia su margen
    var mg = g.vw * 0.015, mx = g.fw - g.rx, my = g.fh - g.ry;
    var dx = izq + w - (mx + (mg - mx) * e) - g.fx - g.rx, dy = sup + h - (my + (mg - my) * e) - g.fy - g.ry;
    rot.style.transform = p ? 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(' + (1 - 0.26 * e) + ')' : '';

    // El resto de la tira entra desde la derecha
    galeria.classList.toggle('a-la-vista', p > 0.001);
    galeria.classList.toggle('con-pestanas', p > 0.6);
    $('pie').classList.toggle('con-activo', p > 0.6);
    document.querySelector('.pie [data-ir=galeria]').toggleAttribute('aria-current', p > 0.6);
    tira.style.transform = 'translate3d(' + ((1 - e) * g.vw * 0.62 - x) + 'px,0,0)';

    var cerca = null, dist = 1e9;
    fichas.forEach(function (f, i) {
      var d = (f._c - x - g.vw / 2) / g.vw;
      if (Math.abs(d) < 1.2 && i) f._foto.style.transform = 'translate3d(' + -J.limitar(d, -1, 1) * 7 + '%,0,0)';
      if (Math.abs(d) < dist) { dist = Math.abs(d); cerca = f; }
    });
    if (cerca !== centro) {
      if (centro) centro.classList.remove('al-centro');
      cerca.classList.add('al-centro');
      rot.classList.toggle('fuera', cerca !== fichas[0]);
      velo.style.opacity = '';
      activarGrupo(cerca.dataset.cat);
      centro = cerca;
    }
    J.avance(x / g.T);
    J.progresoContacto(J.limitar((y - g.S - g.T - g.R) / g.vh, 0, 1));
  }

  function irAGaleria(directo) {
    if (J.horizontal) J.irAY(g.S, directo);
    else J.irAY(galeria.offsetTop - $('barra').offsetHeight + 44, directo);
  }
  function irAFicha(f, directo) {
    if (J.horizontal) J.irAY(yDe(f), directo);
    else J.irAY(f.getBoundingClientRect().top + scrollY - $('barra').offsetHeight - 66, directo);
  }

  J.todos('[data-ir]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.button || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      if (a.dataset.ir === 'galeria') irAGaleria(); else J.irAY(0);
    });
  });
  pestanas.forEach(function (b) {
    b.addEventListener('click', function () { irAFicha(fichas.filter(function (f) { return f.dataset.cat === b.dataset.grupo; })[0]); });
  });

  // Abrir proyecto: la foto crece hasta la portada
  function abrir(e, img, rect, href) {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    J.salirConFoto(img, rect, href);
  }
  fichas.forEach(function (f, i) {
    var a = f.querySelector('.tarjeta');
    a.addEventListener('click', function (e) { abrir(e, a.querySelector('img'), a.getBoundingClientRect(), a.href); });
    if (J.horizontal && i) a.addEventListener('focus', function () { if (a.matches(':focus-visible')) irAFicha(f); });
  });
  hero.addEventListener('click', function (e) {
    var b = marco.getBoundingClientRect(), r = { top: b.top, bottom: b.bottom, left: b.left, right: b.right };
    var c = /inset\(0px ([\d.]+)px/.exec(marco.style.clipPath);
    if (c) { var q = c[1] * b.width / g.fw; r.left += q; r.right -= q; }
    abrir(e, imagen(document.querySelector('.lamina.es-activa[style*="z-index: 3"]') || laminas[actual]), r, hero.href);
  });

  if (J.horizontal) {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    medir(); addEventListener('resize', function () { if (!raiz.classList.contains('con-intro')) medir(); });
    document.fonts.ready.then(medir); document.addEventListener('idioma', medir);
    gsap.ticker.add(pintar);
    $('inicio').addEventListener('scroll', function (e) { e.target.scrollLeft = e.target.scrollTop = 0; });
    addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d || e.target.closest('input,textarea') || $('principal').inert) return;
      e.preventDefault();
      if (J.lenis.targetScroll < g.S - 2) { if (d > 0) irAGaleria(); return; }
      var i = fichas.indexOf(centro) + d;
      if (i < 0) J.irAY(0); else if (fichas[i]) irAFicha(fichas[i]); else J.irAY(g.S + g.T + g.R + g.vh);
    });
  } else {
    // En vertical la pestaña activa depende de la foto que cruza el centro
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) activarGrupo(x.target.dataset.cat); }); }, { rootMargin: '-45% 0px -45% 0px' });
    fichas.forEach(function (f) { io.observe(f); });
    if (!J.quieto) new IntersectionObserver(function (es) {
      if (espera) espera.paused(!es[0].isIntersecting);
    }).observe(hero);
  }

  // Dónde empezar: enlace directo o regreso con el botón atrás
  function ubicar() {
    var h = location.hash.slice(1), f = h.indexOf('p-') === 0 && $(h), tipo = '';
    try { tipo = performance.getEntriesByType('navigation')[0].type; } catch (e) {}
    if (tipo === 'back_forward' && J.horizontal) J.irAY(+J.leer('jnt-y') || 0, true);
    else if (h === 'galeria') irAGaleria(true);
    else if (f) irAFicha(f, true);
    if (J.horizontal) pintar();
  }
  addEventListener('pagehide', function () { J.guardar('jnt-y', scrollY); });

  /* ---------- Carga ---------- */
  function medirTarjeta() {
    var movil = innerWidth < 900;
    var fw = marco.offsetWidth, fh = marco.offsetHeight;
    var tw = Math.min(movil ? innerWidth * 0.68 : innerWidth * 0.345, fw);
    var th = Math.min(movil ? innerWidth * 0.84 : innerHeight * 0.59, fh * 0.86);
    if (!movil || tw > th * 1.25) tw = Math.min(tw, th * 1.25);
    raiz.style.setProperty('--tw', tw + 'px');
    raiz.style.setProperty('--th', th + 'px');
    // El nombre mide apenas más que la tarjeta: al expandirse se completa
    raiz.style.setProperty('--tf', '100px');
    raiz.style.setProperty('--tf', (100 * tw * 1.012 / $('firmaNombre').getBoundingClientRect().width) + 'px');
    return { fw: fw, fh: fh, tw: tw, th: th };
  }

  function cargaCompleta() {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    scrollTo(0, 0);
    if (J.lenis) J.lenis.stop();
    var fotos = RAFAGA.map(function (n) {
      var i = new Image(); i.alt = ''; i.src = 'img/reel/' + n + '.webp'; rafaga.appendChild(i); return i;
    });
    var primera = imagen(laminas[0]);
    var fuentes = [document.fonts.load('900 40px "Archivo Expanded"', 'JERÓNIMO'), document.fonts.load('400 40px "Space Mono"')];

    J.conLimite(Promise.all(fotos.concat(primera).map(J.lista).concat(fuentes)), 6000).then(function () {
      fotos = fotos.filter(function (f) { if (f.naturalWidth) return true; f.remove(); return false; });
      J.partir($('firmaNombre'));

      var m = medirTarjeta();
      var ix = (m.fw - m.tw) / 2, iy = (m.fh - m.th) / 2;
      // El recorte se escribe a mano en cada cuadro: el navegador abrevia
      // inset(a b a b) a dos valores y GSAP abriría un lado antes que el otro.
      var recorte = { p: 1 };
      function recortar() { marco.style.clipPath = 'inset(' + iy * recorte.p + 'px ' + ix * recorte.p + 'px)'; }
      var s0 = Math.min(1, Math.max(0.72, m.tw / m.fw, m.th / m.fh) + 0.01);
      var subida = (m.fh + m.th) / 2 - (1 - s0) / 2 * m.fh;
      var PASO = 0.17, tUltima = fotos.length * PASO, tAbre = tUltima + 0.85;

      gsap.set(ui, { yPercent: 110 });
      gsap.set(velo, { autoAlpha: 0 });
      recortar();
      gsap.set(laminas[0], { zIndex: 2, y: subida });
      gsap.set(primera, { scale: s0 });
      gsap.set(fotos, { yPercent: 101 });
      raiz.classList.add('lista');

      var tl = gsap.timeline({ onComplete: terminar });
      // 1. Ráfaga
      tl.to(fotos, { yPercent: 0, duration: 0.95, ease: 'expo.out', stagger: PASO }, 0.15)
        .to(laminas[0], { y: 0, duration: 1, ease: 'expo.out' }, 0.15 + tUltima)
      // 2. Expansión
        .to(recorte, { p: 0, duration: 1.25, ease: 'expo.inOut', onUpdate: recortar }, tAbre)
        .to(primera, { scale: 1, duration: 1.25, ease: 'expo.inOut' }, tAbre)
      // 3. Sale el nombre, entra la interfaz
        .to('#firmaNombre .letra', { yPercent: -125, duration: 0.7, ease: 'power3.inOut', stagger: 0.028 }, tAbre + 1.12)
        .to('#firmaApellido', { yPercent: -125, duration: 0.7, ease: 'power3.inOut' }, tAbre + 1.2)
        .to(velo, { autoAlpha: 1, duration: 0.8, ease: 'none' }, tAbre + 1.3)
        .to(ui, { yPercent: 0, duration: 0.95, ease: 'expo.out', stagger: 0.06 }, tAbre + 1.5);

      function acelerar() { gsap.to(tl, { timeScale: 3.5, duration: 0.2 }); }
      var gestos = ['wheel', 'touchmove', 'keydown', 'resize'];
      gestos.forEach(function (n) { addEventListener(n, acelerar, { passive: true }); });

      function terminar() {
        gestos.forEach(function (n) { removeEventListener(n, acelerar); });
        marco.style.clipPath = '';
        gsap.set([laminas[0]].concat(J.todos('[data-ui]')), { clearProps: 'transform' });
        gsap.set(velo, { clearProps: 'all' });
        raiz.classList.remove('con-intro');
        rafaga.textContent = '';
        J.guardar('jnt-intro', '1'); J.guardar('jnt-dentro', '1');
        if (J.horizontal) medir();
        if (J.lenis) J.lenis.start();
        arrancarHero();
      }
    });
  }

  if (J.quieto) { ubicar(); return; }
  if (raiz.classList.contains('con-intro')) { cargaCompleta(); return; }
  ubicar();
  J.entrada();
  gsap.from('#principal', { opacity: 0, duration: 0.6, ease: 'power2.out', clearProps: 'opacity' });
  arrancarHero();
})();
