/* ============================================
   Home v3
   1. Carga: ráfaga de fotos; la última se expande hasta el hero
   2. Hero: cambia de proyecto con el mismo gesto (sube desde abajo)
   3. Al bajar, el hero se encoge hasta ser la primera foto de la galería
   4. La galería corre de lado; la última tarjeta es Contacto y crece hasta llenar la pantalla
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
  var tira = $('tira'), galeria = $('galeria'), pestanas = J.todos('.pestana'), fichas = J.todos('.ficha:not(.fin)'), fin = $('fin');
  var nombreHero = $('nombreHero'), g = null, ultimo = -1, centro = null;

  function activarGrupo(grupo) { pestanas.forEach(function (b) { b.classList.toggle('es-activa', b.dataset.grupo === grupo); b.setAttribute('aria-pressed', b.dataset.grupo === grupo); }); }

  function medir() {
    var vw = raiz.clientWidth, vh = innerHeight, primera = fichas[0].offsetWidth, ult = fin.offsetWidth;
    tira.style.paddingLeft = (vw - primera) / 2 + 'px';
    tira.style.paddingRight = (vw - ult) / 2 + 'px';
    // S: encogimiento del hero, T: recorrido de la tira, R: pausa, C: crecimiento de Contacto
    g = { vw: vw, vh: vh, fx: escena.offsetLeft, fy: escena.offsetTop, fw: escena.offsetWidth, fh: escena.offsetHeight,
      cw: primera, ch: tira.offsetHeight, cy: tira.offsetTop, S: vh, T: tira.scrollWidth - vw, R: vh * 0.12, C: vh * 1.15 };
    g.x0 = (vw - primera) / 2;
    fichas.concat(fin).forEach(function (f) { f._c = f.offsetLeft + f.offsetWidth / 2; f._foto = f.querySelector('.foto'); });
    // Ancla del rótulo (abajo a la derecha) dentro del hero
    g.rx = rot.offsetLeft + rot.offsetWidth; g.ry = rot.offsetTop + rot.offsetHeight;
    $('recorrido').style.height = Math.ceil(vh + g.S + g.T + g.R + g.C) + 'px';
    if (J.lenis) J.lenis.resize();
    ultimo = -1;
  }
  function yDe(ficha) { return g.S + J.limitar(ficha._c - g.vw / 2, 0, g.T); }
  J.finGaleria = function () { return g.S + g.T; };
  J.finContacto = function () { return Math.ceil(g.S + g.T + g.R + g.C); };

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
    g.marco = { left: izq, right: izq + w, top: sup, bottom: sup + h };
    // El rótulo amarillo es solo del hero: acompaña la esquina y se va
    var mg = g.vw * 0.015, mx = g.fw - g.rx, my = g.fh - g.ry, op = J.limitar(1 - e * 2.6, 0, 1);
    var dx = izq + w - (mx + (mg - mx) * e) - g.fx - g.rx, dy = sup + h - (my + (mg - my) * e) - g.fy - g.ry;
    rot.style.transform = p ? 'translate3d(' + dx + 'px,' + dy + 'px,0) scale(' + (1 - 0.26 * e) + ')' : '';
    rot.style.opacity = velo.style.opacity = p ? op : '';
    nombreHero.style.transform = 'translate3d(' + (izq + w / 2 - g.fx - g.fw / 2) + 'px,' + (sup + h - g.fy - g.fh) + 'px,0)';   // nombre abajo, como en las demás tarjetas
    hero.classList.toggle('en-galeria', p > 0.98);

    // El resto de la tira entra desde la derecha
    var corr = (1 - e) * g.vw * 0.62 - x;
    galeria.classList.toggle('a-la-vista', p > 0.001);
    galeria.classList.toggle('con-pestanas', p > 0.6);
    $('pie').classList.toggle('con-activo', p > 0.6);
    document.querySelector('.pie [data-ir=galeria]').toggleAttribute('aria-current', p > 0.6);
    tira.style.transform = 'translate3d(' + corr + 'px,0,0)';

    var cerca = null, dist = 1e9;
    fichas.concat(fin).forEach(function (f, i) {
      var d = (f._c - x - g.vw / 2) / g.vw;
      if (f._foto && i && Math.abs(d) < 1.2) f._foto.style.transform = 'translate3d(' + -J.limitar(d, -1, 1) * 7 + '%,0,0)';
      if (Math.abs(d) < dist) { dist = Math.abs(d); cerca = f; }
    });
    if (cerca !== centro) {
      if (centro) centro.classList.remove('al-centro');
      cerca.classList.add('al-centro');
      hero.classList.toggle('al-centro', cerca === fichas[0]);
      activarGrupo(cerca.dataset.cat);
      centro = cerca;
    }
    J.avance(x / g.T);

    // Contacto: la última tarjeta crece hasta ser la página
    var cx = fin.offsetLeft + corr;
    if (p < 1 || cx > g.vw) J.tarjetaContacto(null);
    else {
      // Primero la tarjeta (más angosta) se alarga a lo ancho; después crece hasta ser la página
      var c = J.limitar((y - g.S - g.T - g.R) / (g.C - 2), 0, 1), s0 = g.ch / g.vh;
      var a = J.limitar(c / 0.32, 0, 1), b = J.limitar((c - 0.32) / 0.68, 0, 1);
      var ka = 0.5 - Math.cos(Math.PI * a) / 2, k = 0.5 - Math.cos(Math.PI * b) / 2;
      J.tarjetaContacto({ x: cx * (1 - k), y: g.cy * (1 - k), s: s0 + (1 - s0) * k, e: k, w: 0.68 + 0.32 * ka });
    }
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

  // Foto y recorte visible de una ficha (la primera es el propio hero)
  function fotoDe(f) {
    if (J.horizontal && !g.marco) pintar();   // se acaba de volver a medir
    if (f === fichas[0] && J.horizontal) return { img: imagen(document.querySelector('.lamina.es-activa[style*="z-index: 3"]') || laminas[actual]), rect: g.marco, nodo: hero };
    var a = f.querySelector('.tarjeta'), foto = f.querySelector('.foto');
    return { img: a.querySelector('img'), rect: (J.horizontal ? a : foto).getBoundingClientRect(), nodo: a };
  }
  // Abrir proyecto: la foto crece hasta la portada
  function abrir(e, img, rect, href) {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    J.salirConFoto(img, rect, href);
  }
  fichas.forEach(function (f, i) {
    var a = f.querySelector('.tarjeta');
    a.addEventListener('click', function (e) { var d = fotoDe(f); abrir(e, d.img, d.rect, a.href); });
    if (J.horizontal && i) a.addEventListener('focus', function () { if (a.matches(':focus-visible')) irAFicha(f); });
  });
  hero.addEventListener('click', function (e) {
    var d = J.horizontal ? fotoDe(fichas[0]) : { img: imagen(laminas[actual]), rect: marco.getBoundingClientRect() };
    abrir(e, d.img, d.rect, hero.href);
  });
  fin.firstElementChild.addEventListener('focus', function (e) { if (e.target.matches(':focus-visible')) J.irAY(J.finGaleria()); });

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
      var i = centro === fin ? fichas.length + d : fichas.indexOf(centro) + d;
      if (i < 0) J.irAY(0); else if (fichas[i]) irAFicha(fichas[i]); else J.irAY(i === fichas.length ? J.finGaleria() : J.finContacto());
    });
  } else {
    // En vertical la pestaña activa depende de la foto que cruza el centro
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) activarGrupo(x.target.dataset.cat); }); }, { rootMargin: '-45% 0px -45% 0px' });
    fichas.forEach(function (f) { io.observe(f); });
    if (!J.quieto) new IntersectionObserver(function (es) {
      if (espera) espera.paused(!es[0].isIntersecting);
    }).observe(hero);
  }

  /* ---------- Llegar desde otra página ---------- */
  // Dónde empezar. Devuelve la ficha del proyecto del que se vuelve, si aplica.
  function ubicar() {
    var h = location.hash.slice(1), tipo = '', desde = J.leer('jnt-desde'), f = h.indexOf('p-') === 0 && $(h);
    try { tipo = performance.getEntriesByType('navigation')[0].type; } catch (e) {}
    J.guardar('jnt-desde', '');
    var vuelve = (h === 'galeria' || tipo === 'back_forward') && desde && $('p-' + desde);
    if (vuelve || f) irAFicha(vuelve || f, true);
    else if (h === 'galeria') irAGaleria(true);
    else if (tipo === 'back_forward' && J.horizontal) J.irAY(+J.leer('jnt-y') || 0, true);
    if (J.horizontal) pintar();
    return vuelve || null;
  }
  addEventListener('pagehide', function () { J.guardar('jnt-y', scrollY); });

  // Las fotos suben desde abajo, recortadas por la franja: el mismo gesto de la carga.
  // Si se vuelve de un proyecto con la portada a la vista, esa foto se encoge hasta su lugar.
  function entrar(vuelve) {
    if (J.horizontal) pintar();
    var viaja = vuelve && J.leer('jnt-portada') ? fotoDe(vuelve) : null;
    if (viaja && !viaja.img.naturalWidth) viaja = null;
    if (viaja) {
      viaja.nodo.style.visibility = 'hidden';
      J.volverConFoto(viaja.img, viaja.rect, function () { viaja.nodo.style.visibility = ''; });
    }
    if (!J.horizontal) { gsap.from('#principal', { opacity: 0, duration: 0.6, ease: 'power2.out', clearProps: 'opacity' }); return; }
    var abajo = J.lenis.scroll >= g.S - 2, alto = abajo ? g.ch : g.fh, arr = abajo ? g.cy - g.fy : 0;
    var suben = [hero].concat(fichas.slice(1).map(function (f) { return f.firstElementChild; })).filter(function (n, i) {
      if (viaja && n === viaja.nodo) return false;
      var r = i ? n.getBoundingClientRect() : g.marco;
      return r.right > 0 && r.left < g.vw && (abajo || !i);
    });
    escena.style.clipPath = 'inset(' + arr + 'px -' + g.vw + 'px ' + (g.fh - arr - alto) + 'px)';
    tira.style.clipPath = 'inset(0px)';
    gsap.fromTo(suben, { y: alto * 1.02 }, { y: 0, duration: 1.25, ease: 'expo.out', stagger: 0.09, delay: viaja ? 0.45 : 0.08, clearProps: 'transform',
      onComplete: function () { escena.style.clipPath = tira.style.clipPath = ''; } });
    if (!suben.length) escena.style.clipPath = tira.style.clipPath = '';
    var con = document.querySelector('.contacto.activo');
    if (con) gsap.from(con, { opacity: 0, duration: 0.6, delay: 0.5, clearProps: 'opacity' });
    if (abajo) { galeria.classList.remove('con-pestanas'); setTimeout(function () { galeria.classList.add('con-pestanas'); }, viaja ? 600 : 250); }
  }
  // Regreso con el botón atrás cuando el navegador conservó la página
  J.alVolver = function () {
    var d = J.leer('jnt-desde'), f = d && $('p-' + d); J.guardar('jnt-desde', '');
    if (f && J.horizontal && J.lenis.scroll >= g.S - 2) { irAFicha(f, true); pintar(); } else f = null;
    if (!J.quieto) entrar(f);
  };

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
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    J.irAY(0, true); scrollTo(0, 0); J.guardar('jnt-desde', '');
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
        J.guardar('jnt-dentro', '1');
        if (J.horizontal) medir();
        if (J.lenis) J.lenis.start();
        arrancarHero();
      }
    });
  }

  if (J.quieto) { ubicar(); return; }
  if (raiz.classList.contains('con-intro')) { cargaCompleta(); return; }
  var vuelve = ubicar();
  // Que las fotos visibles estén listas antes de moverlas
  var visibles = vuelve ? [fotoDe(vuelve).img] : [];
  if (J.horizontal && J.lenis.scroll > 4) fichas.slice(1).forEach(function (f) {
    var r = f.getBoundingClientRect(); if (r.right > 0 && r.left < g.vw) visibles.push(f.querySelector('img'));
  });
  visibles.push(imagen(laminas[0]));
  visibles.forEach(function (i) { i.loading = 'eager'; });
  J.conLimite(Promise.all(visibles.map(J.lista)), 1500).then(function () {
    J.entrada();
    entrar(vuelve);
    arrancarHero();
  });
})();
