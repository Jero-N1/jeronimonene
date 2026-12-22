/* ============================================
   Común a todas las páginas: scroll suave, idioma,
   contacto y transiciones entre páginas
   ============================================ */
(function () {
  'use strict';
  var raiz = document.documentElement, gsap = window.gsap;
  var $ = function (id) { return document.getElementById(id); };
  var todos = function (s, en) { return Array.prototype.slice.call((en || document).querySelectorAll(s)); };
  var quieto = raiz.classList.contains('quieto'), horizontal = raiz.classList.contains('horizontal');
  var esHome = document.body.classList.contains('home');
  var J = window.JNT = { $: $, todos: todos, quieto: quieto, horizontal: horizontal, esHome: esHome };

  J.guardar = function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} };
  J.leer = function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  J.lista = function (img) {
    if (img.decode) return img.decode().catch(function () {});
    return new Promise(function (ok) { if (img.complete) ok(); else img.onload = img.onerror = ok; });
  };
  J.conLimite = function (promesa, ms) {
    return Promise.race([promesa, new Promise(function (ok) { setTimeout(ok, ms); })]);
  };
  J.limitar = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  // El diseño cambia de lateral a vertical: se recarga para medir desde cero
  ['(min-width: 900px) and (min-height: 480px)', '(prefers-reduced-motion: reduce)'].forEach(function (m) {
    matchMedia(m).addEventListener('change', function () { location.reload(); });
  });

  /* ---------- Scroll suave ---------- */
  if (!quieto && window.Lenis) {
    J.lenis = new window.Lenis({ autoRaf: false, lerp: 0.1, gestureOrientation: horizontal ? 'both' : 'vertical' });
    gsap.ticker.add(function (t) { J.lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  J.irAY = function (y, directo) {
    if (J.lenis) J.lenis.scrollTo(y, { immediate: !!directo, duration: 1.4, easing: function (t) { return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; } });
    else scrollTo(0, y);
  };

  /* ---------- Idioma ---------- */
  function leerIdioma() { try { return localStorage.getItem('jnt-idioma') || 'es'; } catch (e) { return 'es'; } }
  J.idioma = leerIdioma();
  J.ponerIdioma = function (l) {
    J.idioma = l; raiz.lang = l;
    try { localStorage.setItem('jnt-idioma', l); } catch (e) {}
    todos('[data-en]').forEach(function (el) {
      if (el.dataset.es === undefined) el.dataset.es = el.textContent;
      var t = l === 'en' ? el.dataset.en : el.dataset.es;
      el.textContent = t;
      if (el.classList.contains('rodillo')) el.dataset.texto = t;
      if (el.hasAttribute('data-letras')) partir(el);
    });
    todos('[data-en-label]').forEach(function (el) {
      if (!el.dataset.esLabel) el.dataset.esLabel = el.getAttribute('aria-label');
      el.setAttribute('aria-label', l === 'en' ? el.dataset.enLabel : el.dataset.esLabel);
    });
    todos('[data-idioma]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.idioma === l ? 'true' : 'false'); });
    document.dispatchEvent(new CustomEvent('idioma', { detail: l }));
  };
  function partir(el) {
    el.innerHTML = el.textContent.split('').map(function (c) { return '<span class="letra">' + c + '</span>'; }).join('');
  }
  J.partir = partir;
  todos('[data-idioma]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.dataset.idioma === J.idioma) return;
      if (quieto) { J.ponerIdioma(b.dataset.idioma); return; }
      var caja = $('principal');
      gsap.to(caja, { opacity: 0, duration: 0.2, onComplete: function () {
        J.ponerIdioma(b.dataset.idioma);
        gsap.to(caja, { opacity: 1, duration: 0.45, clearProps: 'opacity' });
      } });
    });
  });
  J.ponerIdioma(J.idioma);

  /* ---------- Contacto ----------
     Panel que sube desde abajo. Lo mueven dos cosas: el clic en CONTACTO
     y, en la home de escritorio, el final del recorrido de la galería. */
  var panel = $('contacto'), cerrar = $('cerrarContacto');
  var enFlujo = esHome && !horizontal;       // en celular es la última sección de la home
  var pos = { clic: 0, scroll: 0 }, letrasFuera = false, foco = null, resto = [$('barra'), $('principal'), $('pie')];
  if (!enFlujo) panel.classList.add('panel');

  function letras(mostrar) {
    if (quieto || mostrar === !letrasFuera) return;
    letrasFuera = !mostrar;
    var l = panel.querySelectorAll('.letra');
    gsap.killTweensOf(l);
    if (mostrar) gsap.to(l, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.025 });
    else gsap.set(l, { yPercent: 115 });
  }
  function pintarPanel() {
    var p = Math.max(pos.clic, pos.scroll);
    panel.style.transform = 'translateY(' + (1 - p) * 100 + '%)';
    panel.classList.toggle('activo', p > 0.001);
    panel.inert = p < 0.5;
    if (p > 0.45) letras(true); else if (p < 0.05) letras(false);
  }
  J.progresoContacto = function (c) { if (c !== pos.scroll) { pos.scroll = c; pintarPanel(); } };

  J.abrirContacto = function () {
    if (enFlujo) { J.irAY(panel.offsetTop); return; }
    if (pos.clic === 1) return;
    foco = document.activeElement;
    resto.forEach(function (r) { r.inert = true; });
    if (J.lenis) J.lenis.stop();
    gsap.to(pos, { clic: 1, duration: quieto ? 0 : 1.1, ease: 'expo.inOut', overwrite: true, onUpdate: pintarPanel,
      onComplete: function () { pintarPanel(); cerrar.focus({ preventScroll: true }); } });
  };
  J.cerrarContacto = function () {
    if (enFlujo) { J.irAY(0); return; }
    resto.forEach(function (r) { r.inert = false; });
    if (J.lenis) J.lenis.start();
    if (location.hash === '#contacto') history.replaceState(null, '', location.pathname + location.search);
    if (pos.scroll > 0 && J.finGaleria) J.irAY(J.finGaleria());
    gsap.to(pos, { clic: 0, duration: quieto ? 0 : 0.9, ease: 'expo.inOut', overwrite: true, onUpdate: pintarPanel, onComplete: pintarPanel });
    if (foco && foco.focus) foco.focus({ preventScroll: true });
    foco = null;
  };
  if (!enFlujo) pintarPanel();
  if (enFlujo && !quieto) {
    letras(false);
    new IntersectionObserver(function (e) { letras(e[0].isIntersecting); }, { threshold: 0.25 }).observe(panel);
  }
  cerrar.addEventListener('click', J.cerrarContacto);
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !enFlujo && Math.max(pos.clic, pos.scroll) > 0.5) J.cerrarContacto(); });
  todos('[data-contacto]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); J.abrirContacto(); }); });
  if (location.hash === '#contacto') setTimeout(J.abrirContacto, 300);

  // Sin servidor: el formulario arma el correo en la aplicación de quien escribe
  $('formulario').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target.elements;
    location.href = 'mailto:jernen302@gmail.com?subject=' + encodeURIComponent('Proyecto — ' + f.nombre.value) +
      '&body=' + encodeURIComponent(f.mensaje.value + '\n\n' + f.nombre.value + '\n' + f.correo.value);
    $('aviso').hidden = false;
  });

  /* ---------- Transiciones entre páginas ---------- */
  function limpiarSalida() {
    todos('.viaje,.cubre').forEach(function (n) { n.remove(); });
    gsap.set([$('principal')], { clearProps: 'opacity,transform' });
    saliendo = false;
  }
  var saliendo = false;
  function normal(e, a) { return !(e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank'); }

  // Salida simple: el contenido sube y se va; barra y pie se quedan
  J.salir = function (href) {
    if (saliendo) return; saliendo = true;
    if (quieto) { location.href = href; return; }
    gsap.to($('principal'), { opacity: 0, y: -24, duration: 0.4, ease: 'power2.in', onComplete: function () { location.href = href; } });
  };

  // Rectángulo que ocuparía la foto completa (sin el recorte de object-fit)
  function fotoCompleta(img) {
    var b = img.getBoundingClientRect(), r = img.naturalWidth / img.naturalHeight;
    var w = b.width / b.height > r ? b.width : b.height * r, h = w / r;
    return { x: b.left + (b.width - w) / 2, y: b.top + (b.height - h) / 2, w: w, h: h };
  }
  // Salida con foto: la imagen crece hasta la portada de la página siguiente
  J.salirConFoto = function (img, marco, href) {
    if (saliendo) return;
    if (quieto || !img.naturalWidth) { J.salir(href); return; }
    saliendo = true;
    var viaje = document.createElement('div'), cubre = document.createElement('div');
    viaje.className = 'viaje'; cubre.className = 'cubre';
    var copia = new Image(), grande = new Image();
    copia.src = img.currentSrc || img.src; grande.src = img.src;
    var a = fotoCompleta(img);
    viaje.appendChild(copia); document.body.append(cubre, viaje);
    var v = viaje.getBoundingClientRect(), r = a.w / a.h;
    var fw = v.width / v.height > r ? v.width : v.height * r, fh = fw / r;
    var b = { x: (v.width - fw) / 2, y: (v.height - fh) / 2 };
    copia.style.width = fw + 'px'; copia.style.height = fh + 'px';
    var de = { t: marco.top - v.top, d: v.right - marco.right, a: v.bottom - marco.bottom, i: marco.left - v.left };
    var p = { v: 0 };
    function pintar() {
      var q = 1 - p.v, s = (a.w / fw) * q + p.v;
      viaje.style.clipPath = 'inset(' + de.t * q + 'px ' + de.d * q + 'px ' + de.a * q + 'px ' + de.i * q + 'px)';
      copia.style.transform = 'translate(' + ((a.x - v.left) * q + b.x * p.v) + 'px,' + ((a.y - v.top) * q + b.y * p.v) + 'px) scale(' + s + ')';
    }
    pintar();
    if (J.lenis) J.lenis.stop();
    gsap.to(cubre, { opacity: 1, duration: 0.45, ease: 'power1.out' });
    var llegada = new Promise(function (ok) { gsap.to(p, { v: 1, duration: 1.05, ease: 'expo.inOut', onUpdate: pintar, onComplete: ok }); });
    J.guardar('jnt-paso', href.split('/').pop());
    Promise.all([llegada, J.conLimite(J.lista(grande), 2500)]).then(function () { location.href = href; });
  };
  addEventListener('pageshow', function (e) { if (e.persisted) { limpiarSalida(); if (J.lenis) J.lenis.start(); } });

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a || !normal(e, a)) return;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin || a.hasAttribute('data-contacto')) return;
    if (u.pathname === location.pathname && (u.hash || esHome)) return;   // lo resuelve la home
    if (u.protocol.indexOf('http')) return;
    e.preventDefault(); J.salir(a.href);
  });
  // Adelantar la página al pasar el cursor
  document.addEventListener('pointerover', function (e) {
    var a = e.target.closest && e.target.closest('a[href*=".html"]');
    if (!a || a.dataset.lista || new URL(a.href).origin !== location.origin) return;
    a.dataset.lista = 1;
    var l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.href; document.head.appendChild(l);
  });

  /* ---------- Entrada común ---------- */
  J.entrada = function () {
    if (quieto) return;
    var ui = document.querySelectorAll('[data-ui]');
    var dentro = J.leer('jnt-dentro');        // ya navegaba el sitio: la barra no se vuelve a animar
    var mover = todos('[data-ui]').filter(function (n) { return !(dentro && n.closest('.barra,.pie')); });
    gsap.set(mover, { yPercent: 110 });
    raiz.classList.add('lista');
    gsap.to(mover, { yPercent: 0, duration: 0.95, ease: 'expo.out', stagger: 0.05, delay: 0.1, clearProps: 'transform' });
    J.guardar('jnt-dentro', '1');
    return ui;
  };
  J.avance = function (p) { var a = $('avance'); if (a) a.style.transform = 'scaleX(' + p + ')'; };

  /* Fotos que se descubren al bajar (flujo vertical) */
  if (!quieto && !horizontal) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { x.target.firstElementChild.classList.add('visto'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    // Se observa el contenedor: un elemento recortado por completo no se cruza con nada
    todos('.tarjeta,.cuadro .foto,.siguiente .foto').forEach(function (f) {
      var dentro = f.classList.contains('foto') ? f.firstElementChild : f.querySelector('.foto');
      if (f.classList.contains('foto')) { var s = document.createElement('span'); s.style.cssText = 'display:block;height:100%;overflow:hidden'; f.insertBefore(s, dentro); s.appendChild(dentro); dentro = s; }
      dentro.classList.add('por-ver');
      if (f.firstElementChild !== dentro) f.insertBefore(dentro, f.firstElementChild);
      io.observe(f);
    });
  }
})();
